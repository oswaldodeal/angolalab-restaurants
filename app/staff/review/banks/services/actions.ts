'use server';
import {staffAuthorized} from '@/lib/staff-auth';
import {serviceReview,serviceDecisionSql} from '@/lib/bank-service-policy';
import {prepareBankServices} from '@/lib/bank-services-v1';
import {executePrivateSql} from '@/lib/turso';
import {randomUUID} from 'node:crypto';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function reviewBankService(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const review=serviceReview(form);if(!review)redirect('/staff/review/banks/services?result=invalid');
 let result='unavailable';try{await prepareBankServices();const r=await executePrivateSql(serviceDecisionSql(review.decision),[randomUUID(),review.note,review.id,review.version]);result=r.affected_row_count===1?'saved':'stale';}catch{}
 revalidatePath('/pt/bancos','layout');revalidatePath('/en/banks','layout');
 redirect('/staff/review/banks/services?result='+result);
}
