'use server';
import {auth} from '@clerk/nextjs/server';
import {accountsConfigured} from '@/lib/account-auth';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
import {executePrivateSql} from '@/lib/turso';
import {prepareCommunityFollows} from '@/lib/community-follows';
import {prepareCommunityRelationshipTable} from '@/lib/community-relationships';
import {revalidatePath} from 'next/cache';
export async function setTravelFollow(_previous:string,form:FormData):Promise<string>{
 try{
 if(!accountsConfigured())return 'unavailable';
 const {userId}=await auth();if(!userId)return 'unavailable';
 const id=String(form.get('id')??''),intent=String(form.get('intent')??'');
 if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)||!['follow','unfollow'].includes(intent))return 'unavailable';
 await prepareCommunityFollows();
 if(intent==='unfollow'){
  await prepareCommunityRelationshipTable();
  await executePrivateSql("DELETE FROM community_business_follows WHERE user_id=? AND business_type='travel' AND business_id=?",[userId,id]);
  await executePrivateSql("DELETE FROM community_relationships WHERE source=? AND target=?",['person:'+userId,'travel:'+id]);
 }
 else{
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'unavailable';
 const result=await executePrivateSql(`INSERT INTO community_business_follows(user_id,business_type,business_id) SELECT ?,'travel',a.id FROM travel_agency_submissions a WHERE a.id=? AND a.owner_id<>? AND a.status='basic' AND a.verified_at IS NOT NULL AND NOT (${pilotContactBlocked}) ON CONFLICT DO NOTHING`,[userId,id,userId,keys]);
 if(!Number(result.affected_row_count))return 'unavailable';
 }
 for(const path of ['/pt/profissionais/perfil/travel-'+id,'/en/professionals/profile/travel-'+id,'/pt/conta','/en/account','/pt/profissionais','/en/professionals','/pt/viagens/'+id,'/en/travelling/'+id])revalidatePath(path);
 return intent==='follow'?'followed':'unfollowed';
 }catch{return 'unavailable';}
}
