'use server';
import { auth } from '@clerk/nextjs/server';
import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { accountsConfigured } from '@/lib/account-auth';
import { verifiedContactKeys,pilotContactBlocked } from '@/lib/pilot-access-blocks';
import { industryRegistrationPath } from '@/lib/industry-sectors';
import { prepareIndustryProducers,producerId } from '@/lib/industry-producers';
import { executePrivateSql } from '@/lib/turso';

export async function changeProducerPro(form:FormData){
 const path=industryRegistrationPath(form.get('lang')==='pt'?'pt':'en'),id=form.get('id'),decision=form.get('decision'),requestId=form.get('request_id');
 if(!accountsConfigured()||(process.env.STAFF_REVIEW_PASSWORD?.length??0)<16||!producerId(id)||(decision!=='request'&&decision!=='withdraw')||form.get('confirm')!=='on'||(decision==='withdraw'&&!producerId(requestId)))redirect(path+'?result=pro-invalid');
 let result='unavailable';
 try{
  const {userId}=await auth();
  if(!userId)result='sign-in';
  else{
   await prepareIndustryProducers();
   const now=new Date().toISOString();
   if(decision==='request'){
    const keys=await verifiedContactKeys(userId);
    if(!JSON.parse(keys).length)result='sign-in';
    else{
     const write=await executePrivateSql(`INSERT INTO industry_producer_pro(producer_id,producer_verified_at,request_id,status,requested_at)
      SELECT p.id,p.verified_at,?,'pending',? FROM industry_producers p WHERE p.id=? AND p.owner_id=? AND p.status='basic' AND p.verified_at IS NOT NULL AND NOT (${pilotContactBlocked})
      ON CONFLICT(producer_id) DO UPDATE SET producer_verified_at=excluded.producer_verified_at,request_id=excluded.request_id,status='pending',requested_at=excluded.requested_at,reviewed_at=NULL,review_note=NULL
      WHERE industry_producer_pro.producer_verified_at<>excluded.producer_verified_at OR industry_producer_pro.status IN ('declined','revoked','withdrawn')`,[randomUUID(),now,id,userId,keys]);
     result=write.affected_row_count===1?'pro-requested':'not-eligible';
    }
   }else{
    const write=await executePrivateSql("UPDATE industry_producer_pro SET status='withdrawn',reviewed_at=? WHERE producer_id=? AND request_id=? AND status IN ('pending','active') AND EXISTS (SELECT 1 FROM industry_producers p WHERE p.id=industry_producer_pro.producer_id AND p.owner_id=?)",[now,id,requestId as string,userId]);
    result=write.affected_row_count===1?'pro-withdrawn':'not-eligible';
   }
  }
 }catch{}
 for(const p of [path,'/staff/review/industry','/findme'])revalidatePath(p);
 revalidatePath('/pt/industria/[sector]','page');revalidatePath('/en/industry-connection/[sector]','page');
 revalidatePath('/pt/industria/[sector]/[id]','page');revalidatePath('/en/industry-connection/[sector]/[id]','page');
 redirect(path+'?result='+result);
}
