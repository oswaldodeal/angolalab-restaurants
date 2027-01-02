import 'server-only';
import {auth} from '@clerk/nextjs/server';
import {activeCommunityIdentity} from '@/lib/active-community-identity';
import {relationshipContext,relationshipEdges} from '@/lib/community-relationships';
export type DirectoryRelationships={signedIn:boolean;actors:{route:string;name:string;following:string[];followers:string[]}[];available:boolean};
export async function directoryRelationships():Promise<DirectoryRelationships>{
 const {userId}=await auth();
 if(!userId)return {signedIn:false,actors:[],available:true};
 const profiles=await relationshipContext();
 const active=await activeCommunityIdentity(userId,profiles);
 const actors=await Promise.all((active?[active]:[]).map(async p=>{
 const edges=await relationshipEdges(p.key);
 return {route:p.route,name:p.name,following:profiles.filter(t=>edges.some(e=>e.source===p.key&&e.target===t.key)).map(t=>t.route),followers:profiles.filter(t=>edges.some(e=>e.target===p.key&&e.source===t.key)).map(t=>t.route)};
 }));
 return {signedIn:true,actors,available:true};
}
