'use server';
import { staffAuthorized } from '@/lib/staff-auth';
import { executePrivateSql } from '@/lib/turso';
import { publishBasicTravel, prepareTravelAgencies } from '@/lib/travel-agencies';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
export async function approveTravelBasic(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const id=form.get('id'), raw=form.get('note');
 if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id)||typeof raw!=='string'||raw.trim().length<20||raw.length>2000||form.get('confirm')!=='on')redirect('/staff/review/travel?result=invalid');
 let result='error';try{result=await publishBasicTravel(id,raw.trim())?'saved':'stale';}catch{}
 revalidatePath('/pt/viagens');revalidatePath('/en/travelling');revalidatePath('/staff/review/travel');
 redirect('/staff/review/travel?result='+result);
}

export async function verifyTravelAgency(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const id=form.get('id'),note=form.get('note');
 if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id)||typeof note!=='string'||note.trim().length<20||note.length>2000||form.get('confirm')!=='on')redirect('/staff/review/travel?result=invalid');
 let result='error';try{await prepareTravelAgencies();const write=await executePrivateSql("UPDATE travel_agency_submissions SET verified_at=CURRENT_TIMESTAMP, verification_note=? WHERE id=? AND status='basic' AND verification_requested_at IS NOT NULL AND verified_at IS NULL",[note.trim(),id]);result=write.affected_row_count===1?'verified':'stale';}catch{}
 revalidatePath('/staff/review/travel');redirect('/staff/review/travel?result='+result);
}
export async function approveTravelPro(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const id=form.get('id'),note=form.get('note');
 if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id)||typeof note!=='string'||note.trim().length<20||note.length>2000||form.get('confirm')!=='on')redirect('/staff/review/travel?result=invalid');
 let result='error';try{await prepareTravelAgencies();const write=await executePrivateSql("UPDATE travel_agency_submissions SET pro_at=CURRENT_TIMESTAMP,pro_note=? WHERE id=? AND status='basic' AND verified_at IS NOT NULL AND pro_requested_at IS NOT NULL AND pro_at IS NULL",[note.trim(),id]);result=write.affected_row_count===1?'pro':'stale';}catch{}
 revalidatePath('/','layout');redirect('/staff/review/travel?result='+result);
}
