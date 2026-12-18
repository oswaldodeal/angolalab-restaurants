'use server';
import { randomUUID } from 'node:crypto';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { accountsConfigured } from '@/lib/account-auth';
import { prepareAccommodationComments, accommodationCommentIdentities } from '@/lib/accommodation-comments';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import { verifiedContactKeys, pilotContactBlocked } from '@/lib/pilot-access-blocks';

const validId=(id:string)=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
const identityKey=(form:FormData)=>form.get('identity')??'personal';
const validIdentity=(key:unknown):key is string=>typeof key==='string' && (key==='personal'||/^(restaurant|travel):[^\s:]{1,128}$/.test(key));
function refresh(id:string) {
  revalidatePath('/pt/alojamentos/'+id); revalidatePath('/en/accommodation/'+id);
  revalidatePath('/staff/review/accommodation/comments');
}
export async function submitAccommodationComment(_previous:string|null,form:FormData):Promise<string> {
  if(!accountsConfigured()) return 'unavailable';
  const id=String(form.get('accommodationId')??''),body=String(form.get('body')??'').trim();
  const identity=identityKey(form);
  if(!validIdentity(identity)||!validId(id)||body.length<20||body.length>1000||form.get('consent')!=='on')return 'invalid';
  try {
    const {userId}=await auth(); if(!userId)return 'signed-out';
    const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'unauthorised';
    await prepareAccommodationComments();
    const now=new Date(), cutoff=new Date(now.getTime()-86400000).toISOString();
    const write=await executePrivateSql(`${accommodationCommentIdentities} INSERT INTO accommodation_comments (id,accommodation_id,user_id,public_name,body,status,created_at,version,author_identity)
      SELECT ?,a.id,u.user_id,u.name,?,'pending',?,?,u.identity_key FROM accommodation_submissions a
      JOIN comment_identities u ON u.user_id=? AND u.identity_key=?
      WHERE a.id=? AND a.status='basic' AND a.owner_id<>u.user_id
      AND NOT EXISTS(SELECT 1 FROM accommodation_comments c WHERE c.accommodation_id=a.id AND c.user_id=u.user_id AND c.created_at>?)
      AND (SELECT count(*) FROM accommodation_comments c WHERE c.user_id=u.user_id AND c.created_at>?)<5
      AND NOT (${pilotContactBlocked})`,[randomUUID(),body,now.toISOString(),randomUUID(),userId,identity,id,cutoff,cutoff,keys]);
    if(write.affected_row_count!==1){
      const reason=sqlRows(await executePrivateSql(`${accommodationCommentIdentities} SELECT CASE
        WHEN (${pilotContactBlocked}) THEN 'unauthorised'
        WHEN NOT EXISTS(SELECT 1 FROM restaurant_commenters WHERE user_id=? AND active=1) THEN 'unauthorised'
        WHEN NOT EXISTS(SELECT 1 FROM comment_identities WHERE user_id=? AND identity_key=?) THEN 'identity-unavailable'
        WHEN NOT EXISTS(SELECT 1 FROM accommodation_submissions WHERE id=? AND status='basic' AND owner_id<>?) THEN 'not-eligible'
        WHEN EXISTS(SELECT 1 FROM accommodation_comments WHERE accommodation_id=? AND user_id=? AND created_at>?) THEN 'property-limit'
        WHEN (SELECT COUNT(*) FROM accommodation_comments WHERE user_id=? AND created_at>?)>=5 THEN 'daily-limit'
        ELSE 'not-eligible' END AS reason`,[keys,userId,userId,identity,id,userId,id,userId,cutoff,userId,cutoff]))[0];
      return reason?.reason??'not-eligible';
    }
    refresh(id);return 'saved';
  }catch{return 'unavailable';}
}
export async function removeAccommodationComment(form:FormData):Promise<void> {
  if(!accountsConfigured())return;
  const id=String(form.get('id')??''),property=String(form.get('accommodationId')??'');
  if(!validId(id)||!validId(property))return;
  try {
    const {userId}=await auth();if(!userId)return;
    await prepareAccommodationComments();
    await executePrivateSql("UPDATE accommodation_comments SET status='removed',review_note='Removed by author',reviewed_at=CURRENT_TIMESTAMP,version=? WHERE id=? AND accommodation_id=? AND user_id=? AND status IN ('pending','approved')",[randomUUID(),id,property,userId]);
    refresh(property);
  }catch{}
}

export async function editAccommodationComment(_previous:string|null,form:FormData):Promise<string> {
  if(!accountsConfigured())return 'unavailable';
  const property=String(form.get('accommodationId')??''),id=String(form.get('commentId')??''),body=String(form.get('body')??'').trim();
  const expected=String(form.get('expected')??''),version=form.get('version'),identity=identityKey(form);
  if(!validIdentity(identity)||!validId(id)||!validId(property)||!['pending','approved','removed'].includes(expected)||
    typeof version!=='string'||(version!==''&&!validId(version))||body.length<20||body.length>1000||form.get('consent')!=='on')return 'invalid';
  try{
    const {userId}=await auth();if(!userId)return 'signed-out';
    const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'unauthorised';
    await prepareAccommodationComments();
    const write=await executePrivateSql(`${accommodationCommentIdentities} UPDATE accommodation_comments AS c SET body=?,status='pending',edited_at=?,version=?,review_note=NULL,reviewed_at=NULL,
      public_name=(SELECT name FROM comment_identities i WHERE i.user_id=c.user_id AND i.identity_key=?),author_identity=?
      WHERE c.id=? AND c.accommodation_id=? AND c.user_id=? AND c.status=? AND c.status IN ('pending','approved','removed') AND c.version=?
      AND (c.status='removed' OR c.body<>? OR c.author_identity<>?)
      AND EXISTS(SELECT 1 FROM comment_identities i WHERE i.user_id=c.user_id AND i.identity_key=?)
      AND EXISTS(SELECT 1 FROM accommodation_submissions a WHERE a.id=c.accommodation_id AND a.status='basic' AND a.owner_id<>c.user_id)
      AND (c.status<>'removed' OR (c.review_note='Removed by author' AND NOT EXISTS(
        SELECT 1 FROM accommodation_comments newer WHERE newer.accommodation_id=c.accommodation_id AND newer.user_id=c.user_id
          AND (newer.created_at>c.created_at OR (newer.created_at=c.created_at AND newer.id>c.id)))))
      AND NOT (${pilotContactBlocked})`,[body,new Date().toISOString(),randomUUID(),identity,identity,id,property,userId,expected,version,body,identity,identity,keys]);
    if(write.affected_row_count!==1)return 'edit-stale';
    refresh(property);return 'saved';
  }catch{return 'unavailable';}
}
