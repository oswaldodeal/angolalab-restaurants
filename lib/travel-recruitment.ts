import 'server-only';
import {auth} from '@clerk/nextjs/server';
import {prepareTravelAgencies} from '@/lib/travel-agencies';
import {executePrivateSql,sqlRows} from '@/lib/turso';
export const travelReferral=(value:unknown)=>typeof value==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value)?value:undefined;
export async function prepareTravelRecruitment(){
 await prepareTravelAgencies();
 await executePrivateSql("CREATE TABLE IF NOT EXISTS travel_recruitment_messages (id TEXT PRIMARY KEY,agency_id TEXT NOT NULL,candidate_id TEXT NOT NULL,owner_id TEXT NOT NULL,sender_role TEXT NOT NULL CHECK(sender_role IN ('candidate','employer')),body TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
 await executePrivateSql("CREATE INDEX IF NOT EXISTS travel_recruitment_participants ON travel_recruitment_messages(agency_id,candidate_id,owner_id,created_at)");
}
export async function travelRecruitmentInbox(agencyId?:string,employer=false){
 const {userId}=await auth();if(!userId)return null;
 await prepareTravelRecruitment();
 const target=!employer&&agencyId?sqlRows(await executePrivateSql("SELECT id,agency_name AS name FROM travel_agency_submissions WHERE id=? AND owner_id<>? AND status='basic' AND verified_at IS NOT NULL AND pro_at IS NOT NULL AND employment_status='hiring'",[agencyId,userId]))[0]:undefined;
 const messages=sqlRows(await executePrivateSql("SELECT m.*,a.agency_name AS name FROM travel_recruitment_messages m JOIN travel_agency_submissions a ON a.id=m.agency_id AND a.owner_id=m.owner_id WHERE "+(employer?"m.owner_id=? AND m.agency_id=?":"m.candidate_id=?")+" ORDER BY m.created_at DESC,m.id DESC LIMIT 500",employer?[userId,agencyId??'']:[userId])).reverse();
 return {userId,target,messages};
}
