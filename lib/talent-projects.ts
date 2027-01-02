import 'server-only';
import {withTalentOrganisations,talentOrganisationDiscoveryGuards} from '@/lib/talent-organisations';
import { executePrivateSql,sqlRows } from '@/lib/turso';
import { prepareProfessionalProfiles } from '@/lib/professional-profile';
import { talentId,talentCollaborationFilter,type TalentCollaborationFilter } from '@/lib/talent-project-fields';

import { prepareVisitorSettings,visiblePhoto } from '@/lib/fpp-visitor-storage';
import { prepareFppCommunity,prepareDirectoryLinks } from '@/lib/fpp-community';
import { parseCollaborationPost,rankCollaborationProjects,collaborationPostWhere } from '@/lib/collaboration-matching';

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
  // Legacy projects keep their original language unknown until staff review.
  async function hasLanguage(){return sqlRows(await executePrivateSql('PRAGMA table_info(talent_projects)')).some(c=>c.name==='source_language');}
  if(!await hasLanguage()){
   try{await executePrivateSql("ALTER TABLE talent_projects ADD COLUMN source_language TEXT CHECK(source_language IN ('pt','en'))");}
   catch(error){if(!await hasLanguage())throw error;}
  }
  // A separate, voluntary work status; existing authors are not opted in automatically.
  async function hasAvailability(){return sqlRows(await executePrivateSql('PRAGMA table_info(talent_projects)')).some(c=>c.name==='available_for_work');}
  if(!await hasAvailability()){
   try{await executePrivateSql("ALTER TABLE talent_projects ADD COLUMN available_for_work INTEGER NOT NULL DEFAULT 0 CHECK(available_for_work IN (0,1))");}
   catch(error){if(!await hasAvailability())throw error;}
  }
  async function hasOrganisation(){return sqlRows(await executePrivateSql('PRAGMA table_info(talent_projects)')).some(c=>c.name==='organisation_key');}
  if(!await hasOrganisation()){
   try{await executePrivateSql("ALTER TABLE talent_projects ADD COLUMN organisation_key TEXT");}
   catch(error){if(!await hasOrganisation())throw error;}
  }
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS talent_project_translations (
   project_id TEXT PRIMARY KEY NOT NULL REFERENCES talent_projects(id) ON DELETE CASCADE,
   original_language TEXT NOT NULL CHECK(original_language IN ('pt','en')),
   original_title TEXT NOT NULL, original_description TEXT NOT NULL,
   translated_title TEXT NOT NULL, translated_description TEXT NOT NULL,
   translation_version TEXT NOT NULL, reviewed_at TEXT NOT NULL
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
const translationJoin=" LEFT JOIN talent_project_translations tr ON tr.project_id=talent_projects.id AND tr.original_title=talent_projects.title AND tr.original_description=talent_projects.description AND (talent_projects.source_language IS NULL OR talent_projects.source_language=tr.original_language)";
const fields='id,author_name,kind,stage,title,description,collaboration,available_for_work,organisation_key,image_source,status,created_at,updated_at,CASE WHEN EXISTS (SELECT 1 FROM talent_project_folders f WHERE f.project_id=talent_projects.id) THEN \'1\' ELSE \'0\' END AS folder_active,COALESCE(talent_projects.source_language,tr.original_language) AS source_language,tr.translated_title,tr.translated_description';
// Only the same opt-in photo used by the public community may appear on a project.
const publicAuthorPhotoWhere = `${visiblePhoto} AND json_extract(s.preferences, '$.photo') <> ''`;
// A photo lookup is optional; never hide the catalogue if visitor settings are unavailable.
async function withPublicAuthorPhotos(rows:TalentRow[]):Promise<TalentRow[]>{
 const ids=rows.filter(row=>row.status==='published'&&talentId(row.id)).map(row=>row.id!);
 if(!ids.length)return rows;
 try{
  await prepareVisitorSettings();
  const flags=sqlRows(await executePrivateSql(`SELECT p.id FROM talent_projects p
   JOIN fpp_visitor_settings s ON s.user_id=p.owner_id
   WHERE p.status='published' AND ${publicAuthorPhotoWhere}
   AND p.id IN (${ids.map(()=>'?').join(',')})`,ids));
  const visible=new Set(flags.map(row=>row.id));
  return rows.map(row=>({...row,author_has_photo:visible.has(row.id)?'1':'0'}));
 }catch{
  return rows.map(row=>({...row,author_has_photo:'0'}));
 }
}

// Resolve the existing public professional profile by account ownership, never display name.
async function withPublicAuthorProfiles(rows:TalentRow[]):Promise<TalentRow[]>{
 const ids=rows.filter(row=>row.status==='published'&&talentId(row.id)).map(row=>row.id!);
 if(!ids.length)return rows;
 try{
  await prepareFppCommunity();
  await prepareVisitorSettings();
  await prepareDirectoryLinks();
  const links=sqlRows(await executePrivateSql(`SELECT t.id,COALESCE(
   (SELECT p.id FROM fpp_posts p WHERE p.user_id=t.owner_id AND p.status='published'
    AND COALESCE(p.restaurant_id,'')='' ORDER BY p.published_at DESC,p.id DESC LIMIT 1),
   (SELECT d.id FROM fpp_directory_links d JOIN fpp_visitor_settings s ON s.user_id=d.user_id
    WHERE d.user_id=t.owner_id AND json_extract(s.preferences,'$.directoryDetails')=1)
   ) AS author_profile_id FROM talent_projects t
   WHERE t.status='published' AND t.id IN (${ids.map(()=>'?').join(',')})`,ids));
  const profiles=new Map(links.filter(link=>talentId(link.author_profile_id)).map(link=>[link.id,link.author_profile_id]));
  return rows.map(row=>({...row,author_profile_id:profiles.get(row.id)??null}));
 }catch{
  // Profile enrichment is optional; do not interrupt the existing project catalogue.
  return rows.map(row=>({...row,author_profile_id:null}));
 }
}
async function withPublicAuthorIdentity(rows:TalentRow[]){
 return withTalentOrganisations(await withPublicAuthorProfiles(await withPublicAuthorPhotos(rows)));
}

export async function getPublishedTalentAuthorPhoto(id:string){
 if(!talentId(id))return null;
 await Promise.all([prepareTalentProjects(),prepareVisitorSettings()]);
 const [row]=sqlRows(await executePrivateSql(`SELECT json_extract(s.preferences, '$.photo') AS photo
 FROM talent_projects p JOIN fpp_visitor_settings s ON s.user_id=p.owner_id
 WHERE p.id=? AND p.status='published' AND ${publicAuthorPhotoWhere}`,[id]));
 return row?.photo??null;
}

export async function publicTalentProjects(id?:string,page=1,collaboration?:TalentCollaborationFilter){
 if(id&&!talentId(id))return [];
 await prepareTalentProjects();
 const filter=!id&&talentCollaborationFilter(collaboration)?collaboration:undefined;
 const sql='SELECT '+fields+" FROM talent_projects"+translationJoin+" WHERE status='published'"+(id?' AND id=?':filter==='open'?" AND collaboration<>'none'":filter==='available'?' AND available_for_work=1 AND organisation_key IS NULL':filter?' AND collaboration=?':'')+' ORDER BY updated_at DESC,id LIMIT 25 OFFSET ?';
 return withPublicAuthorIdentity(sqlRows(await executePrivateSql(sql,[...(id?[id]:filter&&filter!=='open'&&filter!=='available'?[filter]:[]),String((page-1)*24)])));
}
// Only eligible, published business projects; never infer company affiliation from a title.
export async function publicOrganisationTalentProjects(){
 await prepareTalentProjects();
 const groups=await Promise.allSettled(talentOrganisationDiscoveryGuards().map(({kind,sql})=>
  executePrivateSql("SELECT "+fields+" FROM talent_projects"+translationJoin+
   " WHERE status='published' AND "+sql+" ORDER BY updated_at DESC,id LIMIT 24",[kind]).then(sqlRows)));
 if(groups.every(group=>group.status==='rejected'))throw new Error('Organisation projects unavailable');
 const rows=groups.flatMap(group=>group.status==='fulfilled'?group.value:[])
  .sort((a,b)=>(b.updated_at??'').localeCompare(a.updated_at??'')||(a.id??'').localeCompare(b.id??'')).slice(0,24);
 return (await withTalentOrganisations(rows)).filter(row=>Boolean(row.organisation_name));
}
export async function ownerTalentProjects(userId:string){
 await prepareTalentProjects();
 return withPublicAuthorIdentity(sqlRows(await executePrivateSql('SELECT '+fields+' FROM talent_projects'+translationJoin+' WHERE owner_id=? ORDER BY updated_at DESC,id LIMIT 100',[userId])));
}
export async function staffTalentProjects(page=1){
 await prepareTalentProjects();
 return sqlRows(await executePrivateSql("SELECT "+fields+",consent_at,review_note,talent_projects.source_language AS declared_source_language,tr.reviewed_at AS translation_reviewed_at,(SELECT translation_version FROM talent_project_translations WHERE project_id=talent_projects.id) AS translation_version FROM talent_projects"+translationJoin+" WHERE status IN ('pending','published','declined','removed') ORDER BY CASE WHEN status='pending' THEN 0 ELSE 1 END,updated_at DESC,id LIMIT 25 OFFSET ?",[String((page-1)*24)]));
}

export async function publicCollaborationMatches(postId:unknown){
 if(!talentId(postId))return null;
 await Promise.all([prepareFppCommunity(),prepareTalentProjects()]);
 const requestWhere=collaborationPostWhere;
 const [post]=sqlRows(await executePrivateSql("SELECT p.title,p.body,COALESCE(p.post_type,p.extended_kind,p.kind_override,p.kind) AS kind FROM fpp_posts p WHERE "+requestWhere,[postId]));
 if(!post?.title||!post.body)return null;
 const request=parseCollaborationPost(post.kind??"",post.title,post.body);
 if(!request)return null;
 // Exclude the requesting account in SQL, independent of the viewer and display names.
 // Bound the pilot scan and only return public project fields, never private account identifiers.
 const rows=sqlRows(await executePrivateSql("SELECT "+fields+" FROM talent_projects"+translationJoin+
 " WHERE status='published' AND kind IN ('project','research') AND collaboration IN ('general','research','university')"+
 " AND EXISTS (SELECT 1 FROM fpp_posts p WHERE "+requestWhere+" AND p.title=? AND p.body=? AND p.user_id<>talent_projects.owner_id)"+
 " ORDER BY updated_at DESC,id LIMIT 201",[postId,post.title,post.body]));
 const matches=rankCollaborationProjects(request,rows.slice(0,200));
 const selected=matches.slice(0,24);
 const enriched=await withPublicAuthorIdentity(selected.map(match=>match.row));
 return {request,title:post.title,rows:selected.map((match,i)=>({...match,row:enriched[i]})),limited:rows.length>200||matches.length>24};
}
