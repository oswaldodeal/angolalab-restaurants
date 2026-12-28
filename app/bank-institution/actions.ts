'use server';
import {auth} from '@clerk/nextjs/server';
import {randomUUID} from 'node:crypto';
import {accountsConfigured} from '@/lib/account-auth';
import {prepareBankInstitutions} from '@/lib/bank-institutions-v1';
import {bankInsert,bankRequest,validateBank} from '@/lib/bank-institution-policy';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
import {executePrivateSql} from '@/lib/turso';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
function refresh(){for(const p of ['/pt/bancos','/en/banks','/staff/review/banks'])revalidatePath(p,'layout');}
async function write(form:FormData,request:boolean){
 if(!accountsConfigured()||(process.env.STAFF_REVIEW_PASSWORD?.length??0)<16)return 'unavailable';
 const values=request?null:validateBank(form);const tier=form.get('tier');
 if(request?(tier!=='verified'&&tier!=='pro'):!values)return 'invalid';
 try{
 const {userId}=await auth();if(!userId)return 'sign-in';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'sign-in';
 await prepareBankInstitutions();
 const result=request?await executePrivateSql(bankRequest(pilotContactBlocked),[String(tier),randomUUID(),userId,tier==='verified'?'basic':'verified',keys]):await executePrivateSql(bankInsert(pilotContactBlocked),[randomUUID(),userId,...values!,new Date().toISOString(),randomUUID(),keys]);
 refresh();return result.affected_row_count===1?'saved':'not-eligible';
 }catch{return 'unavailable';}
}
export async function submitBankInstitution(form:FormData){const path=form.get('lang')==='en'?'/en/banks/register':'/pt/bancos/registar';redirect(path+'?result='+await write(form,false));}
export async function requestBankTier(form:FormData){const path=form.get('lang')==='en'?'/en/banks/register':'/pt/bancos/registar';redirect(path+'?result='+await write(form,true));}
