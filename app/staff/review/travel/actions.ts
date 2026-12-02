'use server';
import { staffAuthorized } from '@/lib/staff-auth';
import { publishBasicTravel } from '@/lib/travel-agencies';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
export async function approveTravelBasic(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const id=form.get('id'), raw=form.get('note');
 if(typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id)||typeof raw!=='string'||raw.trim().length<20||raw.length>2000||form.get('confirm')!=='on')redirect('/staff/review/travel?result=invalid');
 let result='error';try{result=await publishBasicTravel(id,raw.trim())?'saved':'stale';}catch{}
 revalidatePath('/pt/viagens');revalidatePath('/en/travelling');revalidatePath('/staff/review/travel');
 redirect('/staff/review/travel?result='+result);
}
