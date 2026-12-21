'use server';
import {staffAuthorized} from '@/lib/staff-auth';
import {prepareBanks,bankPilotEnabled} from '@/lib/bank-institutions';
import {bankReview,bankDecisions} from '@/lib/bank-profile-policy';
import {executePrivateSql} from '@/lib/turso';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function reviewBank(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 if(!bankPilotEnabled())redirect('/staff/review/banks?result=disabled');
 const review=bankReview(form);if(!review)redirect('/staff/review/banks?result=invalid');
 let result='error';
 try{await prepareBanks();const write=await executePrivateSql(bankDecisions[review.decision],[review.note,review.id]);result=write.affected_row_count===1?'saved':'stale';}catch{}
 revalidatePath('/pt/bancos','layout');revalidatePath('/en/banks','layout');revalidatePath('/staff/review/banks');
 redirect('/staff/review/banks?result='+result);
}
