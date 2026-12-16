import 'server-only';
import {auth} from '@clerk/nextjs/server';
import {staffAuthorized} from '@/lib/staff-auth';
import {executePrivateSql,sqlRows} from '@/lib/turso';
export async function travelAuditAuthorized(){
 if(!await staffAuthorized())return false;
 const {userId}=await auth();
 return !!userId&&(process.env.TRAVEL_AUDITOR_USER_IDS??'').split(',').map(x=>x.trim()).includes(userId);
}
export async function prepareTravelInvestigationAudit(){
 await executePrivateSql("CREATE TABLE IF NOT EXISTS travel_investigation_access (id TEXT PRIMARY KEY,order_id TEXT NOT NULL,investigator_id TEXT NOT NULL,reason TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
}
export async function travelInvestigationAudit(){
 if(!await travelAuditAuthorized())throw new Error('AUDIT_ACCESS_DENIED');
 await prepareTravelInvestigationAudit();
 return sqlRows(await executePrivateSql("SELECT id,order_id,investigator_id,reason,created_at FROM travel_investigation_access ORDER BY created_at DESC,id DESC LIMIT 200"));
}
