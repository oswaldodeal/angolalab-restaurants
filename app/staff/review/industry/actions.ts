'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { staffAuthorized } from '@/lib/staff-auth';
import { prepareIndustryProducers, producerId } from '@/lib/industry-producers';
import { executePrivateSql } from '@/lib/turso';

const path = '/staff/review/industry';
export async function reviewProducer(form: FormData) {
  if (!await staffAuthorized()) redirect('/staff/review/login');
  const id=form.get('id'), decision=form.get('decision'), note=form.get('note'), expected=form.get('expected');
  if (!producerId(id) || typeof note !== 'string' || note.trim().length < 20 || note.length > 2000 ||
      typeof expected !== 'string' || expected.length > 64 || typeof decision !== 'string' ||
      !['publish','reject','reopen','suspend','verify','decline','revoke'].includes(decision) ||
      (['publish','verify'].includes(decision) && form.get('confirm') !== 'on')) redirect(path+'?result=invalid');
  let result = 'unavailable';
  try {
    await prepareIndustryProducers();
    const now = new Date().toISOString();
    const query = decision==='publish' ? "UPDATE industry_producers SET status='basic',review_note=?,reviewed_at=? WHERE id=? AND status='pending' AND COALESCE(reviewed_at,created_at)=?" :
      decision==='reject' ? "UPDATE industry_producers SET status='rejected',review_note=?,reviewed_at=? WHERE id=? AND status='pending' AND COALESCE(reviewed_at,created_at)=?" :
      decision==='reopen' ? "UPDATE industry_producers SET status='pending',review_note=?,reviewed_at=? WHERE id=? AND status='rejected' AND reviewed_at=?" :
      decision==='suspend' ? "UPDATE industry_producers SET status='rejected',verified_at=NULL,verification_requested_at=NULL,review_note=?,reviewed_at=? WHERE id=? AND status='basic' AND COALESCE(reviewed_at,created_at)=?" :
      decision==='verify' ? "UPDATE industry_producers SET verified_at=?,verification_note=?,verification_reviewed_at=? WHERE id=? AND status='basic' AND verified_at IS NULL AND verification_requested_at=?" :
      decision==='decline' ? "UPDATE industry_producers SET verification_requested_at=NULL,verification_note=?,verification_reviewed_at=? WHERE id=? AND status='basic' AND verified_at IS NULL AND verification_requested_at=?" :
      "UPDATE industry_producers SET verified_at=NULL,verification_requested_at=NULL,verification_note=?,verification_reviewed_at=? WHERE id=? AND status='basic' AND verified_at=?";
    const write = await executePrivateSql(query, decision==='verify' ? [now,note.trim(),now,id,expected] : [note.trim(),now,id,expected]);
    result = write.affected_row_count === 1 ? 'saved' : 'stale';
  } catch {}
  for (const p of [path,'/pt/industria/registar','/en/industry-connection/register']) revalidatePath(p);
  revalidatePath('/findme');
  revalidatePath('/pt/industria/[sector]','page');
  revalidatePath('/en/industry-connection/[sector]','page');
  revalidatePath('/pt/industria/[sector]/[id]','page');
  revalidatePath('/en/industry-connection/[sector]/[id]','page');
  redirect(path+'?result='+result);
}

/** Name-only correction of the same producer, after staff checks the evidence and public consent. */
export async function correctProducerName(form: FormData) {
  if (!await staffAuthorized()) redirect('/staff/review/login');
  const id=form.get('id'), name=form.get('name'), previous=form.get('previous'), expected=form.get('expected'), verified=form.get('verified'), note=form.get('note');
  if (!producerId(id) || typeof name!=='string' || !name.trim() || name.length>250 ||
      typeof previous!=='string' || !previous.trim() || previous.length>250 || name.trim()===previous ||
      typeof expected!=='string' || !expected || expected.length>64 ||
      typeof verified!=='string' || verified.length>64 ||
      typeof note!=='string' || note.trim().length<20 || note.length>2000 || form.get('confirm')!=='on') redirect(path+'?result=invalid');
  let result='unavailable';
  try {
    await prepareIndustryProducers();
    const now=new Date().toISOString();
    const audit='Public name correction ('+now+'): '+previous+' → '+name.trim()+' | '+note.trim();
    const write=await executePrivateSql(`UPDATE industry_producers
      SET name=?,reviewed_at=?,review_note=CASE WHEN review_note IS NULL OR review_note='' THEN ? ELSE review_note||char(10)||? END
      WHERE id=? AND status='basic' AND name COLLATE BINARY=? AND COALESCE(reviewed_at,created_at)=?
      AND COALESCE(verified_at,'')=?`,[name.trim(),now,audit,audit,id,previous,expected,verified]);
    result=write.affected_row_count===1?'name-corrected':'stale';
  } catch {}
  for (const p of [path,'/pt/industria/registar','/en/industry-connection/register','/findme']) revalidatePath(p);
  revalidatePath('/pt/industria/[sector]','page');
  revalidatePath('/en/industry-connection/[sector]','page');
  revalidatePath('/pt/industria/[sector]/[id]','page');
  revalidatePath('/en/industry-connection/[sector]/[id]','page');
  redirect(path+'?result='+result);
}
