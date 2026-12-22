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
  revalidatePath('/pt/industria/[sector]','page');
  revalidatePath('/en/industry-connection/[sector]','page');
  revalidatePath('/pt/industria/[sector]','page');
  revalidatePath('/en/industry-connection/[sector]','page');
  revalidatePath('/pt/industria/[sector]/[id]','page');
  revalidatePath('/en/industry-connection/[sector]/[id]','page');
  redirect(path+'?result='+result);
}
