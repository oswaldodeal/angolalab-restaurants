'use server';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { accountsConfigured } from '@/lib/account-auth';
import { prepareAccommodations } from '@/lib/accommodations';
import { executePrivateSql } from '@/lib/turso';
import { verifiedContactKeys, pilotContactBlocked } from '@/lib/pilot-access-blocks';

export async function requestAccommodationVerification(_previous:string|null,form:FormData):Promise<string> {
  if(!accountsConfigured())return 'unavailable';
  const id=form.get('id');
  if(typeof id!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||form.get('confirm')!=='on')return 'invalid';
  try {
    const {userId}=await auth(); if(!userId)return 'sign-in';
    const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'sign-in';
    await prepareAccommodations();
    const result=await executePrivateSql(`UPDATE accommodation_submissions SET verification_requested_at=?, verification_note=NULL,verification_reviewed_at=NULL
      WHERE id=? AND owner_id=? AND status='basic' AND verified_at IS NULL AND verification_requested_at IS NULL
      AND length(trim(address))>0 AND length(trim(phone))>0 AND NOT (${pilotContactBlocked})`,[new Date().toISOString(),id,userId,keys]);
    if(result.affected_row_count!==1)return 'not-eligible';
    for(const path of ['/staff/review/accommodation','/pt/alojamentos/registar','/en/accommodation/register','/pt/alojamentos/'+id+'/gerir','/en/accommodation/'+id+'/manage'])revalidatePath(path);
    return 'saved';
  }catch{return 'unavailable';}
}
