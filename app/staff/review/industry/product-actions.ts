'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { staffAuthorized } from '@/lib/staff-auth';
import { producerId } from '@/lib/industry-producers';
import { prepareIndustryProducts } from '@/lib/industry-products';
import { executePrivateSql } from '@/lib/turso';

const path='/staff/review/industry';
export async function reviewProduct(form:FormData) {
  if(!await staffAuthorized())redirect('/staff/review/login');
  const id=form.get('id'),decision=form.get('decision'),note=form.get('note'),expected=form.get('expected');
  if(!producerId(id)||typeof note!=='string'||note.trim().length<20||note.length>2000||typeof expected!=='string'||expected.length>64||
     (decision!=='approve'&&decision!=='reject'&&decision!=='revoke')||(decision==='approve'&&form.get('confirm')!=='on'))redirect(path+'?result=invalid#products');
  let result='unavailable';
  try{
    await prepareIndustryProducts();
    const now=new Date().toISOString();
    const state=decision==='approve'?'approved':decision==='reject'?'rejected':'revoked';
    const eligible=decision==='approve'?" AND expires_on>=? AND (availability='available' OR available_on>=?) AND EXISTS (SELECT 1 FROM industry_producers p WHERE p.id=industry_products.producer_id AND p.status='basic' AND p.verified_at=industry_products.producer_verified_at)":"";
    const write=await executePrivateSql("UPDATE industry_products SET status=?,review_note=?,updated_at=? WHERE id=? AND updated_at=? AND status=?"+eligible,[state,note.trim(),now,id,expected,decision==='revoke'?'approved':'pending',...(decision==='approve'?[now.slice(0,10),now.slice(0,10)]:[])]);
    result=write.affected_row_count===1?'saved':'stale';
  }catch{}
  for(const p of [path,'/pt/industria/registar','/en/industry-connection/register'])revalidatePath(p);
  revalidatePath('/findme');
  revalidatePath('/pt/industria/[sector]','page');
  revalidatePath('/en/industry-connection/[sector]','page');
  revalidatePath('/pt/industria/[sector]/[id]','page');revalidatePath('/en/industry-connection/[sector]/[id]','page');
  redirect(path+'?result='+result+'#products');
}
