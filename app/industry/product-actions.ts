'use server';
import { auth } from '@clerk/nextjs/server';
import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { accountsConfigured } from '@/lib/account-auth';
import { verifiedContactKeys,pilotContactBlocked } from '@/lib/pilot-access-blocks';
import { industryRegistrationPath } from '@/lib/industry-sectors';
import { producerId } from '@/lib/industry-producers';
import { prepareIndustryProducts } from '@/lib/industry-products';
import { productionUnits } from '@/lib/industry-product-labels';
import { executePrivateSql } from '@/lib/turso';

function enabled() {return accountsConfigured()&&(process.env.STAFF_REVIEW_PASSWORD?.length??0)>=16;}
function refresh() {
  for(const p of ['/pt/industria/registar','/en/industry-connection/register','/staff/review/industry']) revalidatePath(p);
  revalidatePath('/findme');
  revalidatePath('/pt/industria/[sector]','page');
  revalidatePath('/en/industry-connection/[sector]','page');
  revalidatePath('/pt/industria/[sector]/[id]','page');
  revalidatePath('/en/industry-connection/[sector]/[id]','page');
}
function validDate(v:unknown):v is string {
  if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
  const d=new Date(v+'T00:00:00Z'); return !isNaN(d.getTime())&&d.toISOString().slice(0,10)===v;
}
export async function submitProduct(_previous:string|null,form:FormData):Promise<string>{
  if(!enabled())return 'unavailable';
  const id=form.get('producer'), name=form.get('name'), availability=form.get('availability'), quantity=form.get('quantity'), unit=form.get('unit'), from=form.get('available_on'), until=form.get('expires_on'), price=form.get('price_aoa');
  const now=new Date().toISOString(), today=now.slice(0,10), max=new Date(Date.now()+366*86400000).toISOString().slice(0,10);
  const decimal=(v:unknown):v is string=>typeof v==='string'&&/^\d{1,9}(\.\d{1,3})?$/.test(v)&&Number(v)>0;
  if(!producerId(id)||typeof name!=='string'||name.trim().length<2||name.length>120||
    (availability!=='forecast'&&availability!=='available')||!decimal(quantity)||typeof unit!=='string'||!Object.prototype.hasOwnProperty.call(productionUnits,unit)||
    !validDate(from)||!validDate(until)||until<today||until<from||until>max||
    (availability==='forecast'?from<today:from>today)||(price!==''&&!decimal(price))||form.get('consent')!=='on') return 'invalid';
  try{
    const {userId}=await auth(); if(!userId)return 'sign-in';
    const keys=await verifiedContactKeys(userId); if(!JSON.parse(keys).length)return 'sign-in';
    await prepareIndustryProducts();
    const result=await executePrivateSql(`INSERT INTO industry_products(id,producer_id,producer_verified_at,name,availability,quantity,unit,available_on,expires_on,price_aoa,consent_at,created_at,updated_at)
       SELECT ?,p.id,p.verified_at,?,?,?,?,?,?,?,?,?,? FROM industry_producers p
       WHERE p.id=? AND p.owner_id=? AND p.status='basic' AND p.verified_at IS NOT NULL AND NOT (${pilotContactBlocked})
       AND NOT EXISTS (SELECT 1 FROM industry_products i WHERE i.producer_id=p.id AND i.producer_verified_at=p.verified_at AND lower(i.name)=lower(?) AND i.availability=? AND i.status IN ('pending','approved') AND i.expires_on>=?)`,
      [randomUUID(),name.trim(),availability,quantity,unit,from,until,price===''?null:price,now,now,now,id,userId,keys,name.trim(),availability,today]);
    if(result.affected_row_count!==1)return 'not-eligible';
    refresh();return 'saved';
  }catch{return 'unavailable';}
}
export async function withdrawProduct(form:FormData) {
  const path=industryRegistrationPath(form.get('lang')==='pt'?'pt':'en');
  const id=form.get('id'), expected=form.get('expected');
  let result='unavailable';
  if(!enabled()||!producerId(id)||typeof expected!=='string'||expected.length>64||form.get('confirm')!=='on')redirect(path+'?result=product-invalid#production');
  try{
    const {userId}=await auth();
    if(userId){
      await prepareIndustryProducts();
      const write=await executePrivateSql("UPDATE industry_products SET status='withdrawn',updated_at=? WHERE id=? AND updated_at=? AND status IN ('pending','approved') AND EXISTS (SELECT 1 FROM industry_producers p WHERE p.id=industry_products.producer_id AND p.owner_id=?)",[new Date().toISOString(),id,expected,userId]);
      result=write.affected_row_count===1?'withdrawn':'not-eligible';
    }else result='sign-in';
  }catch{}
  refresh();redirect(path+'?result=product-'+result+'#production');
}
