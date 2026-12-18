'use server';
import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { staffAuthorized } from '@/lib/staff-auth';
import { prepareAccommodationComments, accommodationCommentIdentities } from '@/lib/accommodation-comments';
import { executePrivateSql, sqlRows } from '@/lib/turso';
const path='/staff/review/accommodation/comments';
export async function moderateAccommodationComment(form:FormData) {
  if(!await staffAuthorized()) redirect('/staff/review/login');
  const id=String(form.get('id')??''),decision=String(form.get('decision')??''),note=String(form.get('note')??'').trim(),expected=String(form.get('expected')??'');
  const version=form.get('version');
  if(typeof version!=='string'||(version!==''&&!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(version))||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||!['approved','rejected'].includes(decision)||!['pending','approved'].includes(expected)||note.length<20||note.length>2000)redirect(path+'?result=invalid');
  let result='error',property:string|null=null;
  try{
    await prepareAccommodationComments();
    property=sqlRows(await executePrivateSql("SELECT accommodation_id FROM accommodation_comments WHERE id=?",[id]))[0]?.accommodation_id??null;
    const write=await executePrivateSql(`${accommodationCommentIdentities} UPDATE accommodation_comments SET status=?,review_note=?,reviewed_at=CURRENT_TIMESTAMP,version=?
      WHERE id=? AND status=? AND version=? AND (?='rejected' OR (status='pending' AND EXISTS(SELECT 1 FROM comment_identities i WHERE i.user_id=accommodation_comments.user_id AND i.identity_key=accommodation_comments.author_identity)
      AND EXISTS(SELECT 1 FROM accommodation_submissions a WHERE a.id=accommodation_comments.accommodation_id AND a.status='basic' AND a.owner_id<>accommodation_comments.user_id)))`,[decision,note,randomUUID(),id,expected,version,decision]);
    result=write.affected_row_count===1?'saved':'stale';
  }catch{}
  if(property){revalidatePath('/pt/alojamentos/'+property);revalidatePath('/en/accommodation/'+property);}
  revalidatePath(path);redirect(path+'?result='+result);
}
