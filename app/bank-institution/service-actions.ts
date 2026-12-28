'use server';
import {auth} from '@clerk/nextjs/server';
import {randomUUID} from 'node:crypto';
import {accountsConfigured} from '@/lib/account-auth';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
import {executePrivateSql} from '@/lib/turso';
import {prepareBankServices} from '@/lib/bank-services-v1';
import {validateService,submitServiceSql,withdrawServiceSql} from '@/lib/bank-service-policy';
import {bankId} from '@/lib/bank-institution-policy';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
async function write(form:FormData,withdraw:boolean){
 if(!accountsConfigured()||(process.env.STAFF_REVIEW_PASSWORD?.length??0)<16)return 'unavailable';
 const values=withdraw?null:validateService(form),id=form.get('id');
 if(withdraw?(typeof id!=='string'||!bankId.test(id)||form.get('confirm')!=='on'):!values)return 'invalid';
 try{
  const {userId}=await auth();if(!userId)return 'sign-in';
  const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'sign-in';
  await prepareBankServices();
  const result=withdraw?await executePrivateSql(withdrawServiceSql(pilotContactBlocked),[randomUUID(),String(id),userId,keys]):await executePrivateSql(submitServiceSql(pilotContactBlocked),[randomUUID(),...values!,randomUUID(),userId,keys]);
  revalidatePath('/pt/bancos','layout');revalidatePath('/en/banks','layout');revalidatePath('/staff/review/banks/services');
  return result.affected_row_count===1?'saved':'not-eligible';
 }catch{return 'unavailable';}
}
async function run(form:FormData,withdraw:boolean){const path=form.get('lang')==='en'?'/en/banks/register':'/pt/bancos/registar';redirect(path+'?serviceResult='+await write(form,withdraw)+'#bank-services');}
export async function submitBankService(form:FormData){return run(form,false);}
export async function withdrawBankService(form:FormData){return run(form,true);}
