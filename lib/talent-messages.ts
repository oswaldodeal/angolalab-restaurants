import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {prepareTalentCollaboration} from '@/lib/talent-collaboration';
let ready:Promise<void>|undefined;
export function prepareTalentMessages(){
 ready??=(async()=>{
  await prepareTalentCollaboration();
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS talent_collaboration_messages (
   id TEXT PRIMARY KEY NOT NULL, request_id TEXT NOT NULL REFERENCES talent_collaboration_requests(id),
   sender_id TEXT NOT NULL, body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 2000),
   created_at TEXT NOT NULL
  )`);
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS talent_conversation_closures (
   request_id TEXT PRIMARY KEY NOT NULL REFERENCES talent_collaboration_requests(id),
   closed_by TEXT NOT NULL, closed_at TEXT NOT NULL
  )`);
  await executePrivateSql('CREATE INDEX IF NOT EXISTS talent_messages_thread ON talent_collaboration_messages(request_id,created_at DESC,id DESC)');
  await executePrivateSql('CREATE INDEX IF NOT EXISTS talent_messages_sender ON talent_collaboration_messages(sender_id,created_at DESC)');
 })().catch(e=>{ready=undefined;throw e});
 return ready;
}
const conversationFields=`r.id,r.project_title,r.project_id,r.message,r.created_at,
 CASE WHEN r.sender_id=? THEN r.recipient_name ELSE r.sender_name END AS counterpart,
 CASE WHEN p.status='published' AND p.collaboration<>'none' AND p.consent_at IS NOT NULL AND c.request_id IS NULL THEN '1' ELSE '0' END AS open,
 CASE WHEN r.sender_id=? THEN '1' ELSE '0' END AS request_mine`;
const joins=` FROM talent_collaboration_requests r LEFT JOIN talent_projects p ON p.id=r.project_id LEFT JOIN talent_conversation_closures c ON c.request_id=r.id`;
export async function listTalentConversations(userId:string,page:number){
 await prepareTalentMessages();
 return sqlRows(await executePrivateSql('SELECT '+conversationFields+joins+`
 WHERE r.status='accepted' AND (r.sender_id=? OR r.recipient_id=?)
 ORDER BY COALESCE((SELECT MAX(m.created_at) FROM talent_collaboration_messages m WHERE m.request_id=r.id),r.updated_at) DESC,r.id LIMIT 51 OFFSET ?`,[userId,userId,userId,userId,String((page-1)*50)]));
}
export async function readTalentConversation(userId:string,id:string,page:number){
 await prepareTalentMessages();
 const [thread]=sqlRows(await executePrivateSql('SELECT '+conversationFields+joins+`
 WHERE r.id=? AND r.status='accepted' AND (r.sender_id=? OR r.recipient_id=?)`,[userId,userId,id,userId,userId]));
 if(!thread)return null;
 const messages=sqlRows(await executePrivateSql(`SELECT m.id,m.body,m.created_at,CASE WHEN m.sender_id=? THEN '1' ELSE '0' END AS mine
 FROM talent_collaboration_messages m JOIN talent_collaboration_requests r ON r.id=m.request_id
 WHERE m.request_id=? AND r.status='accepted' AND (r.sender_id=? OR r.recipient_id=?)
 AND (m.sender_id=r.sender_id OR m.sender_id=r.recipient_id)
 ORDER BY m.created_at DESC,m.id DESC LIMIT 51 OFFSET ?`,[userId,id,userId,userId,String((page-1)*50)]));
 return {thread,messages};
}
