'use server';
import {auth} from '@clerk/nextjs/server';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {accountsConfigured} from '@/lib/account-auth';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
import {executePrivateSql} from '@/lib/turso';
import {prepareTalentMessages} from '@/lib/talent-messages';
import {talentMessagesPath} from '@/lib/talent-message-fields';
import {talentId} from '@/lib/talent-project-fields';
function enabled(){return accountsConfigured()&&(process.env.STAFF_REVIEW_PASSWORD?.length??0)>=16;}
function refresh(){revalidatePath(talentMessagesPath('pt'));revalidatePath(talentMessagesPath('en'));}
export async function sendTalentMessage(form:FormData){
 const lang=form.get('lang')==='pt'?'pt':'en',path=talentMessagesPath(lang),id=form.get('request_id'),messageId=form.get('message_id'),body=form.get('body');
 if(!talentId(id))redirect(path);
 const dest=path+'?conversation='+id;
 if(!enabled()||!talentId(messageId)||typeof body!=='string'||!body.trim()||body.length>2000)redirect(dest+'&result=invalid');
 let result='unavailable';
 try{
  const {userId}=await auth();
  if(!userId)result='sign-in';
  else{
   const keys=await verifiedContactKeys(userId);
   if(!JSON.parse(keys).length)result='sign-in';
   else{
    await prepareTalentMessages();
    const now=new Date(),iso=now.toISOString(),dayAgo=new Date(now.getTime()-86400000).toISOString();
    const write=await executePrivateSql(`INSERT INTO talent_collaboration_messages(id,request_id,sender_id,body,created_at)
     SELECT ?,r.id,?,?,? FROM talent_collaboration_requests r JOIN talent_projects p ON p.id=r.project_id
     WHERE r.id=? AND r.status='accepted' AND (r.sender_id=? OR r.recipient_id=?)
     AND p.status='published' AND p.collaboration<>'none' AND p.consent_at IS NOT NULL
     AND NOT EXISTS(SELECT 1 FROM talent_conversation_closures c WHERE c.request_id=r.id)
     AND NOT ${pilotContactBlocked}
     AND (SELECT COUNT(*) FROM talent_collaboration_messages WHERE sender_id=? AND created_at>=?)<30
     ON CONFLICT(id) DO NOTHING`,[messageId,userId,body.trim(),iso,id,userId,userId,keys,userId,dayAgo]);
    result=write.affected_row_count===1?'sent':'not-eligible';
   }
  }
 }catch{}
 refresh();redirect(dest+'&result='+result+'#latest');
}
export async function closeTalentConversation(form:FormData){
 const lang=form.get('lang')==='pt'?'pt':'en',path=talentMessagesPath(lang),id=form.get('request_id');
 if(!talentId(id))redirect(path);
 const dest=path+'?conversation='+id;
 if(!enabled()||form.get('confirm')!=='on')redirect(dest+'&result=invalid');
 let result='unavailable';
 try{
  const {userId}=await auth();
  if(!userId)result='sign-in';
  else{
   await prepareTalentMessages();
   const write=await executePrivateSql(`INSERT INTO talent_conversation_closures(request_id,closed_by,closed_at)
    SELECT id,?,? FROM talent_collaboration_requests WHERE id=? AND status='accepted' AND (sender_id=? OR recipient_id=?)
    ON CONFLICT(request_id) DO NOTHING`,[userId,new Date().toISOString(),id,userId,userId]);
   result=write.affected_row_count===1?'closed':'not-eligible';
  }
 }catch{}
 refresh();redirect(dest+'&result='+result);
}
