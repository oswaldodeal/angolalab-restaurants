'use server';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { accountsConfigured } from '@/lib/account-auth';
import { executePrivateSql } from '@/lib/turso';
import { prepareAccommodationOffers } from '@/lib/accommodation-offers';
import { verifiedContactKeys,pilotContactBlocked } from '@/lib/pilot-access-blocks';
import { randomUUID } from 'node:crypto';

const validId=(id:unknown):id is string=>typeof id==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
const value=(form:FormData,key:string)=>String(form.get(key)??'').trim();
function refresh(id:string){for(const path of ['/staff/review/accommodation','/findme','/en/accommodation/'+id,'/pt/alojamentos/'+id,'/en/accommodation/'+id+'/manage','/pt/alojamentos/'+id+'/gerir'])revalidatePath(path);}
export async function submitAccommodationOffer(_previous:string,form:FormData):Promise<string>{
  if(!accountsConfigured())return 'unavailable';
  const id=form.get('property'),title=value(form,'title'),price=value(form,'price').replace(',','.'),currency=value(form,'currency'),expiry=value(form,'expiry'),conditions=value(form,'conditions');
  if(!validId(id)||title.length<3||title.length>100||conditions.length<10||conditions.length>1000||!/^[0-9]{1,8}(?:\.[0-9]{1,2})?$/.test(price)||Number(price)<=0||!['AOA','GBP','EUR','USD'].includes(currency)||!/^\d{4}-\d{2}-\d{2}$/.test(expiry)||!Number.isFinite(Date.parse(expiry))||new Date(expiry).toISOString().slice(0,10)!==expiry||expiry<new Date().toISOString().slice(0,10)||form.get('confirm')!=='on')return 'invalid';
  try{
    const {userId}=await auth();if(!userId)return 'denied';
    const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'denied';
    await prepareAccommodationOffers();
    const result=await executePrivateSql(`INSERT INTO accommodation_offers(id,accommodation_id,pro_at,title,price_minor,currency,expiry_date,conditions) SELECT ?,id,pro_at,?,?,?,?,? FROM accommodation_submissions WHERE id=? AND owner_id=? AND status='basic' AND verified_at IS NOT NULL AND pro_at IS NOT NULL AND NOT (${pilotContactBlocked})`,[randomUUID(),title,String(Math.round(Number(price)*100)),currency,expiry,conditions,id,userId,keys]);
    if(result.affected_row_count!==1)return 'denied';refresh(id);return 'saved';
  }catch{return 'unavailable';}
}
export async function withdrawAccommodationOffer(_previous:string,form:FormData):Promise<string>{
  if(!accountsConfigured())return 'unavailable';
  const id=form.get('id'),property=form.get('property');if(!validId(id)||!validId(property))return 'invalid';
  try{
    const {userId}=await auth();if(!userId)return 'denied';
    await prepareAccommodationOffers();
    const result=await executePrivateSql("UPDATE accommodation_offers SET withdrawn_at=CURRENT_TIMESTAMP WHERE id=? AND accommodation_id=? AND withdrawn_at IS NULL AND status IN ('pending','approved') AND EXISTS (SELECT 1 FROM accommodation_submissions a WHERE a.id=accommodation_offers.accommodation_id AND a.owner_id=?)",[id,property,userId]);
    if(result.affected_row_count!==1)return 'denied';refresh(property);return 'withdrawn';
  }catch{return 'unavailable';}
}
