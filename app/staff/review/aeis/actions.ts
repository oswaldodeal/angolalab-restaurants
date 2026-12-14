'use server';
import { staffAuthorized } from '@/lib/staff-auth';
import { streams,saveDraft,decide,recordContact } from '@/lib/aeis-research';
import { researchTopics } from '@/lib/aeis-topics';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
const path='/staff/review/aeis';
export async function save(form:FormData){if(!await staffAuthorized())redirect('/staff/review/login');const v=['stream','title_en','title_pt','summary_en','summary_pt','sources','topic','scope','institutions'].map(k=>String(form.get(k)??'').trim());if(!streams.some(s=>s===v[0])||!researchTopics[v[0]]?.some(t=>t[0]===v[6])||v.slice(0,7).some((s,i)=>!s||s.length>(i<3?250:20000))||!['sector','individual','comparative'].includes(v[7])||v[8].length>2000|| (v[7]==='individual'&&v[8].split('\n').filter(s=>s.trim()).length!==1)||(v[7]==='comparative'&&new Set(v[8].split('\n').map(s=>s.trim().toLowerCase()).filter(Boolean)).size<2))redirect(path+'?result=invalid');let ok=false;try{await saveDraft(v);ok=true;}catch{}redirect(path+'?result='+(ok?'saved':'failed'));}
export async function review(form:FormData){if(!await staffAuthorized())redirect('/staff/review/login');const id=String(form.get('id')??''),d=form.get('decision');let ok=false;if(/^[a-f0-9-]{36}$/.test(id)&&(d==='withdraw'||(d==='publish'&&form.get('checked')==='yes'))){try{ok=await decide(id,d==='publish');}catch{}}if(ok){for(const l of ['en','pt'])for(const s of streams)revalidatePath('/'+l+'/aeis/'+s);}redirect(path+'?result='+(ok?'saved':'failed'));}

export async function contact(form:FormData){if(!await staffAuthorized())redirect('/staff/review/login');const id=String(form.get('id')??''),institution=String(form.get('institution')??''),status=String(form.get('status')??''),note=String(form.get('note')??'').trim();let ok=false;if(/^[a-f0-9-]{36}$/.test(id)&&institution.length<=2000&&note.length<=10000){try{ok=await recordContact(id,institution,status,note);}catch{}}if(ok)for(const l of ['en','pt'])for(const s of streams)revalidatePath('/'+l+'/aeis/'+s);redirect(path+'?result='+(ok?'saved':'failed'));}
