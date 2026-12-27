import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {prepareTravelAgencies} from '@/lib/travel-agencies';
export async function prepareCommunityFollows(){
 await prepareTravelAgencies();
 await executePrivateSql("CREATE TABLE IF NOT EXISTS community_business_follows (user_id TEXT NOT NULL,business_type TEXT NOT NULL,business_id TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(user_id,business_type,business_id))");
}
export async function followedTravelAgencies(userId:string){
 await prepareCommunityFollows();
 return sqlRows(await executePrivateSql("SELECT a.id,a.agency_name,a.city,a.country FROM community_business_follows f JOIN travel_agency_submissions a ON a.id=f.business_id WHERE f.user_id=? AND f.business_type='travel' AND a.status='basic' AND a.verified_at IS NOT NULL ORDER BY f.created_at DESC LIMIT 100",[userId]));
}
export async function travelFollowState(userId:string,id:string){
 await prepareCommunityFollows();
 return sqlRows(await executePrivateSql("SELECT a.owner_id=? AS own,EXISTS(SELECT 1 FROM community_business_follows f WHERE f.user_id=? AND f.business_type='travel' AND f.business_id=a.id) AS following FROM travel_agency_submissions a WHERE a.id=? AND a.status='basic' AND a.verified_at IS NOT NULL",[userId,userId,id]))[0];
}
