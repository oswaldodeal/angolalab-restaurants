'use server';
import {auth} from '@clerk/nextjs/server';
import {revalidatePath} from 'next/cache';
import {accountsConfigured} from '@/lib/account-auth';
import {executePrivateSql} from '@/lib/turso';
import {prepareAccommodationRecruitment,accommodationRecruitmentReferral} from '@/lib/accommodation-recruitment';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
export async function sendAccommodationRecruitmentMessage(_previous:string|null,form:FormData):Promise<string>{
 if(!accountsConfigured())return 'unavailable';
 const id=accommodationRecruitmentReferral(form.get('property')),candidate=form.get('candidate'),raw=form.get('body');
 if(!id||typeof candidate!=='string'||!candidate||candidate.length>200||typeof raw!=='string'||!raw.trim()||raw.length>2000)return 'invalid';
 try{const {userId}=await auth();if(!userId)return 'denied';const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'denied';
 const body=raw.trim();await prepareAccommodationRecruitment();
 const eligible="a.status='basic' AND a.verified_at IS NOT NULL AND a.pro_at IS NOT NULL";
 const write=candidate===userId?
 await executePrivateSql(`INSERT INTO accommodation_recruitment_messages(id,property_id,candidate_id,owner_id,sender_role,body) SELECT ?,a.id,?,a.owner_id,'candidate',? FROM accommodation_submissions a WHERE a.id=? AND a.owner_id<>? AND ${eligible} AND NOT (${pilotContactBlocked}) AND (a.employment_status='hiring' OR EXISTS(SELECT 1 FROM accommodation_recruitment_messages m WHERE m.property_id=a.id AND m.candidate_id=? AND m.owner_id=a.owner_id))`,[crypto.randomUUID(),userId,body,id,userId,keys,userId]):
 await executePrivateSql(`INSERT INTO accommodation_recruitment_messages(id,property_id,candidate_id,owner_id,sender_role,body) SELECT ?,a.id,?,a.owner_id,'employer',? FROM accommodation_submissions a WHERE a.id=? AND a.owner_id=? AND ${eligible} AND NOT (${pilotContactBlocked}) AND EXISTS(SELECT 1 FROM accommodation_recruitment_messages m WHERE m.property_id=a.id AND m.candidate_id=? AND m.owner_id=a.owner_id)`,[crypto.randomUUID(),candidate,body,id,userId,keys,candidate]);
 if(write.affected_row_count!==1)return 'denied';
 for(const path of ['/pt/conta','/en/account','/pt/alojamentos/'+id+'/gerir','/en/accommodation/'+id+'/manage'])revalidatePath(path);
 return 'saved';}catch{return 'unavailable';}
}
