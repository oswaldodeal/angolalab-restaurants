'use server';
import {auth} from '@clerk/nextjs/server';
import {verifiedContactKeys,isPilotContactBlocked} from '@/lib/pilot-access-blocks';
import {activeCommunityIdentity} from '@/lib/active-community-identity';
import {relationshipContext} from '@/lib/community-relationships';
import {prepareConnections} from '@/lib/community-connections';
import {executePrivateSql} from '@/lib/turso';
import {revalidatePath} from 'next/cache';
export async function changeConnection(_previous:string,form:FormData):Promise<string>{
 try{
 const {userId}=await auth();if(!userId)return 'error';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length||await isPilotContactBlocked(keys))return 'error';
 const profiles=await relationshipContext();
 const source=await activeCommunityIdentity(userId,profiles),target=profiles.find(p=>p.route===form.get('target'));
 if(!source||source.route!==form.get('source')||!target||source.key===target.key||source.owners.some(o=>target.owners.includes(o)))return 'error';
 const [a,b]=[source.key,target.key].sort();const intent=form.get('intent');
 await prepareConnections();
 let result;
 if(intent==='request')result=await executePrivateSql("INSERT INTO community_connections(pair_a,pair_b,sender,recipient,status) VALUES(?,?,?,?,'pending') ON CONFLICT(pair_a,pair_b) DO NOTHING",[a,b,source.key,target.key]);
 else if(intent==='accept'||intent==='decline')result=await executePrivateSql("UPDATE community_connections SET status=?,updated_at=CURRENT_TIMESTAMP WHERE pair_a=? AND pair_b=? AND recipient=? AND sender=? AND status='pending'",[intent==='accept'?'accepted':'declined',a,b,source.key,target.key]);
 else if(intent==='cancel')result=await executePrivateSql("UPDATE community_connections SET status='cancelled',updated_at=CURRENT_TIMESTAMP WHERE pair_a=? AND pair_b=? AND sender=? AND recipient=? AND status='pending'",[a,b,source.key,target.key]);
 else if(intent==='remove')result=await executePrivateSql("UPDATE community_connections SET status='removed',updated_at=CURRENT_TIMESTAMP WHERE pair_a=? AND pair_b=? AND status='accepted'",[a,b]);
 else return 'error';
 if(!Number(result.affected_row_count))return 'error';
 revalidatePath('/pt/profissionais','layout');revalidatePath('/en/professionals','layout');return 'saved';
 }catch{return 'error';}
}
