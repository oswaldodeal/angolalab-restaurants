import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {prepareTravelOrders} from '@/lib/travel-orders';
export async function prepareTravelExperiences(){
 await prepareTravelOrders();
 await executePrivateSql("CREATE TABLE IF NOT EXISTS travel_experiences (order_id TEXT PRIMARY KEY,outcome TEXT NOT NULL CHECK(outcome IN ('ticket-received','no-ticket','cancelled','problem')),feedback TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
}
export async function customerTravelExperience(userId:string,id:string){
 await prepareTravelExperiences();
 return sqlRows(await executePrivateSql("SELECT e.outcome,e.feedback,e.created_at FROM travel_experiences e JOIN travel_orders o ON o.id=e.order_id WHERE o.customer_id=? AND o.id=?",[userId,id]))[0];
}
export async function staffTravelExperiences(){
 await prepareTravelExperiences();
 return sqlRows(await executePrivateSql("SELECT e.order_id,e.outcome,e.feedback,e.created_at,a.agency_name,o.departure_date,CASE WHEN o.cancelled_at IS NOT NULL THEN 'cancelled' ELSE o.status END AS request_status FROM travel_experiences e JOIN travel_orders o ON o.id=e.order_id JOIN travel_agency_submissions a ON a.id=o.agency_id ORDER BY e.created_at DESC LIMIT 200"));
}
