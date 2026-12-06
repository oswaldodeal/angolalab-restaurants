'use server';
import {auth} from '@clerk/nextjs/server';
import {randomUUID} from 'node:crypto';
import {accountsConfigured} from '@/lib/account-auth';
import {verifiedContactKeys,pilotContactBlocked,isPilotContactBlocked} from '@/lib/pilot-access-blocks';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {prepareTravelOrders} from '@/lib/travel-orders';
import {revalidatePath} from 'next/cache';
export async function submitTravelOrder(_previous:string,form:FormData):Promise<string>{
 try{
 if(!accountsConfigured())return 'unavailable';
 const {userId}=await auth();if(!userId)return 'signed-out';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'verification-required';
 const id=String(form.get('offerId')??''),quantity=String(form.get('passengers')??'');
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||!/^(?:[1-9]|10)$/.test(quantity)||form.get('confirm')!=='on')return 'invalid';
 await prepareTravelOrders();
 const write=await executePrivateSql(`INSERT INTO travel_orders(id,offer_id,agency_id,customer_id,origin_id,destination_id,transport,departure_date,fare_minor,currency,conditions,passengers)
 SELECT ?,o.id,o.agency_id,?,o.origin_id,o.destination_id,o.transport,o.departure_date,o.fare_minor,o.currency,o.conditions,?
 FROM travel_offers o JOIN travel_agency_submissions a ON a.id=o.agency_id
 WHERE o.id=? AND a.owner_id<>? AND a.status='basic' AND a.verified_at IS NOT NULL AND o.status='approved' AND o.withdrawn_at IS NULL AND o.expiry_date>=date('now') AND o.departure_date>=date('now') AND NOT (${pilotContactBlocked}) ON CONFLICT DO NOTHING`,[randomUUID(),userId,quantity,id,userId,keys]);
 if(!Number(write.affected_row_count)){
 if(await isPilotContactBlocked(keys))return 'blocked';
 const [row]=sqlRows(await executePrivateSql("SELECT CASE WHEN EXISTS(SELECT 1 FROM travel_offers o JOIN travel_agency_submissions a ON a.id=o.agency_id WHERE o.id=? AND a.owner_id=?) THEN 'own-agency' WHEN EXISTS(SELECT 1 FROM travel_orders WHERE offer_id=? AND customer_id=? AND status='pending' AND cancelled_at IS NULL) THEN 'pending-order' ELSE 'stale' END AS reason",[id,userId,id,userId]));
 return row?.reason??'stale';
 }
 revalidatePath('/pt/conta');revalidatePath('/en/account');return 'submitted';
 }catch(error){const code=error instanceof Error?error.message:'';console.error('Travel order submission failed',/^TURSO_[A-Z_]+$/.test(code)?code:'UNKNOWN');return 'unavailable';}
}

export async function decideTravelOrder(_previous:string,form:FormData):Promise<string>{
 try{
 if(!accountsConfigured())return 'unavailable';
 const {userId}=await auth();if(!userId)return 'signed-out';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'verification-required';
 const id=String(form.get('id')??''),decision=String(form.get('decision')??''),note=String(form.get('note')??'').trim();
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||!['accepted','declined'].includes(decision)||note.length>300||(decision==='declined'&&!note)||form.get('confirm')!=='on')return 'invalid';
 await prepareTravelOrders();
 const result=await executePrivateSql(`UPDATE travel_orders SET status=?,decision_note=?,decided_at=CURRENT_TIMESTAMP WHERE id=? AND status='pending' AND cancelled_at IS NULL AND (?='declined' OR departure_date>=date('now')) AND agency_id IN (SELECT id FROM travel_agency_submissions WHERE owner_id=? AND status='basic' AND verified_at IS NOT NULL) AND NOT (${pilotContactBlocked})`,[decision,note,id,decision,userId,keys]);
 if(!Number(result.affected_row_count))return 'stale';
 revalidatePath('/pt/conta');revalidatePath('/en/account');return 'saved';
 }catch{return 'unavailable';}
}

export async function cancelTravelOrder(_previous:string,form:FormData):Promise<string>{
 try{
 if(!accountsConfigured())return 'unavailable';
 const {userId}=await auth();if(!userId)return 'signed-out';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'verification-required';
 const id=String(form.get('id')??''),note=String(form.get('note')??'').trim();
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||note.length>300||form.get('confirm')!=='on')return 'invalid';
 await prepareTravelOrders();
 const result=await executePrivateSql(`UPDATE travel_orders SET cancelled_at=CURRENT_TIMESTAMP,cancellation_note=? WHERE id=? AND customer_id=? AND status IN ('pending','accepted') AND cancelled_at IS NULL AND NOT (${pilotContactBlocked})`,[note,id,userId,keys]);
 if(!Number(result.affected_row_count))return 'stale';
 revalidatePath('/pt/conta');revalidatePath('/en/account');return 'saved';
 }catch{return 'unavailable';}
}
