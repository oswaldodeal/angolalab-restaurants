'use server';
import { staffAuthorized } from '@/lib/staff-auth';
import { createStudy, changeStudy } from '@/lib/it-research';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
const path='/staff/review/fpp/research';
export async function saveResearch(form:FormData) {
  if(!await staffAuthorized()) redirect('/staff/review/login');
  const values=['title_en','title_pt','body_en','body_pt','sources'].map(k=>String(form.get(k)??'').trim());
  if(values.some((v,i)=>!v||v.length>(i<2?250:20000))) redirect(path+'?result=invalid');
  let ok=false;
  try { await createStudy(values); ok=true; } catch {}
  redirect(path+'?result='+(ok?'saved':'failed'));
}
export async function decideResearch(form:FormData) {
  if(!await staffAuthorized()) redirect('/staff/review/login');
  const id=String(form.get('id')??''), decision=form.get('decision');
  let ok=false;
  if(/^[a-f0-9-]{36}$/.test(id)&&(decision==='publish'||decision==='withdraw')) {
    try { ok=await changeStudy(id,decision==='publish'); } catch {}
  }
  if(ok){revalidatePath('/pt/profissionais');revalidatePath('/en/professionals');}
  redirect(path+'?result='+(ok?'saved':'failed'));
}
