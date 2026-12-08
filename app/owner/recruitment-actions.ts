'use server';
import {auth} from '@clerk/nextjs/server';
import {revalidatePath} from 'next/cache';
import {executePrivateSql} from '@/lib/turso';
import {prepareRecruitment,hiringJoin,hiringWhere} from '@/lib/recruitment-messages';
export async function sendRecruitmentMessage(form:FormData):Promise<void>{
 const {userId}=await auth();
 const id=String(form.get('restaurant')??''), candidate=String(form.get('candidate')??''), body=String(form.get('body')??'').trim();
 if(!userId||!/^[a-zA-Z0-9-]{1,100}$/.test(id)||!body||body.length>2000)return;
 await prepareRecruitment();
 if(!candidate||candidate===userId){
 await executePrivateSql("INSERT INTO recruitment_messages(id,restaurant_id,candidate_id,owner_id,sender_role,body) SELECT ?,l.id,?,o.clerk_user_id,'candidate',? FROM restaurant_listings l JOIN restaurant_owners o ON o.restaurant_id=l.id "+hiringJoin+" WHERE l.id=? AND o.clerk_user_id<>? AND ("+hiringWhere+" OR EXISTS(SELECT 1 FROM recruitment_messages m WHERE m.restaurant_id=l.id AND m.candidate_id=? AND m.owner_id=o.clerk_user_id))",[crypto.randomUUID(),userId,body,id,userId,userId]);
 }else{
 await executePrivateSql("INSERT INTO recruitment_messages(id,restaurant_id,candidate_id,owner_id,sender_role,body) SELECT ?,l.id,?,o.clerk_user_id,'employer',? FROM restaurant_listings l JOIN restaurant_owners o ON o.restaurant_id=l.id WHERE l.id=? AND o.clerk_user_id=? AND EXISTS(SELECT 1 FROM recruitment_messages m WHERE m.restaurant_id=l.id AND m.candidate_id=? AND m.owner_id=o.clerk_user_id)",[crypto.randomUUID(),candidate,body,id,userId,candidate]);
 }
 revalidatePath('/pt/conta');revalidatePath('/en/account');
}
