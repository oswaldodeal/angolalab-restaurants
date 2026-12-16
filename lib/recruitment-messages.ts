import 'server-only';
import {auth} from '@clerk/nextjs/server';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {prepareRestaurantDatabase} from '@/lib/restaurant-data';
export async function prepareRecruitment(){
 await prepareRestaurantDatabase();
 await executePrivateSql("CREATE TABLE IF NOT EXISTS recruitment_messages (id TEXT PRIMARY KEY, restaurant_id TEXT NOT NULL, candidate_id TEXT NOT NULL, owner_id TEXT NOT NULL, sender_role TEXT NOT NULL CHECK(sender_role IN ('candidate','employer')), body TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
 await executePrivateSql("CREATE INDEX IF NOT EXISTS recruitment_participants ON recruitment_messages(restaurant_id,candidate_id,owner_id,created_at)");
}
export const hiringJoin=" JOIN restaurant_verified_contacts v ON v.id=l.id JOIN restaurant_pro_plans p ON p.id=l.id JOIN restaurant_employment_status e ON e.restaurant_id=l.id ";
export const hiringWhere="v.is_active=1 AND v.verified_at<>'' AND v.public_address<>'' AND v.public_phone<>'' AND p.profile_tier='pro' AND e.status='hiring'";
export async function recruitmentInbox(restaurantId?:string){
 const {userId}=await auth(); if(!userId) return null;
 await prepareRecruitment();
 const target=restaurantId?sqlRows(await executePrivateSql("SELECT l.id,l.name FROM restaurant_listings l JOIN restaurant_owners o ON o.restaurant_id=l.id "+hiringJoin+" WHERE l.id=? AND o.clerk_user_id<>? AND "+hiringWhere,[restaurantId,userId]))[0]:undefined;
 const messages=sqlRows(await executePrivateSql("SELECT m.*,l.name FROM recruitment_messages m JOIN restaurant_listings l ON l.id=m.restaurant_id JOIN restaurant_owners o ON o.restaurant_id=l.id AND o.clerk_user_id=m.owner_id WHERE m.candidate_id=? OR m.owner_id=? ORDER BY m.created_at DESC,m.id DESC LIMIT 500",[userId,userId])).reverse();
 return {userId,target,messages};
}
