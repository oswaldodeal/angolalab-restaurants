'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { staffAuthorized } from '@/lib/staff-auth';
import { accountsConfigured } from '@/lib/account-auth';
import { prepareTalentProjects } from '@/lib/talent-projects';
import { talentId,talentPath } from '@/lib/talent-project-fields';
import { executePrivateSql } from '@/lib/turso';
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
