'use server';
import {auth} from '@clerk/nextjs/server';
import {accountsConfigured} from '@/lib/account-auth';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
import {executePrivateSql} from '@/lib/turso';
import {prepareTravelAgencies} from '@/lib/travel-agencies';
import {revalidatePath} from 'next/cache';
export async function setTravelCommunity(_previous:string,form:FormData):Promise<string>{
 try{
 if(!accountsConfigured())return 'error';
 const {userId}=await auth();if(!userId)return 'error';
 const id=String(form.get('id')??''),intent=String(form.get('intent')??'');
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||!['publish','withdraw'].includes(intent))return 'error';
 await prepareTravelAgencies();
 const result=intent==='withdraw'?await executePrivateSql("UPDATE travel_agency_submissions SET community_published_at=NULL WHERE id=? AND owner_id=?",[id,userId]):await (async()=>{
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length||form.get('confirm')!=='on')return null;
 return executePrivateSql(`UPDATE travel_agency_submissions SET community_published_at=CURRENT_TIMESTAMP WHERE id=? AND owner_id=? AND status='basic' AND verified_at IS NOT NULL AND NOT (${pilotContactBlocked})`,[id,userId,keys]);})();
 if(!result||!Number(result.affected_row_count))return 'error';
 for(const path of ['/pt/conta','/en/account','/pt/profissionais/diretorio','/en/professionals/directory'])revalidatePath(path);
 return intent==='publish'?'published':'withdrawn';
 }catch{return 'error';}
}
