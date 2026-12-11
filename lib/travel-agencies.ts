import 'server-only';
import { executePrivateSql, sqlRows } from '@/lib/turso';
export async function prepareTravelAgencies() {
 await executePrivateSql("CREATE TABLE IF NOT EXISTS travel_agency_submissions (id TEXT PRIMARY KEY, owner_id TEXT NOT NULL UNIQUE, agency_name TEXT NOT NULL, owner_name TEXT NOT NULL, country TEXT NOT NULL, city TEXT NOT NULL, address TEXT NOT NULL, phone TEXT NOT NULL, opening_hours TEXT NOT NULL, scope TEXT NOT NULL CHECK(scope IN ('national','international','both')), status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','basic')), email TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
 const columns=sqlRows(await executePrivateSql("PRAGMA table_info(travel_agency_submissions)"));
 if(!columns.some(c=>c.name==='email')) {try{await executePrivateSql("ALTER TABLE travel_agency_submissions ADD COLUMN email TEXT NOT NULL DEFAULT ''");}catch(error){const current=sqlRows(await executePrivateSql("PRAGMA table_info(travel_agency_submissions)"));if(!current.some(c=>c.name==='email'))throw error;}}
 for(const column of ['review_note','reviewed_at','verification_requested_at','verified_at','verification_note','description','logo_image','cover_image','pro_requested_at','pro_at','pro_note','community_published_at','employment_status']) {
  if(!columns.some(c=>c.name===column)) {try{await executePrivateSql('ALTER TABLE travel_agency_submissions ADD COLUMN '+column+' TEXT');}catch(error){const current=sqlRows(await executePrivateSql("PRAGMA table_info(travel_agency_submissions)"));if(!current.some(c=>c.name===column))throw error;}}
 }
}
export async function travelSubmissions(){await prepareTravelAgencies();return sqlRows(await executePrivateSql("SELECT id, agency_name, owner_name, country, city, address, phone, email, opening_hours, scope, status, created_at, review_note, reviewed_at, verification_requested_at, verified_at, verification_note, pro_requested_at, pro_at, pro_note FROM travel_agency_submissions ORDER BY created_at DESC LIMIT 100"));}

export async function publishBasicTravel(id:string,note:string){
 await prepareTravelAgencies();
 const result=await executePrivateSql("UPDATE travel_agency_submissions SET status='basic', review_note=?, reviewed_at=CURRENT_TIMESTAMP WHERE id=? AND status='pending'",[note,id]);
 return result.affected_row_count===1;
}
export async function publicTravelAgencies(){
 await prepareTravelAgencies();
 return sqlRows(await executePrivateSql("SELECT id, agency_name, country, city, opening_hours, scope, cover_image, verified_at, pro_at FROM travel_agency_submissions WHERE status='basic' ORDER BY agency_name LIMIT 100"));
}

export async function ownerTravelAgency(userId:string){await prepareTravelAgencies();return sqlRows(await executePrivateSql("SELECT id, agency_name, country, city, opening_hours, scope, status, verification_requested_at, verified_at, pro_requested_at, pro_at, community_published_at, description, logo_image, cover_image, employment_status FROM travel_agency_submissions WHERE owner_id=? LIMIT 1",[userId]))[0]??null;}

export async function publicTravelAgency(id:string){if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id))return null;await prepareTravelAgencies();return sqlRows(await executePrivateSql("SELECT id, agency_name, country, city, opening_hours, scope, description, logo_image, cover_image, verified_at, pro_at, community_published_at, employment_status, CASE WHEN verified_at IS NOT NULL THEN address ELSE NULL END AS address, CASE WHEN verified_at IS NOT NULL THEN phone ELSE NULL END AS phone FROM travel_agency_submissions WHERE id=? AND status='basic' LIMIT 1",[id]))[0]??null;}

export async function communityTravelAgencies(){
 await prepareTravelAgencies();
 return sqlRows(await executePrivateSql("SELECT id,agency_name,city,country,description,logo_image,pro_at FROM travel_agency_submissions WHERE status='basic' AND verified_at IS NOT NULL AND community_published_at IS NOT NULL ORDER BY agency_name LIMIT 100"));
}

export async function communityTravelAgency(id:string){
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id))return null;
 await prepareTravelAgencies();
 return sqlRows(await executePrivateSql("SELECT id,agency_name,city,country,description,logo_image,scope,pro_at FROM travel_agency_submissions WHERE id=? AND status='basic' AND verified_at IS NOT NULL AND community_published_at IS NOT NULL",[id]))[0]??null;
}
