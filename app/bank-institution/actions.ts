'use server';
import {auth} from '@clerk/nextjs/server';
import {randomUUID} from 'node:crypto';
import {revalidatePath} from 'next/cache';
import {accountsConfigured} from '@/lib/account-auth';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
import {executePrivateSql} from '@/lib/turso';
import {prepareBanks} from '@/lib/bank-institutions';
import {bankSubmission,bankInsert,bankRequest} from '@/lib/bank-profile-policy';
function refresh(){revalidatePath('/pt/bancos','layout');revalidatePath('/en/banks','layout');revalidatePath('/staff/review/banks');}
export async function submitBank(_previous:string|null,form:FormData):Promise<string>{
 if(!accountsConfigured()||(process.env.STAFF_REVIEW_PASSWORD?.length??0)<16)return 'unavailable';
 const data=bankSubmission(form);if(!data)return 'invalid';
 try{const {userId}=await auth();if(!userId)return 'sign-in';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'sign-in';
 await prepareBanks();const result=await executePrivateSql(bankInsert(pilotContactBlocked),[randomUUID(),userId,...data,keys]);
 refresh();return result.affected_row_count===1?'saved':'not-eligible';}catch{return 'unavailable';}
}
export async function requestBankTier(_previous:string|null,form:FormData):Promise<string>{
 if(!accountsConfigured())return 'unavailable';
 const tier=form.get('tier');if(tier!=='verified'&&tier!=='pro')return 'invalid';
 try{const {userId}=await auth();if(!userId)return 'sign-in';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'sign-in';
 await prepareBanks();const result=await executePrivateSql(bankRequest(tier,pilotContactBlocked),[userId,keys]);
 refresh();return result.affected_row_count===1?'saved':'not-eligible';}catch{return 'unavailable';}
}
