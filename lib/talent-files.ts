import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {prepareTalentMessages} from '@/lib/talent-messages';
import {pilotContactBlocked} from '@/lib/pilot-access-blocks';
export const TALENT_FILE_MAX=128*1024;
let ready:Promise<void>|undefined;
export function prepareTalentFiles(){
 ready??=(async()=>{
  await prepareTalentMessages();
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS talent_collaboration_files (
   id TEXT PRIMARY KEY NOT NULL, request_id TEXT NOT NULL REFERENCES talent_collaboration_requests(id),
   uploader_id TEXT NOT NULL, filename TEXT NOT NULL, bytes INTEGER NOT NULL CHECK(bytes BETWEEN 1 AND 131072),
   payload TEXT, created_at TEXT NOT NULL, revoked_at TEXT,
   CHECK((revoked_at IS NULL AND payload IS NOT NULL) OR (revoked_at IS NOT NULL AND payload IS NULL))
  )`);
  await executePrivateSql('CREATE INDEX IF NOT EXISTS talent_files_thread ON talent_collaboration_files(request_id,created_at DESC)');
  await executePrivateSql('CREATE INDEX IF NOT EXISTS talent_files_uploader ON talent_collaboration_files(uploader_id,created_at DESC)');
 })().catch(e=>{ready=undefined;throw e});
 return ready;
}
export async function readTalentFiles(userId:string,requestId:string){
 await prepareTalentFiles();
 return sqlRows(await executePrivateSql(`SELECT f.id,f.filename,f.bytes,f.created_at,CASE WHEN f.uploader_id=? THEN '1' ELSE '0' END AS mine
 FROM talent_collaboration_files f JOIN talent_collaboration_requests r ON r.id=f.request_id
 LEFT JOIN talent_projects p ON p.id=r.project_id
 WHERE f.request_id=? AND r.status='accepted' AND (r.sender_id=? OR r.recipient_id=?)
 AND (f.uploader_id=r.sender_id OR f.uploader_id=r.recipient_id) AND f.revoked_at IS NULL
 AND (f.uploader_id=? OR (p.status='published' AND p.collaboration<>'none' AND p.consent_at IS NOT NULL
 AND NOT EXISTS(SELECT 1 FROM talent_conversation_closures c WHERE c.request_id=r.id)))
 ORDER BY f.created_at DESC,f.id`,[userId,requestId,userId,userId,userId]));
}
export async function downloadTalentFile(userId:string,id:string,keys:string){
 await prepareTalentFiles();
 return sqlRows(await executePrivateSql(`SELECT f.filename,f.bytes,f.payload FROM talent_collaboration_files f
 JOIN talent_collaboration_requests r ON r.id=f.request_id LEFT JOIN talent_projects p ON p.id=r.project_id
 WHERE f.id=? AND r.status='accepted' AND (r.sender_id=? OR r.recipient_id=?)
 AND (f.uploader_id=r.sender_id OR f.uploader_id=r.recipient_id) AND f.revoked_at IS NULL AND f.payload IS NOT NULL
 AND (f.uploader_id=? OR (p.status='published' AND p.collaboration<>'none' AND p.consent_at IS NOT NULL
 AND NOT EXISTS(SELECT 1 FROM talent_conversation_closures c WHERE c.request_id=r.id)))
 AND NOT ${pilotContactBlocked}`,[id,userId,userId,userId,keys]))[0]??null;
}
