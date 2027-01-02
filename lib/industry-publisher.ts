import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {industryPublisherBusinessQueries} from '@/lib/talent-organisations';
import {producerId} from '@/lib/industry-producers';
import {visiblePhoto} from '@/lib/fpp-visitor-storage';

type Publisher={name:string;profileId:string|null;hasPhoto:boolean};
function publicName(name:unknown):name is string{return typeof name==='string'&&Boolean(name.trim())&&!name.includes('@');}
// An association is always sourced from the immutable producer owner_id. Only identities already published on AngolaLab are eligible.
const publicAccountQueries=[
 `SELECT f.id AS producer_id,p.author_name AS publisher_name,p.id AS profile_id
 FROM industry_producers f JOIN fpp_posts p ON p.user_id=f.owner_id
 WHERE f.status='basic' AND f.verified_at IS NOT NULL AND p.status='published'
 AND COALESCE(p.restaurant_id,'')='' AND p.id=(SELECT pp.id FROM fpp_posts pp WHERE pp.user_id=f.owner_id AND pp.status='published' AND COALESCE(pp.restaurant_id,'')='' ORDER BY pp.published_at DESC,pp.id DESC LIMIT 1)`,
 `SELECT f.id AS producer_id,p.display_name AS publisher_name,d.id AS profile_id
 FROM industry_producers f JOIN professional_profiles p ON p.user_id=f.owner_id JOIN fpp_visitor_settings s ON s.user_id=f.owner_id
 LEFT JOIN fpp_directory_links d ON d.user_id=f.owner_id
 WHERE f.status='basic' AND f.verified_at IS NOT NULL AND json_extract(s.preferences,'$.directoryDetails')=1`,
 `SELECT f.id AS producer_id,t.author_name AS publisher_name,NULL AS profile_id
 FROM industry_producers f JOIN talent_projects t ON t.owner_id=f.owner_id
 WHERE f.status='basic' AND f.verified_at IS NOT NULL AND t.status='published' AND t.organisation_key IS NULL
 AND t.id=(SELECT tt.id FROM talent_projects tt WHERE tt.owner_id=f.owner_id AND tt.status='published' AND tt.organisation_key IS NULL ORDER BY tt.updated_at DESC,tt.id DESC LIMIT 1)`
];
export async function industryPublishers(ids:string[]){
 const unique=[...new Set(ids.filter(producerId))],map=new Map<string,Publisher>();
 if(!unique.length)return map;
 const placeholders=unique.map(()=>'?').join(',');
 const queries=await Promise.allSettled(publicAccountQueries.map(sql=>executePrivateSql(sql+` AND f.id IN (${placeholders})`,unique).then(sqlRows)));
 // Prefer published personal identity and profile link; otherwise use another already-public personal attribution.
 for(const result of queries)if(result.status==='fulfilled')for(const row of result.value){
  if(row.producer_id&&publicName(row.publisher_name)&&!map.has(row.producer_id))map.set(row.producer_id,{name:row.publisher_name.trim(),profileId:producerId(row.profile_id)?row.profile_id:null,hasPhoto:false});
 }
 // A single currently eligible public business is a safe account attribution; never pick one of multiple businesses arbitrarily.
 const remaining=unique.filter(id=>!map.has(id));
 if(remaining.length){
  const business=await Promise.allSettled(industryPublisherBusinessQueries().map(sql=>executePrivateSql(sql+` AND f.id IN (${remaining.map(()=>'?').join(',')})`,remaining).then(sqlRows)));
  const groups=new Map<string,Map<string,string>>();
  for(const result of business)if(result.status==='fulfilled')for(const r of result.value)if(r.producer_id&&r.publisher_key&&publicName(r.publisher_name)){
   const group=groups.get(r.producer_id)??new Map<string,string>();group.set(r.publisher_key,r.publisher_name.trim());groups.set(r.producer_id,group);
  }
  for(const [id,group] of groups)if(group.size===1)map.set(id,{name:[...group.values()][0],profileId:null,hasPhoto:false});
 }
 // Same existing photo consent used in Talent & Projects. Never render a private login-provider avatar.
 const personalIds=unique.filter(id=>map.get(id)&&queries.some(q=>q.status==='fulfilled'&&q.value.some(r=>r.producer_id===id&&publicName(r.publisher_name))));
 if(personalIds.length)try{
  const photos=sqlRows(await executePrivateSql(`SELECT f.id AS producer_id FROM industry_producers f JOIN fpp_visitor_settings s ON s.user_id=f.owner_id
   WHERE f.status='basic' AND f.verified_at IS NOT NULL AND ${visiblePhoto} AND json_extract(s.preferences,'$.photo')<>'' AND f.id IN (${personalIds.map(()=>'?').join(',')})`,personalIds));
  for(const r of photos){const identity=map.get(r.producer_id??'');if(identity)identity.hasPhoto=true;}
 }catch{}
 return map;
}
export async function getIndustryPublisherPhoto(id:string){
 if(!producerId(id)||(await industryPublishers([id])).get(id)?.hasPhoto!==true)return null;
 const rows=sqlRows(await executePrivateSql(`SELECT json_extract(s.preferences,'$.photo') AS photo FROM industry_producers f JOIN fpp_visitor_settings s ON s.user_id=f.owner_id WHERE f.id=? AND f.status='basic' AND f.verified_at IS NOT NULL AND ${visiblePhoto} AND json_extract(s.preferences,'$.photo')<>''`,[id]));
 return rows[0]?.photo??null;
}
export async function industryPublisherNames(ids:string[]){
 const identities=await industryPublishers(ids);
 return new Map([...identities].map(([id,identity])=>[id,identity.name]));
}
export async function withIndustryPublishers<T extends Record<string,string|null>>(rows:T[]){
 const identities=await industryPublishers(rows.map(r=>r.producer_id??''));
 return rows.map(row=>{const identity=identities.get(row.producer_id??'');return {...row,publisher_name:identity?.name??null,publisher_profile_id:identity?.profileId??null,publisher_has_photo:identity?.hasPhoto?'1':'0'};});
}
