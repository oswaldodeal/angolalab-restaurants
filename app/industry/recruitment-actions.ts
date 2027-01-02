'use server';
import {auth} from '@clerk/nextjs/server';
import {revalidatePath} from 'next/cache';
import {accountsConfigured} from '@/lib/account-auth';
import {executePrivateSql} from '@/lib/turso';
import {industryRecruitmentEligible,prepareIndustryRecruitment} from '@/lib/industry-recruitment';
import {industryRecruitmentReferral} from '@/lib/industry-recruitment-path';
import {industryHiringSql} from '@/lib/industry-producers';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
export async function sendIndustryRecruitmentMessage(_previous:string|null,form:FormData):Promise<string>{
 if(!accountsConfigured())return 'unavailable';
 const id=industryRecruitmentReferral(form.get('producer')),candidate=form.get('candidate'),raw=form.get('body');
 if(!id||typeof candidate!=='string'||!candidate||candidate.length>200||typeof raw!=='string'||!raw.trim()||raw.length>2000)return 'invalid';
 try{
 const {userId}=await auth();if(!userId)return 'denied';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'denied';
 const body=raw.trim();await prepareIndustryRecruitment();
 const existing="EXISTS(SELECT 1 FROM industry_recruitment_messages m WHERE m.producer_id=p.id AND m.candidate_id=? AND m.owner_id=p.owner_id)";
 const write=candidate===userId?
 await executePrivateSql(`INSERT INTO industry_recruitment_messages(id,producer_id,candidate_id,owner_id,sender_role,body) SELECT ?,p.id,?,p.owner_id,'candidate',? FROM industry_producers p WHERE p.id=? AND p.owner_id<>? AND ${industryRecruitmentEligible} AND NOT (${pilotContactBlocked}) AND (${industryHiringSql('p')} OR ${existing})`,[crypto.randomUUID(),userId,body,id,userId,keys,userId]):
 await executePrivateSql(`INSERT INTO industry_recruitment_messages(id,producer_id,candidate_id,owner_id,sender_role,body) SELECT ?,p.id,?,p.owner_id,'employer',? FROM industry_producers p WHERE p.id=? AND p.owner_id=? AND ${industryRecruitmentEligible} AND NOT (${pilotContactBlocked}) AND ${existing}`,[crypto.randomUUID(),candidate,body,id,userId,keys,candidate]);
 if(write.affected_row_count!==1)return 'denied';
 for(const path of ['/pt/conta','/en/account'])revalidatePath(path);
 return 'saved';
 }catch{return 'unavailable';}
}
