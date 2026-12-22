'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { staffAuthorized } from '@/lib/staff-auth';
import { prepareIndustryProducers,producerId } from '@/lib/industry-producers';
import { executePrivateSql } from '@/lib/turso';
const path='/staff/review/industry';
export async function reviewProducerPro(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const id=form.get('id'),requestId=form.get('request_id'),decision=form.get('decision'),note=form.get('note');
 if(!producerId(id)||!producerId(requestId)||(decision!=='approve'&&decision!=='decline'&&decision!=='revoke')||typeof note!=='string'||note.trim().length<20||note.length>2000||(decision==='approve'&&form.get('confirm')!=='on'))redirect(path+'?result=invalid');
 let result='unavailable';
 try{
  await prepareIndustryProducers();
  const state=decision==='approve'?'active':decision==='decline'?'declined':'revoked';
  const write=await executePrivateSql("UPDATE industry_producer_pro SET status=?,reviewed_at=?,review_note=? WHERE producer_id=? AND request_id=? AND status=? AND EXISTS (SELECT 1 FROM industry_producers p WHERE p.id=industry_producer_pro.producer_id AND p.status='basic' AND p.verified_at=industry_producer_pro.producer_verified_at)",[state,new Date().toISOString(),note.trim(),id,requestId,decision==='revoke'?'active':'pending']);
  result=write.affected_row_count===1?'saved':'stale';
 }catch{}
 for(const p of [path,'/pt/industria/registar','/en/industry-connection/register','/findme'])revalidatePath(p);
 revalidatePath('/pt/industria/[sector]','page');revalidatePath('/en/industry-connection/[sector]','page');
 revalidatePath('/pt/industria/[sector]/[id]','page');revalidatePath('/en/industry-connection/[sector]/[id]','page');
 redirect(path+'?result='+result);
}
