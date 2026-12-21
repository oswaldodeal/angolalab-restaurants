'use server';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {staffAuthorized} from '@/lib/staff-auth';
import {decideDemandSignal} from '@/lib/meacha-demand';
const path='/staff/review/meacha-demand';
export async function reviewDemandSignal(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const lang=form.get('lang')==='pt'?'pt':'en';
 const id=form.get('id'),revision=form.get('revision'),decision=form.get('decision'),note=form.get('note');
 if(typeof id!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||typeof revision!=='string'||!/^[a-f0-9-]{32,36}$/i.test(revision)||typeof note!=='string'||note.trim().length<20||note.length>1000||(decision!=='validated'&&decision!=='rejected'&&decision!=='pending')||(decision==='validated'&&form.get('confirm')!=='on'))redirect(path+'?lang='+lang+'&result=invalid#review');
 let result='unavailable';
 try{result=await decideDemandSignal(id,revision,decision,note.trim())?'saved':'stale';}catch{}
 revalidatePath(path);
 revalidatePath('/findme/opportunities');
 redirect(path+'?lang='+lang+'&result='+result+'#review');
}
