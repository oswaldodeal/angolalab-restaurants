import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {prepareTalentProjects} from '@/lib/talent-projects';
let ready:Promise<void>|undefined;
export function prepareTalentCollaboration(){
 ready??=(async()=>{
  await prepareTalentProjects();
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS talent_collaboration_requests (
   id TEXT PRIMARY KEY NOT NULL, project_id TEXT NOT NULL REFERENCES talent_projects(id),
   sender_id TEXT NOT NULL, recipient_id TEXT NOT NULL, sender_name TEXT NOT NULL,
   project_title TEXT NOT NULL, recipient_name TEXT NOT NULL,
   reason TEXT NOT NULL CHECK(reason IN ('employment','university','research','business','general')),
   message TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('pending','accepted','declined','withdrawn')),
   created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
   CHECK(sender_id<>recipient_id), UNIQUE(project_id,sender_id)
  )`);
  await executePrivateSql('CREATE INDEX IF NOT EXISTS talent_collaboration_inbox ON talent_collaboration_requests(recipient_id,created_at DESC)');
  await executePrivateSql('CREATE INDEX IF NOT EXISTS talent_collaboration_outbox ON talent_collaboration_requests(sender_id,created_at DESC)');
 })().catch(e=>{ready=undefined;throw e});
 return ready;
}
export async function readTalentCollaborations(userId:string){
 await prepareTalentCollaboration();
 // Return only the viewer's own requests, never contact details or account IDs.
 return sqlRows(await executePrivateSql(`SELECT r.id,r.project_id,r.project_title,r.sender_name,r.recipient_name,r.reason,r.message,r.status,r.created_at,
  CASE WHEN r.recipient_id=? THEN 'incoming' ELSE 'outgoing' END AS direction,
  CASE WHEN p.status='published' AND p.collaboration<>'none' THEN '1' ELSE '0' END AS project_open
  FROM talent_collaboration_requests r LEFT JOIN talent_projects p ON p.id=r.project_id
  WHERE r.recipient_id=? OR r.sender_id=? ORDER BY r.created_at DESC,r.id LIMIT 200`,[userId,userId,userId]));
}
export async function talentContactState(projectId:string,userId:string){
 await prepareTalentCollaboration();
 const rows=sqlRows(await executePrivateSql(`SELECT CASE WHEN p.owner_id=? THEN 'own'
  WHEN EXISTS(SELECT 1 FROM talent_collaboration_requests r WHERE r.project_id=p.id AND r.sender_id=?) THEN 'sent'
  WHEN EXISTS(SELECT 1 FROM professional_profiles s WHERE s.user_id=?) THEN 'eligible' ELSE 'profile' END AS state
  FROM talent_projects p WHERE p.id=? AND p.status='published' AND p.collaboration<>'none' AND p.consent_at IS NOT NULL`,[userId,userId,userId,projectId]));
 return rows[0]?.state??'closed';
}
