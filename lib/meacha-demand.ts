import 'server-only';
import {randomUUID,createHash} from 'node:crypto';
import { executePrivateSql,sqlRows } from '@/lib/turso';
import { prepareFppCommunity } from '@/lib/fpp-community';
import { detectDemand } from '@/lib/meacha-demand-rules';
import { getRestaurantDirectory,getSavedMenu,prepareRestaurantDatabase } from '@/lib/restaurant-data';

let demandPreparation:Promise<void>|undefined;
export function prepareMeachaDemand(){
 demandPreparation??=prepareDemandTables().catch(error=>{demandPreparation=undefined;throw error;});
 return demandPreparation;
}
async function prepareDemandTables(){
 await prepareFppCommunity();
 await executePrivateSql(`CREATE TABLE IF NOT EXISTS meacha_demand_signals (
  post_id TEXT PRIMARY KEY, item_id TEXT NOT NULL, category TEXT NOT NULL,
  country TEXT NOT NULL, city TEXT NOT NULL,
  signal_kind TEXT NOT NULL CHECK(signal_kind IN ('no_matching_offer','catalogue_gap')),
  observed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK(review_status IN ('pending','validated','rejected')),
  review_note TEXT, reviewed_at TEXT, review_revision TEXT, withdrawn_at TEXT, guard_key TEXT, review_method TEXT
 )`);
 const columns=()=>executePrivateSql('PRAGMA table_info(meacha_demand_signals)').then(sqlRows);
 const initial=await columns();
 for(const [name,definition] of [['review_status',"TEXT NOT NULL DEFAULT 'pending' CHECK(review_status IN ('pending','validated','rejected'))"],['review_note','TEXT'],['reviewed_at','TEXT'],['review_revision','TEXT'],['withdrawn_at','TEXT'],['guard_key','TEXT'],['review_method','TEXT']] as const){
  if(initial.some(c=>c.name===name))continue;
  try{await executePrivateSql('ALTER TABLE meacha_demand_signals ADD COLUMN '+name+' '+definition);}catch(error){if(!(await columns()).some(c=>c.name===name))throw error;}
 }
 await executePrivateSql('CREATE INDEX IF NOT EXISTS meacha_demand_by_location ON meacha_demand_signals(country,city,item_id,observed_at)');
 await executePrivateSql("CREATE TABLE IF NOT EXISTS meacha_demand_cooldowns (guard_key TEXT PRIMARY KEY, blocked_until TEXT NOT NULL)");
 // A minimal pseudonymous rate-limit token survives permanent deletion for 30 days, not the research record.
 await executePrivateSql(`CREATE TRIGGER IF NOT EXISTS meacha_demand_guard_delete BEFORE DELETE ON meacha_demand_signals
 WHEN OLD.guard_key IS NOT NULL AND OLD.withdrawn_at IS NULL
 BEGIN INSERT INTO meacha_demand_cooldowns(guard_key,blocked_until) VALUES(OLD.guard_key,datetime('now','+30 days'))
 ON CONFLICT(guard_key) DO UPDATE SET blocked_until=MAX(blocked_until,excluded.blocked_until); END`);
 await executePrivateSql(`CREATE TRIGGER IF NOT EXISTS meacha_demand_guard_withdraw AFTER UPDATE OF withdrawn_at ON meacha_demand_signals
 WHEN OLD.withdrawn_at IS NULL AND NEW.withdrawn_at IS NOT NULL AND NEW.guard_key IS NOT NULL
 BEGIN INSERT INTO meacha_demand_cooldowns(guard_key,blocked_until) VALUES(NEW.guard_key,datetime('now','+30 days'))
 ON CONFLICT(guard_key) DO UPDATE SET blocked_until=MAX(blocked_until,excluded.blocked_until); END`);
 await executePrivateSql("DELETE FROM meacha_demand_cooldowns WHERE blocked_until<=datetime('now')");

}
export async function ownDemandPost(postId:string,userId:string){
 await prepareFppCommunity();
 return sqlRows(await executePrivateSql("SELECT id,title,body FROM fpp_posts WHERE id=? AND user_id=? AND status='published' AND COALESCE(restaurant_id,'')='' LIMIT 1",[postId,userId]))[0]??null;
}
export async function checkDemand(post:Record<string,string|null>){
 const candidate=detectDemand(post.title??'',post.body??'');
 if(!candidate)return null;
 const {item,city}=candidate;
 if(item.id!=='affordable-meal')return {...candidate,kind:'catalogue_gap' as const};
 try{
  const directory=await getRestaurantDirectory();
  if(directory.unavailable)return {...candidate,kind:'unavailable' as const};
  await prepareRestaurantDatabase();
  const restaurants=directory.restaurants.filter(r=>r.status==='verified'&&r.profilePlan==='pro'&&r.ownerId!=='demo'&&r.country===city.country&&r.city===city.id);
  const menus=await Promise.all(restaurants.map(r=>getSavedMenu(r.id,true)));
  const matched=menus.some(items=>items.some(i=>i.category==='mains'&&i.availability==='available'&&i.offerPrice!=null&&Number(i.offerPrice)<Number(i.price)));
  return {...candidate,kind:matched?'matched' as const:'no_matching_offer' as const};
 }catch{return {...candidate,kind:'unavailable' as const};}
}
export async function ownDemandSignal(postId:string,userId:string){
 await prepareMeachaDemand();
 return sqlRows(await executePrivateSql("SELECT d.signal_kind,d.observed_at,d.withdrawn_at,d.review_status,d.review_method FROM meacha_demand_signals d JOIN fpp_posts p ON p.id=d.post_id WHERE d.post_id=? AND p.user_id=? AND p.status='published'",[postId,userId]))[0]??null;
}
const guardKey=(userId:string,item:string,country:string,city:string)=>createHash('sha256').update(JSON.stringify(['meacha-demand-v1',userId,item,country,city])).digest('hex');
export async function recordDemand(postId:string,userId:string){
 const post=await ownDemandPost(postId,userId);
 if(!post)return 'denied';
 const signal=await checkDemand(post);
 if(!signal||signal.kind==='unavailable'||signal.kind==='matched')return signal?.kind??'unsupported';
 await prepareMeachaDemand();
 const key=guardKey(userId,signal.item.id,signal.city.country,signal.city.id);
 await executePrivateSql("DELETE FROM meacha_demand_cooldowns WHERE blocked_until<=datetime('now')");
 const result=await executePrivateSql(`INSERT INTO meacha_demand_signals(post_id,item_id,category,country,city,signal_kind,review_revision,guard_key,review_status,review_method,reviewed_at)
 SELECT p.id,?,?,?,?,?,?,?,'validated','automatic',CURRENT_TIMESTAMP FROM fpp_posts p WHERE p.id=? AND p.user_id=? AND p.status='published' AND COALESCE(p.restaurant_id,'')='' AND p.title=? AND p.body=?
 AND NOT EXISTS(SELECT 1 FROM meacha_demand_cooldowns c WHERE c.guard_key=? AND c.blocked_until>datetime('now'))
 AND NOT EXISTS(SELECT 1 FROM meacha_demand_signals d JOIN fpp_posts prev ON prev.id=d.post_id WHERE prev.user_id=p.user_id AND d.item_id=? AND d.country=? AND d.city=? AND d.withdrawn_at IS NULL AND d.observed_at>=datetime('now','-30 days'))
 ON CONFLICT(post_id) DO NOTHING`,[signal.item.id,signal.item.category,signal.city.country,signal.city.id,signal.kind,randomUUID(),key,postId,userId,post.title,post.body,key,signal.item.id,signal.city.country,signal.city.id]);
 if(result.affected_row_count===1)return 'saved';
 return await ownDemandSignal(postId,userId)?'already':'duplicate';
}
async function prepareOwnerGuard(postId:string,userId:string){
 await prepareMeachaDemand();
 const row=sqlRows(await executePrivateSql("SELECT d.item_id,d.country,d.city FROM meacha_demand_signals d JOIN fpp_posts p ON p.id=d.post_id WHERE d.post_id=? AND p.user_id=?",[postId,userId]))[0];
 if(!row||!row.item_id||!row.country||!row.city)return false;
 await executePrivateSql("UPDATE meacha_demand_signals SET guard_key=? WHERE post_id=? AND EXISTS(SELECT 1 FROM fpp_posts p WHERE p.id=meacha_demand_signals.post_id AND p.user_id=?)",[guardKey(userId,row.item_id,row.country,row.city),postId,userId]);
 return true;
}
export async function withdrawDemand(postId:string,userId:string){
 if(!await prepareOwnerGuard(postId,userId))return false;
 const r=await executePrivateSql("UPDATE meacha_demand_signals SET withdrawn_at=CURRENT_TIMESTAMP,observed_at='1970-01-01 00:00:00',review_note=NULL,reviewed_at=NULL,review_method=NULL,review_revision=? WHERE post_id=? AND withdrawn_at IS NULL AND EXISTS (SELECT 1 FROM fpp_posts p WHERE p.id=meacha_demand_signals.post_id AND p.user_id=?)",[randomUUID(),postId,userId]);
 return r.affected_row_count===1;
}
export async function deleteDemand(postId:string,userId:string,title:string){
 if(!await prepareOwnerGuard(postId,userId))return false;
 const r=await executePrivateSql("DELETE FROM meacha_demand_signals WHERE post_id=? AND EXISTS (SELECT 1 FROM fpp_posts p WHERE p.id=meacha_demand_signals.post_id AND p.user_id=? AND p.title=?)",[postId,userId,title]);
 return r.affected_row_count===1;
}
// MP02: review only active, consented observations. Status is independent of signal kind.
const activeDemand="p.status='published' AND d.withdrawn_at IS NULL AND d.observed_at>=datetime('now','-30 days')";
export async function privateDemandSummary(){
 await prepareMeachaDemand();
 return sqlRows(await executePrivateSql(`SELECT d.item_id,d.category,d.country,d.city,d.signal_kind,
 COUNT(DISTINCT p.user_id) AS customers, COUNT(*) AS posts,
 COUNT(DISTINCT CASE WHEN d.review_status='validated' THEN p.user_id END) AS validated_customers,
 SUM(CASE WHEN d.review_status='validated' THEN 1 ELSE 0 END) AS validated_posts,
 SUM(CASE WHEN d.review_status='validated' AND d.review_method='automatic' THEN 1 ELSE 0 END) AS automatic_posts,
 SUM(CASE WHEN d.review_status='pending' THEN 1 ELSE 0 END) AS pending_posts,
 SUM(CASE WHEN d.review_status='rejected' THEN 1 ELSE 0 END) AS rejected_posts
 FROM meacha_demand_signals d JOIN fpp_posts p ON p.id=d.post_id WHERE ${activeDemand}
 GROUP BY d.item_id,d.category,d.country,d.city,d.signal_kind ORDER BY customers DESC,d.item_id LIMIT 200`));
}
export async function privateDemandReviewQueue(){
 await prepareMeachaDemand();
 // Old MP01 previews may still create records without a revision; assign one before review.
 await executePrivateSql("UPDATE meacha_demand_signals SET review_revision=lower(hex(randomblob(16))) WHERE review_revision IS NULL");
 return sqlRows(await executePrivateSql(`SELECT d.post_id,d.item_id,d.country,d.city,d.signal_kind,d.observed_at,d.review_status,d.review_note,d.reviewed_at,d.review_revision,d.review_method
 FROM meacha_demand_signals d JOIN fpp_posts p ON p.id=d.post_id WHERE ${activeDemand}
 ORDER BY CASE d.review_status WHEN 'pending' THEN 0 ELSE 1 END,d.observed_at DESC,d.post_id LIMIT 200`));
}
export async function decideDemandSignal(id:string,revision:string,status:'validated'|'rejected'|'pending',note:string){
 await prepareMeachaDemand();
 const result=await executePrivateSql(`UPDATE meacha_demand_signals SET review_status=?,review_note=?,reviewed_at=CURRENT_TIMESTAMP,review_revision=?,review_method='staff'
 WHERE post_id=? AND review_revision=? AND withdrawn_at IS NULL AND review_status<>? AND observed_at>=datetime('now','-30 days')
 AND EXISTS(SELECT 1 FROM fpp_posts p WHERE p.id=meacha_demand_signals.post_id AND p.status='published')`,[status,note,randomUUID(),id,revision,status]);
 return result.affected_row_count===1;
}

// MP03: only banded, thresholded, validated signals for Angola leave staff scope.
export const demandOpportunityThreshold=5;
export async function demandOpportunities(){
 await prepareMeachaDemand();
 return sqlRows(await executePrivateSql(`SELECT d.item_id,d.country,d.city,d.signal_kind,
 CASE WHEN COUNT(DISTINCT p.user_id)>=20 THEN '20+'
 WHEN COUNT(DISTINCT p.user_id)>=10 THEN '10–19' ELSE '5–9' END AS interest_band
 FROM meacha_demand_signals d JOIN fpp_posts p ON p.id=d.post_id
 WHERE ${activeDemand} AND d.review_status='validated' AND d.country='AO'
 AND COALESCE(p.restaurant_id,'')='' AND p.user_id IS NOT NULL AND p.user_id<>''
 GROUP BY d.item_id,d.country,d.city,d.signal_kind
 HAVING COUNT(DISTINCT p.user_id)>=CAST(? AS INTEGER)
 ORDER BY d.city,d.item_id,d.signal_kind LIMIT 200`,[String(demandOpportunityThreshold)]));
}
