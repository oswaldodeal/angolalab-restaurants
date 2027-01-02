'use server';
import {auth} from '@clerk/nextjs/server';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {accountsConfigured} from '@/lib/account-auth';
import {verifiedContactKeys} from '@/lib/pilot-access-blocks';
import {producerId,prepareIndustryProducers} from '@/lib/industry-producers';
import {saveIndustryPublisher} from '@/lib/industry-publisher';
import {industryRegistrationPath} from '@/lib/industry-sectors';

export async function changeIndustryPublisher(form:FormData){
 const path=industryRegistrationPath(form.get('lang')==='pt'?'pt':'en');
 const id=form.get('id'),key=form.get('publisher');
 if(!accountsConfigured()||!producerId(id)||typeof key!=='string'||key.length>120||form.get('confirm')!=='on')redirect(path+'?result=publisher-invalid');
 let result='unavailable';
 try{
  const {userId}=await auth();
  if(!userId)result='sign-in';
  else{
   const keys=await verifiedContactKeys(userId);
   if(!JSON.parse(keys).length)result='sign-in';
   else{
    await prepareIndustryProducers();
    result=await saveIndustryPublisher(id,userId,key,keys)?'publisher-saved':'not-eligible';
   }
  }
 }catch{}
 for(const p of [path,'/findme','/pt/industria','/en/industry-connection'])revalidatePath(p);
 revalidatePath('/pt/industria/[sector]','page');revalidatePath('/en/industry-connection/[sector]','page');
 revalidatePath('/pt/industria/[sector]/[id]','page');revalidatePath('/en/industry-connection/[sector]/[id]','page');
 redirect(path+'?result='+result);
}
