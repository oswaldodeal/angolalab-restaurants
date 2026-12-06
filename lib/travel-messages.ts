import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {prepareTravelOrders} from '@/lib/travel-orders';
export async function prepareTravelMessages(){
 await prepareTravelOrders();
 await executePrivateSql("CREATE TABLE IF NOT EXISTS travel_order_messages (id TEXT PRIMARY KEY,order_id TEXT NOT NULL,sender_role TEXT NOT NULL CHECK(sender_role IN ('customer','agency')),body TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
 await executePrivateSql("CREATE INDEX IF NOT EXISTS travel_order_messages_order ON travel_order_messages(order_id,created_at,id)");
}
export async function travelMessages(userId:string,orderId:string,role:'customer'|'agency'){
 await prepareTravelMessages();
 return sqlRows(await executePrivateSql("SELECT m.id,m.sender_role,m.body,m.created_at FROM travel_order_messages m JOIN travel_orders o ON o.id=m.order_id JOIN travel_agency_submissions a ON a.id=o.agency_id WHERE o.id=? AND "+(role==='customer'?"o.customer_id=?":"a.owner_id=? AND a.status='basic' AND a.verified_at IS NOT NULL")+" ORDER BY m.created_at DESC,m.id DESC LIMIT 100",[orderId,userId])).reverse();
}
