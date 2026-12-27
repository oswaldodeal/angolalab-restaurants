'use server';
import { auth } from '@clerk/nextjs/server';
import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { accountsConfigured } from '@/lib/account-auth';
import { verifiedContactKeys,pilotContactBlocked } from '@/lib/pilot-access-blocks';
import { producerId } from '@/lib/industry-producers';
import { prepareIndustryProducts } from '@/lib/industry-products';
import { industryIllustration } from '@/lib/industry-illustrations';
import { catalogueImage } from '@/lib/talent-illustration-images';
import { executePrivateSql } from '@/lib/turso';

function refresh(){
  for(const path of ['/pt/industria/registar','/en/industry-connection/register','/staff/review/industry'])revalidatePath(path);
  revalidatePath('/findme');
  revalidatePath('/pt/industria/[sector]','page');
  revalidatePath('/en/industry-connection/[sector]','page');
  revalidatePath('/pt/industria/[sector]/[id]','page');
  revalidatePath('/en/industry-connection/[sector]/[id]','page');
}
export async function submitProductPhoto(_previous:string|null,form:FormData):Promise<string>{
 if(!accountsConfigured()||(process.env.STAFF_REVIEW_PASSWORD?.length??0)<16)return 'unavailable';
 const id=form.get('id'),file=form.get('photo'),source=form.get('photo_source')??'own';
 if(!producerId(id)||(source!=='own'&&source!=='catalogue')||form.get('consent')!=='on')return 'invalid';
 try{
   const {userId}=await auth();if(!userId)return 'sign-in';
   const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'sign-in';
   const illustration=source==='catalogue'?industryIllustration(form.get('illustration_id')):undefined;
   let b:Buffer,mime:string|null;
   if(source==='catalogue'){
     if(!illustration||form.get('illustrative_confirm')!=='on'||(file instanceof File&&file.size>0))return 'invalid';
     const data=catalogueImage(illustration.id);
     if(!data)return 'invalid';
     b=Buffer.from(data,'base64');mime='image/jpeg';
     if(b.length<12||b.length>250*1024||b[0]!==255||b[1]!==216||b[b.length-2]!==255||b[b.length-1]!==217)return 'invalid';
   }else{
   if(!(file instanceof File)||file.size<12||file.size>250*1024)return 'invalid';
   b=Buffer.from(await file.arrayBuffer());
   mime=b[0]===255&&b[1]===216&&b[2]===255&&b[b.length-2]===255&&b[b.length-1]===217?'image/jpeg':
    b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?'image/png':
    b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'?'image/webp':null;
   if(!mime||mime!==file.type)return 'invalid';
   }
   await prepareIndustryProducts();
   const now=new Date().toISOString();
   const write=await executePrivateSql(`INSERT INTO industry_product_photos(product_id,photo_id,mime,data_base64,status,submitted_at,updated_at,illustration_id)
     SELECT i.id,?,?,?,'pending',?,?,? FROM industry_products i JOIN industry_producers p ON p.id=i.producer_id
     WHERE i.id=? AND p.owner_id=? AND p.status='basic' AND p.verified_at=i.producer_verified_at
       AND i.status IN ('pending','approved') AND i.expires_on>=? AND (? IS NULL OR p.sector=?) AND NOT (${pilotContactBlocked})
     ON CONFLICT(product_id) DO UPDATE SET photo_id=excluded.photo_id,mime=excluded.mime,data_base64=excluded.data_base64,status='pending',submitted_at=excluded.submitted_at,updated_at=excluded.updated_at,illustration_id=excluded.illustration_id,review_note=NULL
     WHERE industry_product_photos.status IN ('rejected','withdrawn')`,
     [randomUUID(),mime,b.toString('base64'),now,now,illustration?.id??null,id,userId,now.slice(0,10),illustration?.category??null,illustration?.category??null,keys]);
   if(write.affected_row_count!==1)return 'not-eligible';
   refresh();return 'saved';
 }catch{return 'unavailable';}
}
export async function withdrawProductPhoto(_previous:string|null,form:FormData):Promise<string>{
 if(!accountsConfigured())return 'unavailable';
 const id=form.get('id'),photoId=form.get('photo_id');
 if(!producerId(id)||!producerId(photoId)||form.get('confirm')!=='on')return 'invalid';
 try{
  const {userId}=await auth();if(!userId)return 'sign-in';
  await prepareIndustryProducts();
  const write=await executePrivateSql(`UPDATE industry_product_photos SET status='withdrawn',data_base64='',updated_at=? WHERE product_id=? AND photo_id=? AND status IN ('pending','approved') AND EXISTS
   (SELECT 1 FROM industry_products i JOIN industry_producers p ON p.id=i.producer_id WHERE i.id=industry_product_photos.product_id AND p.owner_id=?)`,[new Date().toISOString(),id,photoId,userId]);
  if(write.affected_row_count!==1)return 'not-eligible';
  refresh();return 'withdrawn';
 }catch{return 'unavailable';}
}
