'use server';
import {auth} from '@clerk/nextjs/server';
import {revalidatePath} from 'next/cache';
import {accountsConfigured} from '@/lib/account-auth';
import {prepareAccommodations} from '@/lib/accommodations';
import {executePrivateSql} from '@/lib/turso';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
const validId=(id:unknown):id is string=>typeof id==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
function refresh(id:string){for(const path of ['/staff/review/accommodation','/pt/alojamentos','/en/accommodation','/pt/alojamentos/registar','/en/accommodation/register','/pt/alojamentos/'+id,'/en/accommodation/'+id,'/pt/alojamentos/'+id+'/gerir','/en/accommodation/'+id+'/manage','/pt/conta','/en/account'])revalidatePath(path);}
export async function requestAccommodationPro(_previous:string|null,form:FormData):Promise<string>{
 if(!accountsConfigured())return 'unavailable';
 const id=form.get('id');if(!validId(id))return 'invalid';
 try{const {userId}=await auth();if(!userId)return 'denied';const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'denied';await prepareAccommodations();
 const result=await executePrivateSql(`UPDATE accommodation_submissions SET pro_requested_at=?,pro_note=NULL,pro_reviewed_at=NULL WHERE id=? AND owner_id=? AND status='basic' AND verified_at IS NOT NULL AND pro_at IS NULL AND pro_requested_at IS NULL AND NOT (${pilotContactBlocked})`,[new Date().toISOString(),id,userId,keys]);
 if(result.affected_row_count!==1)return 'denied';refresh(id);return 'saved';}catch{return 'unavailable';}
}
export async function saveAccommodationEmployment(_previous:string,form:FormData):Promise<string>{
 if(!accountsConfigured())return 'unavailable';
 const id=form.get('id'),status=form.get('status');
 if(!validId(id)||typeof status!=='string'||!['hidden','hiring','not_hiring'].includes(status))return 'invalid';
 try{const {userId}=await auth();if(!userId)return 'denied';const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'denied';await prepareAccommodations();
 const result=await executePrivateSql(`UPDATE accommodation_submissions SET employment_status=? WHERE id=? AND owner_id=? AND status='basic' AND verified_at IS NOT NULL AND pro_at IS NOT NULL AND NOT (${pilotContactBlocked})`,[status,id,userId,keys]);
 if(result.affected_row_count!==1)return 'denied';refresh(id);return 'saved';}catch{return 'unavailable';}
}
