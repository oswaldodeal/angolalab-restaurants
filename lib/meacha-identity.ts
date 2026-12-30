import 'server-only';
import {cookies} from 'next/headers';
import {currentUser} from '@clerk/nextjs/server';
import {getProfessionalProfile} from '@/lib/professional-profile';
import {getFppVisitorSettings} from '@/lib/fpp-visitor-storage';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {activeProfileKey,decodeProfilePreference,identityCookie,type MeAchaBusinessChoice,type MeAchaBusinessKind,type MeAchaIdentity} from '@/lib/meacha-identity-policy';

const ownershipQueries:Record<MeAchaBusinessKind,string>={
 restaurant:"SELECT DISTINCT l.id,l.name FROM restaurant_owners o JOIN restaurant_listings l ON l.id=o.restaurant_id WHERE o.clerk_user_id=? ORDER BY l.name,l.id LIMIT 100",
 travel:"SELECT id,agency_name AS name FROM travel_agency_submissions WHERE owner_id=? ORDER BY agency_name,id LIMIT 100",
 accommodation:"SELECT id,accommodation_name AS name FROM accommodation_submissions WHERE owner_id=? ORDER BY accommodation_name,id LIMIT 100",
 bank:"SELECT id,legal_name AS name FROM bank_institutions_v1 WHERE owner_id=? ORDER BY legal_name,id LIMIT 100",
 industry:"SELECT id,name FROM industry_producers WHERE owner_id=? ORDER BY name,id LIMIT 100",
};
export async function ownedMeAchaBusinesses(userId:string):Promise<MeAchaBusinessChoice[]|null>{
 try{
  const groups=await Promise.all((Object.keys(ownershipQueries) as MeAchaBusinessKind[]).map(async kind=>{
   const rows=sqlRows(await executePrivateSql(ownershipQueries[kind],[userId]));
   return rows.flatMap(row=>row.id&&row.name?.trim()?[{id:row.id,kind,name:row.name.trim(),key:kind+':'+row.id}]:[]);
  }));
  return groups.flat();
 }catch{return null;}
}
async function ownedBusinessLogo(userId:string,business:MeAchaBusinessChoice):Promise<string>{
 const logoQuery=business.kind==='restaurant'?"SELECT g.photo_url AS photo FROM restaurant_logos g JOIN restaurant_owners o ON o.restaurant_id=g.restaurant_id WHERE g.restaurant_id=? AND o.clerk_user_id=? LIMIT 1":
 business.kind==='travel'?"SELECT logo_image AS photo FROM travel_agency_submissions WHERE id=? AND owner_id=? LIMIT 1":
 business.kind==='accommodation'?"SELECT logo_image AS photo FROM accommodation_submissions WHERE id=? AND owner_id=? LIMIT 1":null;
 if(!logoQuery)return '';
 try{return sqlRows(await executePrivateSql(logoQuery,[business.id,userId]))[0]?.photo?.trim()||'';}catch{return '';}
}
export async function readMeAchaProfile(userId:string){
 const [profile,settings,account,businesses,jar]=await Promise.all([getProfessionalProfile(userId).catch(()=>null),getFppVisitorSettings(userId).catch(()=>null),currentUser().catch(()=>null),ownedMeAchaBusinesses(userId),cookies()]);
 const personal:MeAchaIdentity={name:[profile?.displayName,account?.fullName,account?.username].map(name=>name?.trim()).find(name=>name&&!name.includes('@'))||'',photo:settings?.photo||account?.imageUrl||'',business:false};
 const activeKey=activeProfileKey(userId,decodeProfilePreference(jar.get(identityCookie)?.value),businesses);
 const business=businesses?.find(b=>b.key===activeKey);
 const identity:MeAchaIdentity=business?{name:business.name,photo:await ownedBusinessLogo(userId,business),business:true}:personal;
 return {identity,personal,businesses,activeKey};
}
export async function readMeAchaIdentity(userId:string):Promise<MeAchaIdentity>{return (await readMeAchaProfile(userId)).identity;}
