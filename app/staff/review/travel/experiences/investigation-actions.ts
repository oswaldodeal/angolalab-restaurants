'use server';
import {auth} from '@clerk/nextjs/server';
import {staffAuthorized} from '@/lib/staff-auth';
import {prepareTravelExperiences} from '@/lib/travel-experiences';
import {prepareTravelMessages} from '@/lib/travel-messages';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {randomUUID} from 'node:crypto';
export type InvestigationResult={status:string;messages?:{role:string;body:string;date:string}[];auditId?:string};
export async function investigateTravel(_previous:InvestigationResult,form:FormData):Promise<InvestigationResult>{
 try{
 if(!await staffAuthorized())return {status:'denied'};
 const {userId}=await auth();
 const allowed=(process.env.TRAVEL_INVESTIGATOR_USER_IDS??'').split(',').map(x=>x.trim()).filter(Boolean);
 if(!userId||!allowed.includes(userId))return {status:'identity-required'};
 const order=String(form.get('order')??''),reason=String(form.get('reason')??'').trim();
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(order)||reason.length<30||reason.length>1000||form.get('confirm')!=='yes')return {status:'invalid'};
 await prepareTravelExperiences();await prepareTravelMessages();
 await executePrivateSql("CREATE TABLE IF NOT EXISTS travel_investigation_access (id TEXT PRIMARY KEY,order_id TEXT NOT NULL,investigator_id TEXT NOT NULL,reason TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
 const auditId=randomUUID();
 const logged=await executePrivateSql("INSERT INTO travel_investigation_access(id,order_id,investigator_id,reason) SELECT ?,order_id,?,? FROM travel_experiences WHERE order_id=?",[auditId,userId,reason,order]);
 if(!Number(logged.affected_row_count))return {status:'denied'};
 const rows=sqlRows(await executePrivateSql("SELECT sender_role,body,created_at FROM travel_order_messages WHERE order_id=? ORDER BY created_at DESC,id DESC LIMIT 100",[order]));
 return {status:'opened',auditId,messages:rows.reverse().map(x=>({role:x.sender_role??'',body:x.body??'',date:x.created_at??''}))};
 }catch{return {status:'unavailable'};}
}
