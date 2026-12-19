import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {relationshipProfiles,getFppDirectory} from '@/lib/fpp-community';
export async function prepareCommunityRelationshipTable(){
 await executePrivateSql("CREATE TABLE IF NOT EXISTS community_relationships (source TEXT NOT NULL,target TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(source,target),CHECK(source<>target))");
}
export async function relationshipContext(){
 const directory=await getFppDirectory();
 const rows=await relationshipProfiles();
 const profiles=directory.flatMap(p=>{const route=(p.travelAgency?'travel-':'')+p.id;const matches=rows.filter(x=>x.route===route);return matches.length?[{route,name:p.name,key:matches[0].kind+':'+matches[0].identity,owners:matches.map(x=>x.owner)}]:[];});
 await prepareCommunityRelationshipTable();
 // Preserve existing personal-to-agency follows where both profiles are published.
 await executePrivateSql("INSERT INTO community_relationships(source,target) SELECT 'person:'||user_id,'travel:'||business_id FROM community_business_follows WHERE business_type='travel' ON CONFLICT DO NOTHING").catch(()=>{});
 return profiles;
}
export async function relationshipEdges(key:string){
 return sqlRows(await executePrivateSql("SELECT source,target FROM community_relationships WHERE source=? OR target=?",[key,key]));
}
