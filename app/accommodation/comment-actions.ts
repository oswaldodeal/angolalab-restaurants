'use server';
import { randomUUID } from 'node:crypto';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { accountsConfigured } from '@/lib/account-auth';
import { prepareAccommodationComments } from '@/lib/accommodation-comments';
import { executePrivateSql } from '@/lib/turso';
import { verifiedContactKeys, pilotContactBlocked } from '@/lib/pilot-access-blocks';

const validId=(id:string)=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
function refresh(id:string) {
  revalidatePath('/pt/alojamentos/'+id); revalidatePath('/en/accommodation/'+id);
  revalidatePath('/staff/review/accommodation/comments');
}
export async function submitAccommodationComment(_previous:string|null,form:FormData):Promise<string> {
  if(!accountsConfigured()) return 'unavailable';
  const id=String(form.get('accommodationId')??''),body=String(form.get('body')??'').trim();
  if(!validId(id)||body.length<20||body.length>1000||form.get('consent')!=='on')return 'invalid';
  try {
    const {userId}=await auth(); if(!userId)return 'signed-out';
    const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'unauthorised';
    await prepareAccommodationComments();
    const now=new Date(), cutoff=new Date(now.getTime()-86400000).toISOString();
    const write=await executePrivateSql(`INSERT INTO accommodation_comments (id,accommodation_id,user_id,public_name,body,status,created_at)
      SELECT ?,a.id,u.user_id,u.public_name,?,'pending',? FROM accommodation_submissions a
      JOIN restaurant_commenters u ON u.user_id=? AND u.active=1
      WHERE a.id=? AND a.status='basic' AND a.owner_id<>u.user_id
      AND NOT EXISTS(SELECT 1 FROM accommodation_comments c WHERE c.accommodation_id=a.id AND c.user_id=u.user_id AND c.created_at>?)
      AND (SELECT count(*) FROM accommodation_comments c WHERE c.user_id=u.user_id AND c.created_at>?)<5
      AND NOT (${pilotContactBlocked})`,[randomUUID(),body,now.toISOString(),userId,id,cutoff,cutoff,keys]);
    if(write.affected_row_count!==1)return 'not-eligible';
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
    await executePrivateSql("UPDATE accommodation_comments SET status='removed',review_note='Removed by author',reviewed_at=CURRENT_TIMESTAMP WHERE id=? AND accommodation_id=? AND user_id=? AND status IN ('pending','approved')",[id,property,userId]);
    refresh(property);
  }catch{}
}
