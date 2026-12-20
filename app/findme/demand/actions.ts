'use server';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { accountsConfigured } from '@/lib/account-auth';
import { recordDemand,withdrawDemand,deleteDemand } from '@/lib/meacha-demand';
import { verifiedContactKeys,isPilotContactBlocked } from '@/lib/pilot-access-blocks';
export async function changeDemandSignal(form:FormData){
 const post=form.get('post'),language=form.get('lang')==='pt'?'pt':'en';
 if(typeof post!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(post))redirect('/findme?lang='+language);
 const url='/findme/demand?'+new URLSearchParams({lang:language,post});
 if(!accountsConfigured())redirect(url+'&result=unavailable');
 const {userId}=await auth();
 if(!userId)redirect(url+'&result=denied');
 let result='unavailable';
 try{
  if(form.get('action')==='withdraw')result=await withdrawDemand(post,userId)?'withdrawn':'denied';
  else if(form.get('action')==='delete'){
   const title=form.get('titleConfirmation');
   result=typeof title==='string'&&title.length<=500&&await deleteDemand(post,userId,title)?'deleted':'confirmation';
  }
  else if(form.get('consent')==='on'&&form.get('action')==='record'){
   const keys=await verifiedContactKeys(userId);
   result=!JSON.parse(keys).length||await isPilotContactBlocked(keys)?'denied':await recordDemand(post,userId);
  }else result='denied';
 }catch{}
 revalidatePath('/staff/review/meacha-demand');
 revalidatePath('/findme/opportunities');
 redirect(url+'&result='+result);
}
