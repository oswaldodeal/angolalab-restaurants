import 'server-only';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import { prepareTravelAgencies } from '@/lib/travel-agencies';
export async function prepareTravelOffers(){
 await prepareTravelAgencies();
 await executePrivateSql("CREATE TABLE IF NOT EXISTS travel_offers (id TEXT PRIMARY KEY, agency_id TEXT NOT NULL, origin_id TEXT NOT NULL, destination_id TEXT NOT NULL, transport TEXT NOT NULL CHECK(transport IN ('flight','coach','train')), fare_minor TEXT NOT NULL, currency TEXT NOT NULL, departure_date TEXT NOT NULL, expiry_date TEXT NOT NULL, conditions TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','revoked')), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
}
export async function ownerTravelOffers(userId:string){await prepareTravelOffers();return sqlRows(await executePrivateSql("SELECT o.* FROM travel_offers o JOIN travel_agency_submissions a ON a.id=o.agency_id WHERE a.owner_id=? ORDER BY o.created_at DESC LIMIT 100",[userId]));}
