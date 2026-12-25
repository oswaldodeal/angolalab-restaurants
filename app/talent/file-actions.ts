'use server';
import {auth} from '@clerk/nextjs/server';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {accountsConfigured} from '@/lib/account-auth';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
import {executePrivateSql} from '@/lib/turso';
import {prepareTalentFiles,TALENT_FILE_MAX} from '@/lib/talent-files';
import {talentMessagesPath} from '@/lib/talent-message-fields';
import {talentId} from '@/lib/talent-project-fields';
function enabled(){return accountsConfigured()&&(process.env.STAFF_REVIEW_PASSWORD?.length??0)>=16;}
function refresh(){revalidatePath(talentMessagesPath('pt'));revalidatePath(talentMessagesPath('en'));}
export async function shareTalentFile(form:FormData){
 const lang=form.get('lang')==='pt'?'pt':'en',path=talentMessagesPath(lang),id=form.get('request_id'),fileId=form.get('file_id'),file=form.get('file');
 if(!talentId(id))redirect(path);
 const dest=path+'?conversation='+id;
 if(!enabled()||!talentId(fileId)||!(file instanceof File)||file.size<1||file.size>TALENT_FILE_MAX||form.get('confirm')!=='on')redirect(dest+'&result=file-invalid#project-files');
 // Only small plain UTF-8 documents. Never trust the browser-provided content type.
 const original=file.name.normalize('NFC');
 if(!/^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,95}\.(txt|md)$/iu.test(original)||original.includes('..'))redirect(dest+'&result=file-invalid#project-files');
 let result='file-unavailable';
 try{
  const {userId}=await auth();
  if(userId){
   const keys=await verifiedContactKeys(userId);
   if(JSON.parse(keys).length){
    const buffer=Buffer.from(await file.arrayBuffer());
    let valid=false;
    try{const decoded=new TextDecoder('utf-8',{fatal:true}).decode(buffer);valid=decoded.trim().length>0&&!/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F\u202A-\u202E\u2066-\u2069]/u.test(decoded);}catch{}
    if(!valid||buffer.length!==file.size)result='file-invalid';
    else{
     await prepareTalentFiles();const now=new Date(),iso=now.toISOString(),dayAgo=new Date(now.getTime()-86400000).toISOString();
     const write=await executePrivateSql(`INSERT INTO talent_collaboration_files(id,request_id,uploader_id,filename,bytes,payload,created_at)
      SELECT ?,r.id,?,?,?,?,? FROM talent_collaboration_requests r JOIN talent_projects p ON p.id=r.project_id
      WHERE r.id=? AND r.status='accepted' AND (r.sender_id=? OR r.recipient_id=?)
      AND p.status='published' AND p.collaboration<>'none' AND p.consent_at IS NOT NULL
      AND NOT EXISTS(SELECT 1 FROM talent_conversation_closures c WHERE c.request_id=r.id)
      AND NOT ${pilotContactBlocked}
      AND (SELECT COUNT(*) FROM talent_collaboration_files WHERE uploader_id=? AND created_at>=?)<5
      AND (SELECT COUNT(*) FROM talent_collaboration_files WHERE uploader_id=? AND revoked_at IS NULL)<50
      AND (SELECT COUNT(*) FROM talent_collaboration_files WHERE request_id=r.id AND revoked_at IS NULL)<20
      ON CONFLICT(id) DO NOTHING`,[fileId,userId,original,String(buffer.length),buffer.toString('base64'),iso,id,userId,userId,keys,userId,dayAgo,userId]);
     result=write.affected_row_count===1?'file-shared':'file-limit';
    }
   }
  }
 }catch{}
 refresh();redirect(dest+'&result='+result+'#project-files');
}
export async function revokeTalentFile(form:FormData){
 const lang=form.get('lang')==='pt'?'pt':'en',path=talentMessagesPath(lang),id=form.get('request_id'),fileId=form.get('file_id');
 if(!talentId(id))redirect(path);
 const dest=path+'?conversation='+id;
 if(!enabled()||!talentId(fileId)||form.get('confirm')!=='on')redirect(dest+'&result=file-invalid#project-files');
 let result='file-unavailable';
 try{
  const {userId}=await auth();
  if(userId){
   await prepareTalentFiles();
   const write=await executePrivateSql(`UPDATE talent_collaboration_files SET revoked_at=?,payload=NULL
    WHERE id=? AND request_id=? AND uploader_id=? AND revoked_at IS NULL AND EXISTS(
     SELECT 1 FROM talent_collaboration_requests r WHERE r.id=talent_collaboration_files.request_id
     AND r.status='accepted' AND (r.sender_id=? OR r.recipient_id=?))`,[new Date().toISOString(),fileId,id,userId,userId,userId]);
   result=write.affected_row_count===1?'file-revoked':'file-unavailable';
  }
 }catch{}
 refresh();redirect(dest+'&result='+result+'#project-files');
}
