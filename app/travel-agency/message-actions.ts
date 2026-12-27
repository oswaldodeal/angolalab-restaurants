'use server';
import {auth} from '@clerk/nextjs/server';
import {randomUUID} from 'node:crypto';
import {accountsConfigured} from '@/lib/account-auth';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
import {executePrivateSql} from '@/lib/turso';
import {prepareTravelMessages} from '@/lib/travel-messages';
import {revalidatePath} from 'next/cache';
export async function sendTravelMessage(_previous:string,form:FormData):Promise<string>{
 try{
 if(!accountsConfigured())return 'unavailable';
 const {userId}=await auth();if(!userId)return 'unavailable';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'unavailable';
 const id=String(form.get('id')??''),body=String(form.get('body')??'').trim();
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||!body||body.length>500)return 'invalid';
 await prepareTravelMessages();
 const result=await executePrivateSql(`INSERT INTO travel_order_messages(id,order_id,sender_role,body)
 SELECT ?,o.id,CASE WHEN o.customer_id=? THEN 'customer' ELSE 'agency' END,?
 FROM travel_orders o JOIN travel_agency_submissions a ON a.id=o.agency_id
 WHERE o.id=? AND o.status IN ('pending','accepted') AND o.cancelled_at IS NULL AND a.status='basic' AND a.verified_at IS NOT NULL AND (o.customer_id=? OR a.owner_id=?) AND NOT (${pilotContactBlocked}) AND (SELECT COUNT(*) FROM travel_order_messages m WHERE m.order_id=o.id AND m.sender_role=CASE WHEN o.customer_id=? THEN 'customer' ELSE 'agency' END AND m.created_at>=datetime('now','-1 minute'))<5`,[randomUUID(),userId,body,id,userId,userId,keys,userId]);
 if(!Number(result.affected_row_count))return 'unavailable';
 revalidatePath('/pt/conta');revalidatePath('/en/account');return 'sent';
 }catch{return 'unavailable';}
}
