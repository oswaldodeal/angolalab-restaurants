import 'server-only';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import { prepareTravelAgencies } from '@/lib/travel-agencies';
export async function prepareTravelOffers(){
 await prepareTravelAgencies();
 await executePrivateSql("CREATE TABLE IF NOT EXISTS travel_offers (id TEXT PRIMARY KEY, agency_id TEXT NOT NULL, origin_id TEXT NOT NULL, destination_id TEXT NOT NULL, transport TEXT NOT NULL CHECK(transport IN ('flight','coach','train')), fare_minor TEXT NOT NULL, currency TEXT NOT NULL, departure_date TEXT NOT NULL, expiry_date TEXT NOT NULL, conditions TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','revoked')), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
 const columns=sqlRows(await executePrivateSql("PRAGMA table_info(travel_offers)"));
 for(const column of ['review_note','reviewed_at','revocation_note','revoked_at','withdrawn_at']){
 if(!columns.some(c=>c.name===column)){try{await executePrivateSql("ALTER TABLE travel_offers ADD COLUMN "+column+" TEXT");}catch(error){if(!sqlRows(await executePrivateSql("PRAGMA table_info(travel_offers)")).some(c=>c.name===column))throw error;}}
 }
}
export async function ownerTravelOffers(userId:string){await prepareTravelOffers();return sqlRows(await executePrivateSql("SELECT o.*,CASE WHEN o.withdrawn_at IS NOT NULL THEN 'withdrawn' WHEN o.status IN ('pending','approved') AND (o.expiry_date<date('now') OR o.departure_date<date('now')) THEN 'expired' ELSE o.status END AS lifecycle_status FROM travel_offers o JOIN travel_agency_submissions a ON a.id=o.agency_id WHERE a.owner_id=? ORDER BY o.created_at DESC LIMIT 100",[userId]));}

export async function staffTravelOffers(){await prepareTravelOffers();return sqlRows(await executePrivateSql("SELECT o.*,a.agency_name,a.verified_at FROM travel_offers o JOIN travel_agency_submissions a ON a.id=o.agency_id ORDER BY CASE o.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,o.created_at DESC LIMIT 200"));}
export async function decideTravelOffer(id:string,decision:'approve'|'reject'|'revoke',note:string){
 await prepareTravelOffers();
 const result=decision==='revoke'?await executePrivateSql("UPDATE travel_offers SET status='revoked',revocation_note=?,revoked_at=CURRENT_TIMESTAMP WHERE id=? AND status='approved'",[note,id]):await executePrivateSql("UPDATE travel_offers SET status=?,review_note=?,reviewed_at=CURRENT_TIMESTAMP WHERE id=? AND status='pending' AND withdrawn_at IS NULL AND (?='rejected' OR (expiry_date>=date('now') AND departure_date>=date('now') AND EXISTS (SELECT 1 FROM travel_agency_submissions a WHERE a.id=travel_offers.agency_id AND a.status='basic' AND a.verified_at IS NOT NULL)))",[decision==='approve'?'approved':'rejected',note,id,decision==='approve'?'approved':'rejected']);
 return result.affected_row_count===1;
}

export async function publicTravelOffers(agencyId?:string,proOnly=false){
 await prepareTravelOffers();
 return sqlRows(await executePrivateSql("SELECT o.id,o.agency_id,o.origin_id,o.destination_id,o.transport,o.fare_minor,o.currency,o.departure_date,o.expiry_date,o.conditions,a.agency_name FROM travel_offers o JOIN travel_agency_submissions a ON a.id=o.agency_id WHERE o.status='approved' AND o.withdrawn_at IS NULL AND a.status='basic' AND a.verified_at IS NOT NULL AND o.expiry_date>=date('now') AND o.departure_date>=date('now')"+(proOnly?" AND a.pro_at IS NOT NULL":"")+(agencyId?" AND o.agency_id=?":"")+" ORDER BY o.departure_date,o.id LIMIT 200",agencyId?[agencyId]:[]));
}
