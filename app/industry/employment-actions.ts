'use server';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { accountsConfigured } from '@/lib/account-auth';
import { verifiedContactKeys,pilotContactBlocked } from '@/lib/pilot-access-blocks';
import { industryRegistrationPath } from '@/lib/industry-sectors';
import { prepareIndustryProducers,producerId } from '@/lib/industry-producers';
import { executePrivateSql } from '@/lib/turso';

export async function changeProducerEmployment(form:FormData) {
 const path=industryRegistrationPath(form.get('lang')==='pt'?'pt':'en'),id=form.get('id'),requestId=form.get('request_id'),status=form.get('status');
 if(!accountsConfigured()||(process.env.STAFF_REVIEW_PASSWORD?.length??0)<16||!producerId(id)||!producerId(requestId)||(status!=='hiring'&&status!=='not-hiring'))redirect(path+'?result=employment-invalid');
 let result='unavailable';
 try {
  const {userId}=await auth();
  if(!userId)result='sign-in';
  else {
   const keys=await verifiedContactKeys(userId);
   if(!JSON.parse(keys).length)result='sign-in';
   else {
    await prepareIndustryProducers();
    const write=await executePrivateSql(`INSERT INTO industry_producer_employment(producer_id,pro_request_id,status,updated_at)
      SELECT p.id,pr.request_id,?,? FROM industry_producers p JOIN industry_producer_pro pr ON pr.producer_id=p.id AND pr.producer_verified_at=p.verified_at
      WHERE p.id=? AND p.owner_id=? AND p.status='basic' AND p.verified_at IS NOT NULL AND pr.status='active' AND pr.request_id=? AND NOT (${pilotContactBlocked})
      ON CONFLICT(producer_id) DO UPDATE SET pro_request_id=excluded.pro_request_id,status=excluded.status,updated_at=excluded.updated_at`,[status,new Date().toISOString(),id,userId,requestId,keys]);
    result=write.affected_row_count===1?'employment-saved':'not-eligible';
   }
  }
 } catch {}
 for(const p of [path,'/findme'])revalidatePath(p);
 revalidatePath('/pt/industria/[sector]','page');revalidatePath('/en/industry-connection/[sector]','page');
 revalidatePath('/pt/industria/[sector]/[id]','page');revalidatePath('/en/industry-connection/[sector]/[id]','page');
 redirect(path+'?result='+result);
}
