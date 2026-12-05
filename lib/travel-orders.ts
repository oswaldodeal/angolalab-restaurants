import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {prepareTravelOffers} from '@/lib/travel-offers';
export async function prepareTravelOrders(){
 await prepareTravelOffers();
 await executePrivateSql("CREATE TABLE IF NOT EXISTS travel_orders (id TEXT PRIMARY KEY, offer_id TEXT NOT NULL, agency_id TEXT NOT NULL, customer_id TEXT NOT NULL, origin_id TEXT NOT NULL, destination_id TEXT NOT NULL, transport TEXT NOT NULL, departure_date TEXT NOT NULL, fare_minor TEXT NOT NULL, currency TEXT NOT NULL, conditions TEXT NOT NULL, passengers INTEGER NOT NULL CHECK(passengers BETWEEN 1 AND 10), status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','declined')), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
 await executePrivateSql("CREATE UNIQUE INDEX IF NOT EXISTS travel_orders_pending_unique ON travel_orders(customer_id,offer_id) WHERE status='pending'");
}
export async function customerTravelOrders(userId:string){
 await prepareTravelOrders();
 return sqlRows(await executePrivateSql("SELECT o.id,o.origin_id,o.destination_id,o.departure_date,o.fare_minor,o.currency,o.passengers,o.status,a.agency_name FROM travel_orders o JOIN travel_agency_submissions a ON a.id=o.agency_id WHERE o.customer_id=? ORDER BY o.created_at DESC LIMIT 100",[userId]));
}
