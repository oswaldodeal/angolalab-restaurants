'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { staffAuthorized } from '@/lib/staff-auth';
import { producerId } from '@/lib/industry-producers';
import { prepareIndustryProducts } from '@/lib/industry-products';
import { executePrivateSql } from '@/lib/turso';
const path='/staff/review/industry';
export async function reviewProductPhoto(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const id=form.get('id'),photoId=form.get('photo_id'),decision=form.get('decision'),note=form.get('note');
 if(!producerId(id)||!producerId(photoId)||typeof note!=='string'||note.trim().length<20||note.length>2000||
 (decision!=='approve'&&decision!=='reject'&&decision!=='revoke')||(decision==='approve'&&form.get('confirm')!=='on'))redirect(path+'?result=invalid#products');
 let result='unavailable';
 try{
  await prepareIndustryProducts();
  const now=new Date().toISOString(),state=decision==='approve'?'approved':'rejected';
  const guard=decision==='approve'?" AND EXISTS (SELECT 1 FROM industry_products i JOIN industry_producers p ON p.id=i.producer_id WHERE i.id=industry_product_photos.product_id AND i.status='approved' AND i.expires_on>=? AND p.status='basic' AND p.verified_at=i.producer_verified_at) AND (illustration_id IS NULL OR ?='on')":"";
  const write=await executePrivateSql("UPDATE industry_product_photos SET status=?,review_note=?,updated_at=?,data_base64=CASE WHEN ?='rejected' THEN '' ELSE data_base64 END WHERE product_id=? AND photo_id=? AND status=?"+guard,[state,note.trim(),now,state,id,photoId,decision==='revoke'?'approved':'pending',...(decision==='approve'?[now.slice(0,10),form.get('illustrative_confirm')==='on'?'on':'']:[])]);
  result=write.affected_row_count===1?'saved':'stale';
 }catch{}
 for(const p of [path,'/pt/industria/registar','/en/industry-connection/register'])revalidatePath(p);
 revalidatePath('/findme');
  revalidatePath('/pt/industria/[sector]','page');
  revalidatePath('/en/industry-connection/[sector]','page');
  revalidatePath('/pt/industria/[sector]/[id]','page');revalidatePath('/en/industry-connection/[sector]/[id]','page');
 redirect(path+'?result='+result+'#products');
}
