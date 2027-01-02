import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import type {TalentRow} from '@/lib/talent-projects';

// The same eligibility and current hiring status used by existing recruitment channels.
const providers = {
 restaurant:{from:"restaurant_listings l JOIN restaurant_owners o ON o.restaurant_id=l.id JOIN restaurant_verified_contacts v ON v.id=l.id JOIN restaurant_pro_plans p ON p.id=l.id LEFT JOIN restaurant_employment_status e ON e.restaurant_id=l.id",id:'l.id',name:'l.name',owner:'o.clerk_user_id',eligible:"v.is_active=1 AND v.verified_at<>'' AND v.public_address<>'' AND v.public_phone<>'' AND p.profile_tier='pro'",hiring:"e.status='hiring'"},
 agency:{from:'travel_agency_submissions l',id:'l.id',name:'l.agency_name',owner:'l.owner_id',eligible:"l.status='basic' AND l.verified_at IS NOT NULL AND l.pro_at IS NOT NULL",hiring:"l.employment_status='hiring'"},
 accommodation:{from:'accommodation_submissions l',id:'l.id',name:'l.accommodation_name',owner:'l.owner_id',eligible:"l.status='basic' AND l.verified_at IS NOT NULL AND l.pro_at IS NOT NULL",hiring:"l.employment_status='hiring'"},
 producer:{from:'industry_producers l JOIN industry_producer_pro pr ON pr.producer_id=l.id AND pr.producer_verified_at=l.verified_at LEFT JOIN industry_producer_employment e ON e.producer_id=l.id AND e.pro_request_id=pr.request_id',id:'l.id',name:'l.name',owner:'l.owner_id',eligible:"l.status='basic' AND l.verified_at IS NOT NULL AND pr.status='active'",hiring:"e.status='hiring'"},
} as const;
type Provider=keyof typeof providers;
export type TalentOrganisation={key:string;name:string};
export function parseTalentOrganisation(key:unknown){
 if(typeof key!=='string')return null;
 const match=/^(restaurant|agency|accommodation|producer):([a-zA-Z0-9-]{1,100})$/.exec(key);
 return match?{kind:match[1] as Provider,id:match[2]}:null;
}
export async function ownedTalentOrganisations(owner:string):Promise<TalentOrganisation[]>{
 const results=await Promise.all(Object.entries(providers).map(async ([kind,p])=>{
  try{
   const rows=sqlRows(await executePrivateSql(`SELECT ${p.id} AS id,${p.name} AS name FROM ${p.from} WHERE ${p.owner}=? AND ${p.eligible} LIMIT 100`,[owner]));
   return rows.filter(r=>r.id&&r.name).map(r=>({key:kind+':'+r.id,name:r.name!}));
  }catch{return [];}
 }));
 return results.flat();
}
export function talentOrganisationGuard(key:unknown,ownerColumn:'talent_projects.owner_id'|'industry_producers.owner_id'='talent_projects.owner_id'){
 const entry=parseTalentOrganisation(key);if(!entry)return null;
 const p=providers[entry.kind];
 return {sql:`EXISTS(SELECT 1 FROM ${p.from} WHERE ${p.id}=? AND ${p.owner}=${ownerColumn} AND ${p.eligible})`,id:entry.id};
}
// Query each provider independently: an unavailable optional business table must not hide other companies.
export function talentOrganisationDiscoveryGuards(){
 return Object.entries(providers).map(([kind,p])=>({
  kind,sql:`EXISTS(SELECT 1 FROM ${p.from} WHERE talent_projects.organisation_key=?||':'||${p.id} AND ${p.owner}=talent_projects.owner_id AND ${p.eligible})`
 }));
}
export async function withTalentOrganisations(rows:TalentRow[]):Promise<TalentRow[]>{
 const ids=rows.filter(r=>r.status==='published'&&parseTalentOrganisation(r.organisation_key)).map(r=>r.id!);
 if(!ids.length)return rows;
 const records=await Promise.all(Object.entries(providers).map(async ([kind,p])=>{
  try{
   return sqlRows(await executePrivateSql(`SELECT t.id,${p.name} AS organisation_name,${kind==='producer'?'l.sector':'NULL'} AS organisation_sector,CASE WHEN ${p.hiring} THEN '1' ELSE '0' END AS organisation_hiring FROM ${p.from} JOIN talent_projects t ON t.organisation_key=?||':'||${p.id} AND t.owner_id=${p.owner} WHERE t.status='published' AND ${p.eligible} AND t.id IN (${ids.map(()=>'?').join(',')})`,[kind,...ids]));
  }catch{return [];}
 }));
 const byId=new Map(records.flat().map(r=>[r.id,r]));
 return rows.map(r=>({...r,organisation_name:byId.get(r.id)?.organisation_name??null,organisation_sector:byId.get(r.id)?.organisation_sector??null,organisation_hiring:byId.get(r.id)?.organisation_hiring??'0'}));
}

export function industryPublisherBusinessQuery(key:unknown){
 const entry=parseTalentOrganisation(key);if(!entry)return null;
 const p=providers[entry.kind];
 return `SELECT a.producer_id,b.name AS publisher_name FROM industry_producer_publishers a
 JOIN industry_producers f ON f.id=a.producer_id AND f.owner_id=a.owner_id
 JOIN (SELECT ${p.id} AS id,${p.name} AS name,${p.owner} AS owner FROM ${p.from} WHERE ${p.eligible}) b ON a.publisher_key='${entry.kind}:'||b.id AND f.owner_id=b.owner
 WHERE f.status='basic' AND f.verified_at IS NOT NULL`;
}
