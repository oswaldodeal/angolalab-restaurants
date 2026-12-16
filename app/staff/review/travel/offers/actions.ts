'use server';
import {staffAuthorized} from '@/lib/staff-auth';
import {decideTravelOffer} from '@/lib/travel-offers';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function reviewTravelOffer(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const id=form.get('id'),decision=form.get('decision'),note=form.get('note');
 if(typeof id!=='string'||!/^[a-f0-9-]{36}$/i.test(id)||(decision!=='approve'&&decision!=='reject'&&decision!=='revoke')||typeof note!=='string'||note.trim().length<20||note.length>2000||form.get('confirm')!=='on')redirect('/staff/review/travel/offers?result=invalid');
 let result='error';try{result=await decideTravelOffer(id,decision,note.trim())?'saved':'stale';}catch{}
 revalidatePath('/','layout');redirect('/staff/review/travel/offers?result='+result);
}
