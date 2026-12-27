'use server';
import { auth } from '@clerk/nextjs/server';
import { randomUUID } from 'node:crypto';
import { accountsConfigured } from '@/lib/account-auth';
import { verifiedContactKeys,pilotContactBlocked } from '@/lib/pilot-access-blocks';
import { executePrivateSql } from '@/lib/turso';
import { destinationCatalogue } from '@/lib/destination-images';
import { prepareTravelOffers } from '@/lib/travel-offers';
import { revalidatePath } from 'next/cache';
export async function submitTravelOffer(_previous:string|null,form:FormData):Promise<string>{
 try{
 if(!accountsConfigured())return 'unavailable';
 const {userId}=await auth();if(!userId)return 'sign-in';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'sign-in';
 const fields=['origin','destination','transport','fare','currency','departure','expiry','conditions'].map(k=>form.get(k));
 if(fields.some(v=>typeof v!=='string'||!v.trim()||v.length>2000))return 'invalid';
 const [origin,destination,transport,fare,currency,departure,expiry,conditions]=fields.map(v=>String(v).trim());
 const catalogue=await destinationCatalogue(),from=catalogue.find(d=>d.id===origin),to=catalogue.find(d=>d.id===destination);
 const dateValid=(v:string)=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
 const today=new Date().toISOString().slice(0,10);
 if(!from||!to||origin===destination||!['flight','coach','train'].includes(transport)||!['AOA','EUR','GBP','USD'].includes(currency)||!/^\d{1,9}(\.\d{1,2})?$/.test(fare)||Number(fare)<=0||!dateValid(departure)||!dateValid(expiry)||expiry<today||departure<expiry)return 'invalid';
 const scope=from.countryEn.toLowerCase()===to.countryEn.toLowerCase()?'national':'international';
 await prepareTravelOffers();
 const write=await executePrivateSql(`INSERT INTO travel_offers (id,agency_id,origin_id,destination_id,transport,fare_minor,currency,departure_date,expiry_date,conditions) SELECT ?,id,?,?,?,?,?,?,?,? FROM travel_agency_submissions WHERE owner_id=? AND status='basic' AND verified_at IS NOT NULL AND scope IN (?,'both') AND NOT (${pilotContactBlocked})`,[randomUUID(),origin,destination,transport,String(Math.round(Number(fare)*100)),currency,departure,expiry,conditions,userId,scope,keys]);
 if(write.affected_row_count!==1)return 'not-eligible';revalidatePath('/','layout');return 'saved';
 }catch{return 'unavailable';}
}

export async function withdrawTravelOffer(_previous:string|null,form:FormData):Promise<string>{
 try{
 if(!accountsConfigured())return 'unavailable';
 const {userId}=await auth();if(!userId)return 'sign-in';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'sign-in';
 const id=form.get('id');if(typeof id!=='string'||!/^[a-f0-9-]{36}$/i.test(id)||form.get('confirm')!=='on')return 'invalid';
 await prepareTravelOffers();
 const write=await executePrivateSql(`UPDATE travel_offers SET withdrawn_at=CURRENT_TIMESTAMP WHERE id=? AND withdrawn_at IS NULL AND status IN ('pending','approved') AND agency_id IN (SELECT id FROM travel_agency_submissions WHERE owner_id=? AND NOT (${pilotContactBlocked}))`,[id,userId,keys]);
 if(write.affected_row_count!==1)return 'not-eligible';
 revalidatePath('/','layout');return 'saved';
 }catch{return 'unavailable';}
}
