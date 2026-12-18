import 'server-only';
import {auth} from '@clerk/nextjs/server';
import {prepareAccommodations} from '@/lib/accommodations';
import {executePrivateSql,sqlRows} from '@/lib/turso';
export const accommodationRecruitmentReferral=(value:unknown)=>typeof value==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value)?value:undefined;
export async function prepareAccommodationRecruitment(){
 await prepareAccommodations();
 await executePrivateSql("CREATE TABLE IF NOT EXISTS accommodation_recruitment_messages (id TEXT PRIMARY KEY,property_id TEXT NOT NULL,candidate_id TEXT NOT NULL,owner_id TEXT NOT NULL,sender_role TEXT NOT NULL CHECK(sender_role IN ('candidate','employer')),body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 2000),created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
 await executePrivateSql("CREATE INDEX IF NOT EXISTS accommodation_recruitment_participants ON accommodation_recruitment_messages(property_id,candidate_id,owner_id,created_at)");
}
export async function accommodationRecruitmentInbox(propertyId?:string,employer=false){
 const {userId}=await auth();if(!userId)return null;
 await prepareAccommodationRecruitment();
 const target=!employer&&propertyId?sqlRows(await executePrivateSql("SELECT id,accommodation_name AS name FROM accommodation_submissions WHERE id=? AND owner_id<>? AND status='basic' AND verified_at IS NOT NULL AND pro_at IS NOT NULL AND employment_status='hiring'",[propertyId,userId]))[0]:undefined;
 const messages=sqlRows(await executePrivateSql("SELECT m.*,a.accommodation_name AS name,CASE WHEN a.status='basic' AND a.verified_at IS NOT NULL AND a.pro_at IS NOT NULL THEN '1' ELSE '0' END AS can_reply FROM accommodation_recruitment_messages m JOIN accommodation_submissions a ON a.id=m.property_id AND a.owner_id=m.owner_id WHERE "+(employer?"m.owner_id=? AND m.property_id=?":"m.candidate_id=?")+" ORDER BY m.created_at DESC,m.id DESC LIMIT 500",employer?[userId,propertyId??'']:[userId])).reverse();
 return {userId,target,messages};
}
