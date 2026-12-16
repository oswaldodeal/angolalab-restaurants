'use server';
import {auth} from '@clerk/nextjs/server';
import {revalidatePath} from 'next/cache';
import {executePrivateSql} from '@/lib/turso';
import {prepareTravelRecruitment,travelReferral} from '@/lib/travel-recruitment';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
export async function sendTravelRecruitmentMessage(form:FormData):Promise<void>{
 const {userId}=await auth();const id=travelReferral(form.get('agency')),candidate=String(form.get('candidate')??''),body=String(form.get('body')??'').trim();
 if(!userId||!id||!candidate||!body||body.length>2000)return;
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return;
 await prepareTravelRecruitment();
 if(candidate===userId){
 await executePrivateSql(`INSERT INTO travel_recruitment_messages(id,agency_id,candidate_id,owner_id,sender_role,body) SELECT ?,a.id,?,a.owner_id,'candidate',? FROM travel_agency_submissions a WHERE a.id=? AND a.owner_id<>? AND NOT (${pilotContactBlocked}) AND ((a.status='basic' AND a.verified_at IS NOT NULL AND a.pro_at IS NOT NULL AND a.employment_status='hiring') OR EXISTS(SELECT 1 FROM travel_recruitment_messages m WHERE m.agency_id=a.id AND m.candidate_id=? AND m.owner_id=a.owner_id))`,[crypto.randomUUID(),userId,body,id,userId,keys,userId]);
 }else{
 await executePrivateSql(`INSERT INTO travel_recruitment_messages(id,agency_id,candidate_id,owner_id,sender_role,body) SELECT ?,a.id,?,a.owner_id,'employer',? FROM travel_agency_submissions a WHERE a.id=? AND a.owner_id=? AND NOT (${pilotContactBlocked}) AND EXISTS(SELECT 1 FROM travel_recruitment_messages m WHERE m.agency_id=a.id AND m.candidate_id=? AND m.owner_id=a.owner_id)`,[crypto.randomUUID(),candidate,body,id,userId,keys,candidate]);
 }
 revalidatePath('/pt/conta');revalidatePath('/en/account');
}
