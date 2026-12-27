'use server';
import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { staffAuthorized } from '@/lib/staff-auth';
import { accountsConfigured } from '@/lib/account-auth';
import { prepareTalentProjects } from '@/lib/talent-projects';
import { talentId,talentPath } from '@/lib/talent-project-fields';
import { executePrivateSql } from '@/lib/turso';
import { catalogueImage } from '@/lib/talent-illustration-images';
import { illustrationId } from '@/lib/talent-illustrations';
const path='/staff/review/talent';
export async function reviewTalentProject(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const id=form.get('id'),expected=form.get('expected'),decision=form.get('decision'),note=form.get('note');
 if(!accountsConfigured()||!talentId(id)||typeof expected!=='string'||expected.length>64||typeof note!=='string'||note.trim().length<20||note.length>2000||!['approve','decline','remove'].includes(String(decision))||(decision==='approve'&&form.get('confirm')!=='on'))redirect(path+'?result=invalid');
 let result='unavailable';
 try{
  await prepareTalentProjects();
  const state=decision==='approve'?'published':decision==='decline'?'declined':'removed';
  const from=decision==='remove'?'published':'pending';
  const sql="UPDATE talent_projects SET status=?,review_note=?,updated_at=? WHERE id=? AND status=? AND updated_at=?"+(decision==='approve'?' AND consent_at IS NOT NULL AND (image_source<>\'angolalab-ai\' OR ?=\'on\')':'');
  const write=await executePrivateSql(sql,[state,note.trim(),new Date().toISOString(),id,from,expected,...(decision==='approve'?[form.get('ai_confirm')==='on'?'on':'']:[])]);
  result=write.affected_row_count===1?'saved':'stale';
 }catch{}
 for(const p of [path,talentPath('pt'),talentPath('en')])revalidatePath(p);
 redirect(path+'?result='+result);
}

export async function attachTalentIllustration(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const id=form.get('id'),expected=form.get('expected'),illustration=form.get('illustration_id'),note=form.get('note');
 if(!accountsConfigured()||!talentId(id)||typeof expected!=='string'||expected.length>64||!illustrationId(illustration)||typeof note!=='string'||note.trim().length<20||note.length>2000||form.get('author_consent')!=='on'||form.get('ai_confirm')!=='on')redirect(path+'?result=invalid-image');
 const data=catalogueImage(illustration);
 if(!data)redirect(path+'?result=invalid-image');
 let result='unavailable';
 try{
  await prepareTalentProjects();
  const now=new Date().toISOString();
  const audit='Illustration attached ('+illustration+', '+now+'); author permission and illustrative use confirmed. '+note.trim();
  const write=await executePrivateSql(`UPDATE talent_projects SET image_source='angolalab-ai',image_mime='image/jpeg',image_data=?,updated_at=?,review_note=CASE WHEN COALESCE(review_note,'')='' THEN ? ELSE review_note||char(10)||? END WHERE id=? AND updated_at=? AND status='published' AND consent_at IS NOT NULL AND image_source='none' AND image_data IS NULL AND image_mime IS NULL`,[data,now,audit,audit,id,expected]);
  result=write.affected_row_count===1?'image-attached':'stale';
 }catch{}
 for(const p of [path,talentPath('pt'),talentPath('en')])revalidatePath(p);
 redirect(path+'?result='+result);
}

/** Publish only a faithful, staff-reviewed translation; never overwrite the author's text. */
export async function saveTalentTranslation(_previous:string,form:FormData):Promise<string>{
 if(!await staffAuthorized())redirect('/staff/review/login');
 const id=form.get('id'),expected=form.get('expected'),version=form.get('version'),originalLanguage=form.get('original_language'),title=form.get('translated_title'),description=form.get('translated_description');
 if(!accountsConfigured()||!talentId(id)||typeof expected!=='string'||expected.length>64||typeof version!=='string'||(version!==''&&!talentId(version))||(originalLanguage!=='pt'&&originalLanguage!=='en')||typeof title!=='string'||title.trim().length<3||title.trim().length>180||typeof description!=='string'||description.trim().length<10||description.trim().length>6000||form.get('reviewed')!=='on'||form.get('permission')!=='on')return 'invalid-translation';
 let result='unavailable';
 try{
  await prepareTalentProjects();
  const write=await executePrivateSql(`INSERT INTO talent_project_translations(project_id,original_language,original_title,original_description,translated_title,translated_description,translation_version,reviewed_at)
   SELECT id,?,title,description,?,?,?,? FROM talent_projects
   WHERE id=? AND status='published' AND consent_at IS NOT NULL AND updated_at=?
   AND (source_language IS NULL OR source_language=?)
   AND COALESCE((SELECT translation_version FROM talent_project_translations WHERE project_id=talent_projects.id),'')=?
   ON CONFLICT(project_id) DO UPDATE SET original_language=excluded.original_language,original_title=excluded.original_title,original_description=excluded.original_description,translated_title=excluded.translated_title,translated_description=excluded.translated_description,translation_version=excluded.translation_version,reviewed_at=excluded.reviewed_at`,
   [originalLanguage,title.trim(),description.trim(),randomUUID(),new Date().toISOString(),id,expected,originalLanguage,version]);
  result=write.affected_row_count===1?'translation-saved':'stale';
 }catch{}
 for(const p of [path,talentPath('pt'),talentPath('en')])revalidatePath(p);
 return result;
}
