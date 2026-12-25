'use server';
import {auth} from '@clerk/nextjs/server';
import {randomUUID} from 'node:crypto';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {accountsConfigured} from '@/lib/account-auth';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
import {executePrivateSql} from '@/lib/turso';
import {prepareTalentCollaboration} from '@/lib/talent-collaboration';
import {talentId,talentPath} from '@/lib/talent-project-fields';
import {collaborationReason,collaborationInboxPath} from '@/lib/talent-collaboration-fields';
function enabled(){return accountsConfigured()&&(process.env.STAFF_REVIEW_PASSWORD?.length??0)>=16;}
function refresh(){for(const lang of ['pt','en'] as const){revalidatePath(talentPath(lang));revalidatePath(collaborationInboxPath(lang));}}
export async function sendTalentCollaboration(form:FormData){
 const lang=form.get('lang')==='pt'?'pt':'en',id=form.get('project_id'),reason=form.get('reason'),message=form.get('message');
 if(!talentId(id))redirect(talentPath(lang));
 const path=talentPath(lang)+'?project='+id;
 if(!enabled()||!collaborationReason(reason)||typeof message!=='string'||message.trim().length<20||message.length>1000||form.get('confirm')!=='on')redirect(path+'&contactResult=invalid#contact');
 let result='unavailable';
 try{
  const {userId}=await auth();if(!userId)result='sign-in';
  else{
   const keys=await verifiedContactKeys(userId);
   if(!JSON.parse(keys).length)result='sign-in';
   else{
    await prepareTalentCollaboration();
    const now=new Date(),iso=now.toISOString(),dayAgo=new Date(now.getTime()-86400000).toISOString();
    const write=await executePrivateSql(`INSERT INTO talent_collaboration_requests(id,project_id,sender_id,recipient_id,sender_name,project_title,recipient_name,reason,message,status,created_at,updated_at)
     SELECT ?,p.id,s.user_id,p.owner_id,s.display_name,p.title,p.author_name,?,?,'pending',?,?
     FROM talent_projects p JOIN professional_profiles s ON s.user_id=?
     WHERE p.id=? AND p.owner_id<>s.user_id AND p.status='published' AND p.collaboration<>'none' AND p.consent_at IS NOT NULL
      AND NOT ${pilotContactBlocked}
      AND (SELECT COUNT(*) FROM talent_collaboration_requests WHERE sender_id=s.user_id AND created_at>=?)<5
     ON CONFLICT(project_id,sender_id) DO NOTHING`,[randomUUID(),reason,message.trim(),iso,iso,userId,id,keys,dayAgo]);
    result=write.affected_row_count===1?'sent':'not-eligible';
   }
  }
 }catch{}
 refresh();redirect(path+'&contactResult='+result+'#contact');
}
export async function decideTalentCollaboration(form:FormData){
 const lang=form.get('lang')==='pt'?'pt':'en',path=collaborationInboxPath(lang),id=form.get('id'),decision=form.get('decision');
 if(!enabled()||!talentId(id)||!['accepted','declined','withdrawn'].includes(String(decision)))redirect(path+'?result=invalid');
 let result='unavailable';
 try{
  const {userId}=await auth();
  if(!userId)result='sign-in';
  else{
   await prepareTalentCollaboration();const now=new Date().toISOString();
   let write;
   if(decision==='accepted'){
    const keys=await verifiedContactKeys(userId);
    if(JSON.parse(keys).length)write=await executePrivateSql(`UPDATE talent_collaboration_requests SET status='accepted',updated_at=? WHERE id=? AND recipient_id=? AND status='pending'
      AND EXISTS(SELECT 1 FROM talent_projects p WHERE p.id=talent_collaboration_requests.project_id AND p.owner_id=? AND p.status='published' AND p.collaboration<>'none')
      AND NOT ${pilotContactBlocked}`,[now,id,userId,userId,keys]);
   }else{
    write=await executePrivateSql("UPDATE talent_collaboration_requests SET status=?,updated_at=? WHERE id=? AND "+(decision==='withdrawn'?'sender_id':'recipient_id')+"=? AND status='pending'",[String(decision),now,id,userId]);
   }
   result=write?.affected_row_count===1?'saved':'not-eligible';
  }
 }catch{}
 refresh();redirect(path+'?result='+result);
}
