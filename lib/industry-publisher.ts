import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {getProfessionalProfile} from '@/lib/professional-profile';
import {ownedTalentOrganisations,industryPublisherBusinessQuery,talentOrganisationGuard} from '@/lib/talent-organisations';
import {pilotContactBlocked} from '@/lib/pilot-access-blocks';
import {producerId} from '@/lib/industry-producers';

let ready:Promise<unknown>|undefined;
export function prepareIndustryPublishers(){
 ready??=executePrivateSql(`CREATE TABLE IF NOT EXISTS industry_producer_publishers (
  producer_id TEXT PRIMARY KEY NOT NULL REFERENCES industry_producers(id),
  owner_id TEXT NOT NULL, publisher_key TEXT NOT NULL, consent_at TEXT NOT NULL
 )`).catch(error=>{ready=undefined;throw error});
 return ready;
}
function publicName(name:unknown):name is string{return typeof name==='string'&&Boolean(name.trim())&&!name.includes('@');}
export async function industryPublisherChoices(owner:string){
 const [profile,businesses]=await Promise.all([getProfessionalProfile(owner).catch(()=>null),ownedTalentOrganisations(owner)]);
 return [...(publicName(profile?.displayName)?[{key:'personal',name:profile.displayName}]:[]),...businesses.filter(b=>publicName(b.name))];
}
export async function ownedIndustryPublisherSettings(owner:string){
 await prepareIndustryPublishers();
 return sqlRows(await executePrivateSql("SELECT a.producer_id,a.publisher_key FROM industry_producer_publishers a JOIN industry_producers f ON f.id=a.producer_id AND f.owner_id=a.owner_id WHERE a.owner_id=?",[owner]));
}
export async function saveIndustryPublisher(id:string,owner:string,key:string,verifiedKeys:string){
 await prepareIndustryPublishers();
 if(key===''){
  return (await executePrivateSql("DELETE FROM industry_producer_publishers WHERE producer_id=? AND owner_id=? AND EXISTS(SELECT 1 FROM industry_producers WHERE id=? AND owner_id=?)",[id,owner,id,owner])).affected_row_count===1;
 }
 if(key==='producer:'+id)return false;
 const personal=key==='personal';
 const guard=personal?null:talentOrganisationGuard(key,'industry_producers.owner_id');
 if(!personal&&!guard)return false;
 const eligible=personal?"EXISTS(SELECT 1 FROM professional_profiles p WHERE p.user_id=industry_producers.owner_id AND trim(p.display_name)<>'' AND instr(p.display_name,'@')=0)":guard!.sql;
 const result=await executePrivateSql(`INSERT INTO industry_producer_publishers(producer_id,owner_id,publisher_key,consent_at)
 SELECT id,owner_id,?,? FROM industry_producers WHERE id=? AND owner_id=? AND status='basic' AND verified_at IS NOT NULL AND NOT (${pilotContactBlocked}) AND ${eligible}
 ON CONFLICT(producer_id) DO UPDATE SET owner_id=excluded.owner_id,publisher_key=excluded.publisher_key,consent_at=excluded.consent_at`,[key,new Date().toISOString(),id,owner,verifiedKeys,...(guard?[guard.id]:[])]);
 return result.affected_row_count===1;
}
// Never reveal a private login, owner ID, or representative: only resolve an explicitly selected public identity.
export async function industryPublisherNames(ids:string[]){
 const unique=[...new Set(ids.filter(producerId))];if(!unique.length)return new Map<string,string>();
 try{
  await prepareIndustryPublishers();
  const placeholders=unique.map(()=>'?').join(',');
  const settings=sqlRows(await executePrivateSql(`SELECT a.publisher_key FROM industry_producer_publishers a JOIN industry_producers f ON f.id=a.producer_id AND f.owner_id=a.owner_id WHERE a.producer_id IN (${placeholders}) AND f.status='basic' AND f.verified_at IS NOT NULL`,unique));
  const queries=new Set<string>();
  for(const row of settings){
   if(row.publisher_key==='personal')queries.add("SELECT a.producer_id,p.display_name AS publisher_name FROM industry_producer_publishers a JOIN industry_producers f ON f.id=a.producer_id AND f.owner_id=a.owner_id JOIN professional_profiles p ON p.user_id=f.owner_id WHERE a.publisher_key='personal' AND f.status='basic' AND f.verified_at IS NOT NULL");
   else {const query=industryPublisherBusinessQuery(row.publisher_key);if(query)queries.add(query);}
  }
  const results=await Promise.allSettled([...queries].map(sql=>executePrivateSql(sql+` AND a.producer_id IN (${placeholders})`,unique).then(sqlRows)));
  const map=new Map<string,string>();
  for(const result of results)if(result.status==='fulfilled')for(const row of result.value)if(row.producer_id&&publicName(row.publisher_name))map.set(row.producer_id,row.publisher_name.trim());
  return map;
 }catch{return new Map<string,string>();}
}
export async function withIndustryPublishers<T extends Record<string,string|null>>(rows:T[]){
 const names=await industryPublisherNames(rows.map(r=>r.producer_id??''));
 return rows.map(row=>({...row,publisher_name:names.get(row.producer_id??'')??null}));
}
