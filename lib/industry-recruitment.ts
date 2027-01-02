import 'server-only';
import {auth} from '@clerk/nextjs/server';
import {prepareIndustryProducers,industryHiringSql} from '@/lib/industry-producers';
import {executePrivateSql,sqlRows} from '@/lib/turso';

export const industryRecruitmentEligible="p.status='basic' AND p.verified_at IS NOT NULL AND EXISTS(SELECT 1 FROM industry_producer_pro pr WHERE pr.producer_id=p.id AND pr.producer_verified_at=p.verified_at AND pr.status='active')";
export async function prepareIndustryRecruitment(){
 await prepareIndustryProducers();
 await executePrivateSql("CREATE TABLE IF NOT EXISTS industry_recruitment_messages (id TEXT PRIMARY KEY NOT NULL,producer_id TEXT NOT NULL,candidate_id TEXT NOT NULL,owner_id TEXT NOT NULL,sender_role TEXT NOT NULL CHECK(sender_role IN ('candidate','employer')),body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 2000),created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
 await executePrivateSql("CREATE INDEX IF NOT EXISTS industry_recruitment_participants ON industry_recruitment_messages(producer_id,candidate_id,owner_id,created_at)");
}
export async function industryRecruitmentInbox(producerId?:string){
 const {userId}=await auth();if(!userId)return null;
 await prepareIndustryRecruitment();
 const target=producerId?sqlRows(await executePrivateSql(`SELECT p.id,p.name FROM industry_producers p WHERE p.id=? AND p.owner_id<>? AND ${industryHiringSql('p')}`,[producerId,userId]))[0]:undefined;
 const ownTarget=producerId?sqlRows(await executePrivateSql("SELECT id,name FROM industry_producers WHERE id=? AND owner_id=?",[producerId,userId]))[0]:undefined;
 const messages=sqlRows(await executePrivateSql(`SELECT m.*,p.name,CASE WHEN ${industryRecruitmentEligible} THEN '1' ELSE '0' END AS can_reply FROM industry_recruitment_messages m JOIN industry_producers p ON p.id=m.producer_id AND p.owner_id=m.owner_id WHERE (m.candidate_id=? OR m.owner_id=?) ORDER BY m.created_at DESC,m.id DESC LIMIT 500`,[userId,userId])).reverse();
 return {userId,target,ownTarget,messages};
}
