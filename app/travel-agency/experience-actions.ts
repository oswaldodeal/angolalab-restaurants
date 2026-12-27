'use server';
import {auth} from '@clerk/nextjs/server';
import {accountsConfigured} from '@/lib/account-auth';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
import {executePrivateSql} from '@/lib/turso';
import {prepareTravelExperiences} from '@/lib/travel-experiences';
import {revalidatePath} from 'next/cache';
export async function submitTravelExperience(_previous:string,form:FormData):Promise<string>{
 try{
 if(!accountsConfigured())return 'unavailable';
 const {userId}=await auth();if(!userId)return 'unavailable';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'unavailable';
 const id=String(form.get('id')??''),outcome=String(form.get('outcome')??''),feedback=String(form.get('feedback')??'').trim();
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||!['ticket-received','no-ticket','cancelled','problem'].includes(outcome)||feedback.length>1000||(outcome==='problem'&&!feedback)||form.get('confirm')!=='on')return 'invalid';
 await prepareTravelExperiences();
 const result=await executePrivateSql(`INSERT INTO travel_experiences(order_id,outcome,feedback) SELECT o.id,?,? FROM travel_orders o WHERE o.id=? AND o.customer_id=? AND (o.status IN ('accepted','declined') OR o.cancelled_at IS NOT NULL OR ?='problem') AND (?<>'ticket-received' OR (o.status='accepted' AND o.cancelled_at IS NULL)) AND (?<>'cancelled' OR o.cancelled_at IS NOT NULL) AND NOT (${pilotContactBlocked}) ON CONFLICT DO NOTHING`,[outcome,feedback,id,userId,outcome,outcome,outcome,keys]);
 if(!Number(result.affected_row_count))return 'stale';
 revalidatePath('/pt/conta');revalidatePath('/en/account');return 'saved';
 }catch{return 'unavailable';}
}
