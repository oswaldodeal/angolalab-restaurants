'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { staffAuthorized } from '@/lib/staff-auth';
import { executePrivateSql } from '@/lib/turso';
import { prepareAccommodations, publishBasicAccommodation } from '@/lib/accommodations';
import { decideAccommodationOffer } from '@/lib/accommodation-offers';

const reviewPath = '/staff/review/accommodation';
export async function approveAccommodationBasic(form: FormData) {
  if (!await staffAuthorized()) redirect('/staff/review/login');
  const id = form.get('id'), note = form.get('note');
  if (typeof id !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id) ||
      typeof note !== 'string' || note.trim().length < 20 || note.length > 2000 || form.get('confirm') !== 'on') {
    redirect(reviewPath + '?result=invalid');
  }
  let result = 'error';
  try { result = await publishBasicAccommodation(id, note.trim()) ? 'saved' : 'stale'; } catch {}
  for (const path of [reviewPath, '/pt/alojamentos', '/en/accommodation', '/pt/alojamentos/registar', '/en/accommodation/register', '/pt/alojamentos/'+id, '/en/accommodation/'+id]) revalidatePath(path);
  redirect(reviewPath + '?result=' + result);
}

export async function reviewAccommodationVerification(form:FormData) {
  if(!await staffAuthorized())redirect('/staff/review/login');
  const id=form.get('id'),note=form.get('note'),decision=form.get('decision'),expected=form.get('expected');
  if(typeof id!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||typeof note!=='string'||note.trim().length<20||note.length>2000||typeof decision!=='string'||!['approve','reject','revoke'].includes(decision)||typeof expected!=='string'||!expected||expected.length>64||(decision==='approve'&&form.get('confirm')!=='on'))redirect(reviewPath+'?result=verification-invalid');
  let result='error';
  try{
    await prepareAccommodations();
    const now=new Date().toISOString();
    const write=decision==='approve'?await executePrivateSql("UPDATE accommodation_submissions SET verified_at=?, verification_note=?, verification_reviewed_at=? WHERE id=? AND status='basic' AND verified_at IS NULL AND verification_requested_at=? AND length(trim(address))>0 AND length(trim(phone))>0",[now,note.trim(),now,id,expected]):decision==='reject'?await executePrivateSql("UPDATE accommodation_submissions SET verification_requested_at=NULL,verification_note=?,verification_reviewed_at=? WHERE id=? AND status='basic' AND verified_at IS NULL AND verification_requested_at=?",[note.trim(),now,id,expected]):await executePrivateSql("UPDATE accommodation_submissions SET verified_at=NULL,verification_requested_at=NULL,verification_note=?,verification_reviewed_at=?,pro_at=NULL,pro_requested_at=NULL,employment_status='hidden' WHERE id=? AND status='basic' AND verified_at=?",[note.trim(),now,id,expected]);
    result=write.affected_row_count===1?'verification-'+decision:'stale';
  }catch{}
  for(const path of [reviewPath,'/pt/alojamentos','/en/accommodation','/pt/alojamentos/registar','/en/accommodation/register','/pt/alojamentos/'+id,'/en/accommodation/'+id,'/pt/alojamentos/'+id+'/gerir','/en/accommodation/'+id+'/manage'])revalidatePath(path);
  redirect(reviewPath+'?result='+result);
}

export async function reviewAccommodationPro(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const id=form.get('id'),note=form.get('note'),decision=form.get('decision'),expected=form.get('expected');
 if(typeof id!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||typeof note!=='string'||note.trim().length<20||note.length>2000||typeof decision!=='string'||!['approve','reject','revoke'].includes(decision)||typeof expected!=='string'||!expected||expected.length>64||(decision==='approve'&&form.get('confirm')!=='on'))redirect(reviewPath+'?result=pro-invalid');
 let result='error';
 try{await prepareAccommodations();const now=new Date().toISOString();
 const write=decision==='approve'?await executePrivateSql("UPDATE accommodation_submissions SET pro_at=?,pro_note=?,pro_reviewed_at=?,employment_status='hidden' WHERE id=? AND status='basic' AND verified_at IS NOT NULL AND pro_at IS NULL AND pro_requested_at=?",[now,note.trim(),now,id,expected]):decision==='reject'?await executePrivateSql("UPDATE accommodation_submissions SET pro_requested_at=NULL,pro_note=?,pro_reviewed_at=? WHERE id=? AND status='basic' AND verified_at IS NOT NULL AND pro_at IS NULL AND pro_requested_at=?",[note.trim(),now,id,expected]):await executePrivateSql("UPDATE accommodation_submissions SET pro_at=NULL,pro_requested_at=NULL,pro_note=?,pro_reviewed_at=?,employment_status='hidden' WHERE id=? AND status='basic' AND pro_at=?",[note.trim(),now,id,expected]);
 result=write.affected_row_count===1?'pro-'+decision:'stale';}catch{}
 for(const path of [reviewPath,'/pt/alojamentos','/en/accommodation','/pt/alojamentos/registar','/en/accommodation/register','/pt/alojamentos/'+id,'/en/accommodation/'+id,'/pt/alojamentos/'+id+'/gerir','/en/accommodation/'+id+'/manage','/pt/conta','/en/account'])revalidatePath(path);
 redirect(reviewPath+'?result='+result);
}

export async function reviewAccommodationOffer(form:FormData){
  if(!await staffAuthorized())redirect('/staff/review/login');
  const id=form.get('id'),note=form.get('note'),decision=form.get('decision');
  if(typeof id!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||typeof note!=='string'||note.trim().length<20||note.length>2000||(decision!=='approve'&&decision!=='reject'&&decision!=='revoke')||(decision==='approve'&&form.get('confirm')!=='on'))redirect(reviewPath+'?result=offer-invalid#offers');
  let result='offer-error';
  try{result=await decideAccommodationOffer(id,decision,note.trim())?'offer-saved':'stale';}catch{}
  revalidatePath(reviewPath);revalidatePath('/findme');revalidatePath('/en/accommodation/[id]','page');revalidatePath('/pt/alojamentos/[id]','page');
  redirect(reviewPath+'?result='+result+'#offers');
}
