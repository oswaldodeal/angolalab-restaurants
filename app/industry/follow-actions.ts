'use server';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { accountsConfigured } from '@/lib/account-auth';
import { producerId } from '@/lib/industry-producers';
import { prepareIndustryFollows } from '@/lib/industry-follows';
import { verifiedContactKeys,pilotContactBlocked } from '@/lib/pilot-access-blocks';
import { executePrivateSql } from '@/lib/turso';
import {industryProvinceFilter} from '@/lib/meacha-industry-regions';

export async function changeIndustryFollow(form:FormData){
 const language=form.get('lang')==='pt'?'pt':'en';
 const raw=form.get('returnQuery'),incoming=new URLSearchParams(typeof raw==='string'?raw.slice(0,2048):'');
 const query=new URLSearchParams({lang:language});
 if(incoming.get('category')==='industry')query.set('category','industry');
 if(incoming.get('following')==='1')query.set('following','1');
 const city=incoming.get('city');if(city&&/^[a-z0-9_-]{1,80}$/.test(city))query.set('city',city);
 for(const i of incoming.getAll('interest'))if(['industry','travel','accommodation','food','jobs','offers'].includes(i))query.append('interest',i);
 const province=incoming.get('industryProvince');if(query.get('category')==='industry'&&industryProvinceFilter(province))query.set('industryProvince',province);
 const producer=incoming.get('producer');if(producerId(producer)&&query.get('following')==='1'&&query.get('category')==='industry')query.set('producer',producer);
 const page=incoming.get('industryPage');if(page&&/^\d{1,5}$/.test(page)&&query.get('following')==='1'&&query.get('category')==='industry')query.set('industryPage',page);
 const id=form.get('id'),decision=form.get('decision');
 let result='unavailable';
 if(!accountsConfigured()||!producerId(id)||(decision!=='follow'&&decision!=='unfollow'))result='invalid';
 else try{
  const {userId}=await auth();
  if(!userId)result='sign-in';
  else{
   await prepareIndustryFollows();
   if(decision==='unfollow'){
    await executePrivateSql('DELETE FROM industry_producer_follows WHERE user_id=? AND producer_id=?',[userId,id]);
    result='unfollowed';
    // If the user removed the selected producer, return to the full followed catalogue.
    if(query.get('producer')===id){query.delete('producer');query.delete('industryPage');}
   }else{
    const keys=await verifiedContactKeys(userId);
    if(!JSON.parse(keys).length)result='sign-in';
    else{
     const write=await executePrivateSql(`INSERT INTO industry_producer_follows(user_id,producer_id,created_at)
      SELECT ?,p.id,? FROM industry_producers p JOIN industry_producer_pro pr ON pr.producer_id=p.id AND pr.producer_verified_at=p.verified_at AND pr.status='active'
      WHERE p.id=? AND p.status='basic' AND p.verified_at IS NOT NULL AND NOT (${pilotContactBlocked})
      ON CONFLICT(user_id,producer_id) DO NOTHING`,[userId,new Date().toISOString(),id,keys]);
     result=write.affected_row_count===1?'followed':'not-eligible';
    }
   }
  }
 }catch{}
 revalidatePath('/findme');
 query.set('producerFollow',result);
 redirect('/findme?'+query.toString()+'#findme-results');
}
