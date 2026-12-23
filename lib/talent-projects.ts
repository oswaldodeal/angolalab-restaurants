import 'server-only';
import { executePrivateSql,sqlRows } from '@/lib/turso';
import { prepareProfessionalProfiles } from '@/lib/professional-profile';
import { talentId,talentCollaborationFilter,type TalentCollaborationFilter } from '@/lib/talent-project-fields';

export type TalentRow=Record<string,string|null>;
let ready:Promise<void>|undefined;
export function prepareTalentProjects(){
 ready??=(async()=>{
  await prepareProfessionalProfiles();
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS talent_projects (
   id TEXT PRIMARY KEY NOT NULL, owner_id TEXT NOT NULL REFERENCES professional_profiles(user_id),
   author_name TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('project','research','hobby','skill')),
   stage TEXT NOT NULL CHECK(stage IN ('idea','ongoing','completed')),
   title TEXT NOT NULL, description TEXT NOT NULL,
   collaboration TEXT NOT NULL CHECK(collaboration IN ('none','employment','university','research','general')),
   image_source TEXT NOT NULL CHECK(image_source IN ('none','own','angolalab-ai')),
   image_mime TEXT, image_data TEXT,
   status TEXT NOT NULL CHECK(status IN ('draft','pending','published','declined','withdrawn','removed')),
   created_at TEXT NOT NULL, updated_at TEXT NOT NULL, consent_at TEXT, review_note TEXT,
   CHECK((image_source='none' AND image_data IS NULL AND image_mime IS NULL) OR
     (image_source<>'none' AND image_data IS NOT NULL AND image_mime IN ('image/jpeg','image/png','image/webp')))
  )`);
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS talent_project_folders (
   project_id TEXT PRIMARY KEY NOT NULL REFERENCES talent_projects(id) ON DELETE CASCADE,
   activated_at TEXT NOT NULL
  )`);
  await executePrivateSql('CREATE INDEX IF NOT EXISTS talent_projects_public ON talent_projects(status,updated_at DESC)');
  await executePrivateSql('CREATE INDEX IF NOT EXISTS talent_projects_owner ON talent_projects(owner_id,updated_at DESC)');
 })().catch(error=>{ready=undefined;throw error});
 return ready;
}
const fields='id,author_name,kind,stage,title,description,collaboration,image_source,status,created_at,updated_at,CASE WHEN EXISTS (SELECT 1 FROM talent_project_folders f WHERE f.project_id=talent_projects.id) THEN \'1\' ELSE \'0\' END AS folder_active';
export async function publicTalentProjects(id?:string,page=1,collaboration?:TalentCollaborationFilter){
 await prepareTalentProjects();
 if(id&&!talentId(id))return [];
 const filter=!id&&talentCollaborationFilter(collaboration)?collaboration:undefined;
 const sql='SELECT '+fields+" FROM talent_projects WHERE status='published'"+(id?' AND id=?':filter==='open'?" AND collaboration<>'none'":filter?' AND collaboration=?':'')+' ORDER BY updated_at DESC,id LIMIT 25 OFFSET ?';
 return sqlRows(await executePrivateSql(sql,[...(id?[id]:filter&&filter!=='open'?[filter]:[]),String((page-1)*24)]));
}
export async function ownerTalentProjects(userId:string){
 await prepareTalentProjects();
 return sqlRows(await executePrivateSql('SELECT '+fields+' FROM talent_projects WHERE owner_id=? ORDER BY updated_at DESC,id LIMIT 100',[userId]));
}
export async function staffTalentProjects(page=1){
 await prepareTalentProjects();
 return sqlRows(await executePrivateSql("SELECT "+fields+",consent_at,review_note FROM talent_projects WHERE status IN ('pending','published','declined','removed') ORDER BY CASE WHEN status='pending' THEN 0 ELSE 1 END,updated_at DESC,id LIMIT 25 OFFSET ?",[String((page-1)*24)]));
}
