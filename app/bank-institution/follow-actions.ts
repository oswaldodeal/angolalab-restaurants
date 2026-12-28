'use server';
import {auth} from '@clerk/nextjs/server';
import {accountsConfigured} from '@/lib/account-auth';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
import {executePrivateSql} from '@/lib/turso';
import {prepareBankFollows} from '@/lib/bank-follows';
import {bankId} from '@/lib/bank-institution-policy';
import {bankFollowSql,bankUnfollowSql} from '@/lib/bank-follow-policy';
import {revalidatePath} from 'next/cache';
export async function setBankFollow(_previous:string,form:FormData):Promise<string>{
 try{
  if(!accountsConfigured())return 'unavailable';
  const {userId}=await auth();if(!userId)return 'unavailable';
  const id=form.get('id'),intent=form.get('intent');
  if(typeof id!=='string'||!bankId.test(id)||(intent!=='follow'&&intent!=='unfollow'))return 'unavailable';
  await prepareBankFollows();
  if(intent==='unfollow')await executePrivateSql(bankUnfollowSql,[userId,id]);
  else{
   const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'unavailable';
   const result=await executePrivateSql(bankFollowSql(pilotContactBlocked),[userId,id,userId,keys]);
   if(result.affected_row_count!==1)return 'unavailable';
  }
  for(const path of ['/pt/bancos/'+id,'/en/banks/'+id,'/pt/conta','/en/account','/findme'])revalidatePath(path);
  return intent==='follow'?'followed':'unfollowed';
 }catch{return 'unavailable';}
}
