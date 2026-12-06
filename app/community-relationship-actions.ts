'use server';
import {auth} from '@clerk/nextjs/server';
import {verifiedContactKeys,isPilotContactBlocked} from '@/lib/pilot-access-blocks';
import {relationshipContext} from '@/lib/community-relationships';
import {executePrivateSql} from '@/lib/turso';
import {revalidatePath} from 'next/cache';
export async function changeRelationship(_previous:string,form:FormData):Promise<string>{
 try{const {userId}=await auth();if(!userId)return 'error';
 const profiles=await relationshipContext();
 const source=profiles.find(p=>p.route===form.get('source')&&p.owners.includes(userId)),target=profiles.find(p=>p.route===form.get('target'));
 if(!source||!target||source.key===target.key||target.owners.includes(userId))return 'error';
 const intent=form.get('intent');
 if(intent==='follow'){const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length||await isPilotContactBlocked(keys))return 'error';await executePrivateSql("INSERT INTO community_relationships(source,target) VALUES(?,?) ON CONFLICT DO NOTHING",[source.key,target.key]);}
 else if(intent==='unfollow'){if(source.key.startsWith('person:')&&target.key.startsWith('travel:'))await executePrivateSql("DELETE FROM community_business_follows WHERE user_id=? AND business_type='travel' AND business_id=?",[userId,target.key.slice(7)]).catch(()=>{});await executePrivateSql("DELETE FROM community_relationships WHERE source=? AND target=?",[source.key,target.key]);}
 else return 'error';
 revalidatePath('/pt/profissionais','layout');revalidatePath('/en/professionals','layout');return 'saved';
 }catch{return 'error';}
}
