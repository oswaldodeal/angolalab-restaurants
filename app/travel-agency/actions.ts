'use server';
import { auth } from '@clerk/nextjs/server';
import { randomUUID } from 'node:crypto';
import { accountsConfigured } from '@/lib/account-auth';
import { prepareTravelAgencies } from '@/lib/travel-agencies';
import { executePrivateSql } from '@/lib/turso';
import { verifiedContactKeys, pilotContactBlocked } from '@/lib/pilot-access-blocks';
export async function submitTravelAgency(_previous:string|null, form:FormData):Promise<string>{
 if(!accountsConfigured() || (process.env.STAFF_REVIEW_PASSWORD?.length ?? 0)<16) return 'unavailable';
 let userId: string | null;
 try { ({userId}=await auth()); } catch { console.error('Travel registration authentication unavailable'); return 'unavailable'; }
 if(!userId)return 'sign-in';
 const fields=['agencyName','ownerName','country','city','address','phone','openingHours','scope','email'];
 const values=fields.map(k=>form.get(k));
 if(values.some(v=>typeof v!=='string'||!v.trim()||v.length>250)||form.get('consent')!=='on')return 'invalid';
 const clean=values.map(v=>String(v).trim());
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean[8]))return 'invalid';
 if(!['national','international','both'].includes(clean[7]))return 'invalid';
 try {const keys=await verifiedContactKeys(userId); if(!JSON.parse(keys).length)return 'sign-in'; await prepareTravelAgencies();
 const result=await executePrivateSql(`INSERT INTO travel_agency_submissions (id,owner_id,agency_name,owner_name,country,city,address,phone,opening_hours,scope,email) SELECT ?,?,?,?,?,?,?,?,?,?,? WHERE NOT (${pilotContactBlocked}) ON CONFLICT(owner_id) DO NOTHING`,[randomUUID(),userId,...clean,keys]);
 return result.affected_row_count===1?'saved':'not-eligible';
 }catch(error){const code=error instanceof Error?error.message:'';console.error('Travel registration write failed', /^TURSO_[A-Z_]+$/.test(code)?code:'UNKNOWN');return 'unavailable';}
}

export async function requestTravelVerification(_previous:string|null,_form:FormData):Promise<string>{
 try{
 if(!accountsConfigured())return 'unavailable';
 const {userId}=await auth();if(!userId)return 'sign-in';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'sign-in';
 await prepareTravelAgencies();
 const result=await executePrivateSql(`UPDATE travel_agency_submissions SET verification_requested_at=CURRENT_TIMESTAMP WHERE owner_id=? AND status='basic' AND verification_requested_at IS NULL AND NOT (${pilotContactBlocked})`,[userId,keys]);
 return result.affected_row_count===1?'saved':'not-eligible';
 }catch{return 'unavailable';}
}

export async function saveTravelProfile(_previous:string|null,form:FormData):Promise<string>{
 try{
 if(!accountsConfigured())return 'unavailable';
 const {userId}=await auth();if(!userId)return 'sign-in';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'sign-in';
 const description=form.get('description'),hours=form.get('hours');
 if(typeof description!=='string'||description.length>1200||typeof hours!=='string'||!hours.trim()||hours.length>250)return 'invalid';
 const updates:string[]=['description=?','opening_hours=?'];const values:Array<string|null>=[description.trim(),hours.trim()];
 for(const [field,column] of [['logo','logo_image'],['cover','cover_image']]){
 const file=form.get(field);const remove=form.get('remove_'+field)==='on';
 if(file instanceof File&&file.size>0){
 if(remove||file.size>250000||!['image/jpeg','image/png','image/webp'].includes(file.type))return 'invalid-image';
 const bytes=Buffer.from(await file.arrayBuffer());
 const valid=file.type==='image/jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:file.type==='image/png'?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
 if(!valid)return 'invalid-image';
 updates.push(column+'=?');values.push('data:'+file.type+';base64,'+bytes.toString('base64'));
 }else if(remove){updates.push(column+'=?');values.push(null);}
 }
 await prepareTravelAgencies();
 const result=await executePrivateSql(`UPDATE travel_agency_submissions SET ${updates.join(', ')} WHERE owner_id=? AND status='basic' AND NOT (${pilotContactBlocked})`,[...values,userId,keys]);
 return result.affected_row_count===1?'saved':'not-eligible';
 }catch{return 'unavailable';}
}

export async function requestTravelPro(_previous:string|null,_form:FormData):Promise<string>{
 try{
 if(!accountsConfigured())return 'unavailable';
 const {userId}=await auth();if(!userId)return 'sign-in';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'sign-in';
 await prepareTravelAgencies();
 const result=await executePrivateSql(`UPDATE travel_agency_submissions SET pro_requested_at=CURRENT_TIMESTAMP WHERE owner_id=? AND status='basic' AND verified_at IS NOT NULL AND pro_at IS NULL AND pro_requested_at IS NULL AND NOT (${pilotContactBlocked})`,[userId,keys]);
 return result.affected_row_count===1?'saved':'not-eligible';
 }catch{return 'unavailable';}
}
