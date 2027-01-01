'use server';
import { auth } from '@clerk/nextjs/server';
import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { accountsConfigured } from '@/lib/account-auth';
import { verifiedContactKeys,pilotContactBlocked } from '@/lib/pilot-access-blocks';
import { executePrivateSql } from '@/lib/turso';
import {talentOrganisationGuard} from '@/lib/talent-organisations';
import { prepareTalentProjects } from '@/lib/talent-projects';
import { talentId,talentType,talentStage,talentPath } from '@/lib/talent-project-fields';

import { catalogueImage } from '@/lib/talent-illustration-images';

const choices=['none','employment','university','research','general'];
function refresh(){for(const p of [talentPath('pt'),talentPath('en'),'/staff/review/talent','/findme'])revalidatePath(p);}
function enabled(){return accountsConfigured()&&(process.env.STAFF_REVIEW_PASSWORD?.length??0)>=16;}
export async function createTalentProject(_previous:string|null,form:FormData):Promise<string>{
 if(!enabled())return 'unavailable';
 const sourceLanguage=form.get('source_language');
 if(sourceLanguage!=='pt'&&sourceLanguage!=='en')return 'invalid';
 const title=form.get('title'),description=form.get('description'),kind=form.get('kind'),stage=form.get('stage'),collaboration=form.get('collaboration'),source=form.get('image_source'),photo=form.get('image'),decision=form.get('decision');
 if(typeof title!=='string'||title.trim().length<3||title.length>120||typeof description!=='string'||description.trim().length<10||description.length>3000||!talentType(kind)||!talentStage(stage)||typeof collaboration!=='string'||!choices.includes(collaboration)||!['none','own','angolalab-ai','catalogue'].includes(String(source))||!['draft','pending'].includes(String(decision)))return 'invalid';
 const availableForWork=form.get('available_for_work')==='on';
 if(decision==='pending'&&form.get('consent')!=='on')return 'consent';
 let data:string|null=null,mime:string|null=null;
 if(source==='catalogue'){
  const illustration=catalogueImage(form.get('illustration_id'));
  if(!illustration||form.get('image_permission')!=='on'||(photo instanceof File&&photo.size>0))return 'image';
  data=illustration;mime='image/jpeg';
 }else if(source!=='none'){
  if(!(photo instanceof File)||photo.size<12||photo.size>250*1024||form.get('image_permission')!=='on')return 'image';
  const b=Buffer.from(await photo.arrayBuffer());
  mime=b[0]===255&&b[1]===216&&b[2]===255&&b[b.length-2]===255&&b[b.length-1]===217?'image/jpeg':b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?'image/png':b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'?'image/webp':null;
  if(!mime||mime!==photo.type)return 'image';
  data=b.toString('base64');
 }else if(photo instanceof File&&photo.size>0)return 'image';
 try{
  const {userId}=await auth();if(!userId)return 'sign-in';
  const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'sign-in';
  await prepareTalentProjects();
  const now=new Date().toISOString();
  const result=await executePrivateSql(`INSERT INTO talent_projects(id,owner_id,author_name,kind,stage,title,description,collaboration,image_source,image_mime,image_data,status,created_at,updated_at,consent_at,source_language,available_for_work)
   SELECT ?,p.user_id,p.display_name,?,?,?,?,?,?,?,?,?,?,?,?,?,? FROM professional_profiles p WHERE p.user_id=? AND NOT ${pilotContactBlocked}
   AND (SELECT COUNT(*) FROM talent_projects t WHERE t.owner_id=p.user_id AND t.status IN ('draft','pending','published'))<30`,
   [randomUUID(),kind,stage,title.trim(),description.trim(),availableForWork&&collaboration==='none'?'employment':collaboration,source==='catalogue'?'angolalab-ai':String(source),mime,data,String(decision),now,now,decision==='pending'?now:null,sourceLanguage,availableForWork?'1':'0',userId,keys]);
  if(result.affected_row_count!==1)return 'not-eligible';
  refresh();return decision==='pending'?'submitted':'saved';
 }catch{return 'unavailable';}
}
export async function changeTalentProject(form:FormData){
 const lang=form.get('lang')==='pt'?'pt':'en',path=talentPath(lang)+'?view=mine';
 const id=form.get('id'),expected=form.get('expected'),decision=form.get('decision');
 if(!enabled()||!talentId(id)||typeof expected!=='string'||expected.length>64||!['submit','withdraw'].includes(String(decision))||form.get('confirm')!=='on')redirect(path+'&result=invalid');
 let result='unavailable';
 try{
  const {userId}=await auth();if(userId){
   await prepareTalentProjects();const now=new Date().toISOString();
   if(decision==='withdraw'){
    const write=await executePrivateSql("UPDATE talent_projects SET status='withdrawn',updated_at=? WHERE id=? AND owner_id=? AND updated_at=? AND status IN ('draft','pending','published','declined')",[now,id,userId,expected]);
    result=write.affected_row_count===1?'withdrawn':'stale';
   }else{
    const keys=await verifiedContactKeys(userId);
    if(JSON.parse(keys).length){
     const write=await executePrivateSql(`UPDATE talent_projects SET status='pending',updated_at=?,consent_at=? WHERE id=? AND owner_id=? AND updated_at=? AND status='draft' AND NOT ${pilotContactBlocked}`,[now,now,id,userId,expected,keys]);
     result=write.affected_row_count===1?'submitted':'not-eligible';
    }else result='sign-in';
   }
  }else result='sign-in';
 }catch{}
 refresh();redirect(path+'&result='+result);
}

export async function changeTalentFolder(form:FormData){
 const lang=form.get('lang')==='pt'?'pt':'en',path=talentPath(lang)+'?view=mine';
 const id=form.get('id'),decision=form.get('decision');
 if(!enabled()||!talentId(id)||(decision!=='activate'&&decision!=='deactivate'))redirect(path+'&result=invalid');
 let result='unavailable';
 try{
  const {userId}=await auth();
  if(!userId)result='sign-in';
  else{
   await prepareTalentProjects();
   if(decision==='activate'){
    const keys=await verifiedContactKeys(userId);
    if(!JSON.parse(keys).length)result='sign-in';
    else{
     const write=await executePrivateSql(`INSERT INTO talent_project_folders(project_id,activated_at)
      SELECT id,? FROM talent_projects WHERE id=? AND owner_id=? AND status='published' AND consent_at IS NOT NULL AND NOT ${pilotContactBlocked}
      ON CONFLICT(project_id) DO UPDATE SET activated_at=excluded.activated_at`,[new Date().toISOString(),id,userId,keys]);
     result=write.affected_row_count===1?'folder-activated':'not-eligible';
    }
   }else{
    const write=await executePrivateSql("DELETE FROM talent_project_folders WHERE project_id=? AND EXISTS (SELECT 1 FROM talent_projects WHERE id=talent_project_folders.project_id AND owner_id=? AND status='published')",[id,userId]);
    result=write.affected_row_count===1?'folder-deactivated':'stale';
   }
  }
 }catch{}
 refresh();redirect(path+'&result='+result);
}


export async function changeTalentWorkAvailability(form:FormData){
 const lang=form.get('lang')==='pt'?'pt':'en',path=talentPath(lang)+'?view=mine';
 const id=form.get('id'),decision=form.get('decision'),expected=form.get('expected');
 if(!enabled()||!talentId(id)||(decision!=='enable'&&decision!=='disable')||typeof expected!=='string'||expected.length>64)redirect(path+'&result=invalid');
 let result='unavailable';
 try{
  const {userId}=await auth();
  if(!userId)result='sign-in';
  else{
   await prepareTalentProjects();
   if(decision==='enable'){
    const keys=await verifiedContactKeys(userId);
    if(!JSON.parse(keys).length)result='sign-in';
    else{
     const write=await executePrivateSql(`UPDATE talent_projects SET available_for_work=1,
       collaboration=CASE WHEN collaboration='none' THEN 'employment' ELSE collaboration END,updated_at=?
       WHERE id=? AND owner_id=? AND updated_at=? AND status IN ('draft','published')
       AND organisation_key IS NULL AND (status='draft' OR consent_at IS NOT NULL) AND NOT ${pilotContactBlocked}`,[new Date().toISOString(),id,userId,expected,keys]);
     result=write.affected_row_count===1?'work-enabled':'not-eligible';
    }
   }else{
    // Turning off availability does not close existing collaboration requests or conversations.
    const write=await executePrivateSql("UPDATE talent_projects SET available_for_work=0,updated_at=? WHERE id=? AND owner_id=? AND updated_at=? AND status IN ('draft','published')",[new Date().toISOString(),id,userId,expected]);
    result=write.affected_row_count===1?'work-disabled':'stale';
   }
  }
 }catch{}
 refresh();redirect(path+'&result='+result);
}

export async function changeTalentOrganisation(form:FormData){
 const lang=form.get('lang')==='pt'?'pt':'en',path=talentPath(lang)+'?view=mine';
 const id=form.get('id'),expected=form.get('expected'),key=form.get('organisation');
 if(!enabled()||!talentId(id)||typeof expected!=='string'||expected.length>64||typeof key!=='string'||(key!==''&&!talentOrganisationGuard(key)))redirect(path+'&result=invalid');
 let result='unavailable';
 try{
  const {userId}=await auth();
  if(!userId)result='sign-in';
  else{
   const keys=await verifiedContactKeys(userId);
   if(!JSON.parse(keys).length)result='sign-in';
   else{
    await prepareTalentProjects();
    const guard=talentOrganisationGuard(key);
    const write=await executePrivateSql(`UPDATE talent_projects SET organisation_key=?,available_for_work=0,updated_at=? WHERE id=? AND owner_id=? AND updated_at=? AND status IN ('draft','published') AND NOT ${pilotContactBlocked}`+(guard?' AND '+guard.sql:''),[key||null,new Date().toISOString(),id,userId,expected,keys,...(guard?[guard.id]:[])]);
    result=write.affected_row_count===1?'organisation-saved':'not-eligible';
   }
  }
 }catch{}
 refresh();redirect(path+'&result='+result);
}
