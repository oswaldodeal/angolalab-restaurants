'use server';
import {staffAuthorized} from '@/lib/staff-auth';
import {bankReview,reviewSql} from '@/lib/bank-institution-policy';
import {prepareBankInstitutions} from '@/lib/bank-institutions-v1';
import {executePrivateSql} from '@/lib/turso';
import {randomUUID} from 'node:crypto';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
export async function reviewBankInstitution(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const review=bankReview(form);if(!review)redirect('/staff/review/banks?result=invalid');
 let result='unavailable';
 try{await prepareBankInstitutions();const changed=await executePrivateSql(reviewSql(review.decision),[randomUUID(),review.note,review.id,review.version]);result=changed.affected_row_count===1?'saved':'stale';}catch{}
 for(const p of ['/pt/bancos','/en/banks','/staff/review/banks'])revalidatePath(p,'layout');
 redirect('/staff/review/banks?result='+result);
}
