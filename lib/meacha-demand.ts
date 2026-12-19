import 'server-only';
import {randomUUID} from 'node:crypto';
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
  review_note TEXT, reviewed_at TEXT, review_revision TEXT
 )`);
 const columns=()=>executePrivateSql('PRAGMA table_info(meacha_demand_signals)').then(sqlRows);
 const initial=await columns();
 for(const [name,definition] of [['review_status',"TEXT NOT NULL DEFAULT 'pending' CHECK(review_status IN ('pending','validated','rejected'))"],['review_note','TEXT'],['reviewed_at','TEXT'],['review_revision','TEXT']] as const){
  if(initial.some(c=>c.name===name))continue;
  try{await executePrivateSql('ALTER TABLE meacha_demand_signals ADD COLUMN '+name+' '+definition);}catch(error){if(!(await columns()).some(c=>c.name===name))throw error;}
 }
 await executePrivateSql('CREATE INDEX IF NOT EXISTS meacha_demand_by_location ON meacha_demand_signals(country,city,item_id,observed_at)');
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
 return sqlRows(await executePrivateSql("SELECT d.signal_kind,d.observed_at FROM meacha_demand_signals d JOIN fpp_posts p ON p.id=d.post_id WHERE d.post_id=? AND p.user_id=? AND p.status='published'",[postId,userId]))[0]??null;
}
export async function recordDemand(postId:string,userId:string){
 const post=await ownDemandPost(postId,userId);
 if(!post)return 'denied';
 const signal=await checkDemand(post);
 if(!signal||signal.kind==='unavailable'||signal.kind==='matched')return signal?.kind??'unsupported';
 await prepareMeachaDemand();
 const result=await executePrivateSql("INSERT INTO meacha_demand_signals(post_id,item_id,category,country,city,signal_kind,review_revision) SELECT id,?,?,?,?,?,? FROM fpp_posts WHERE id=? AND user_id=? AND status='published' AND COALESCE(restaurant_id,'')='' AND title=? AND body=? ON CONFLICT(post_id) DO NOTHING",[signal.item.id,signal.item.category,signal.city.country,signal.city.id,signal.kind,randomUUID(),postId,userId,post.title,post.body]);
 if(result.affected_row_count===1)return 'saved';
 return await ownDemandSignal(postId,userId)?'already':'denied';
}
export async function withdrawDemand(postId:string,userId:string){
 await prepareMeachaDemand();
 const r=await executePrivateSql("DELETE FROM meacha_demand_signals WHERE post_id=? AND EXISTS (SELECT 1 FROM fpp_posts p WHERE p.id=meacha_demand_signals.post_id AND p.user_id=?)",[postId,userId]);
 return r.affected_row_count===1;
}
// MP02: review only active, consented observations. Status is independent of signal kind.
const activeDemand="p.status='published' AND d.observed_at>=datetime('now','-30 days')";
export async function privateDemandSummary(){
 await prepareMeachaDemand();
 return sqlRows(await executePrivateSql(`SELECT d.item_id,d.category,d.country,d.city,d.signal_kind,
 COUNT(DISTINCT p.user_id) AS customers, COUNT(*) AS posts,
 COUNT(DISTINCT CASE WHEN d.review_status='validated' THEN p.user_id END) AS validated_customers,
 SUM(CASE WHEN d.review_status='validated' THEN 1 ELSE 0 END) AS validated_posts,
 SUM(CASE WHEN d.review_status='pending' THEN 1 ELSE 0 END) AS pending_posts,
 SUM(CASE WHEN d.review_status='rejected' THEN 1 ELSE 0 END) AS rejected_posts
 FROM meacha_demand_signals d JOIN fpp_posts p ON p.id=d.post_id WHERE ${activeDemand}
 GROUP BY d.item_id,d.category,d.country,d.city,d.signal_kind ORDER BY customers DESC,d.item_id LIMIT 200`));
}
export async function privateDemandReviewQueue(){
 await prepareMeachaDemand();
 // Old MP01 previews may still create records without a revision; assign one before review.
 await executePrivateSql("UPDATE meacha_demand_signals SET review_revision=lower(hex(randomblob(16))) WHERE review_revision IS NULL");
 return sqlRows(await executePrivateSql(`SELECT d.post_id,d.item_id,d.country,d.city,d.signal_kind,d.observed_at,d.review_status,d.review_note,d.reviewed_at,d.review_revision
 FROM meacha_demand_signals d JOIN fpp_posts p ON p.id=d.post_id WHERE ${activeDemand}
 ORDER BY CASE d.review_status WHEN 'pending' THEN 0 ELSE 1 END,d.observed_at DESC,d.post_id LIMIT 200`));
}
export async function decideDemandSignal(id:string,revision:string,status:'validated'|'rejected'|'pending',note:string){
 await prepareMeachaDemand();
 const result=await executePrivateSql(`UPDATE meacha_demand_signals SET review_status=?,review_note=?,reviewed_at=CURRENT_TIMESTAMP,review_revision=?
 WHERE post_id=? AND review_revision=? AND review_status<>? AND observed_at>=datetime('now','-30 days')
 AND EXISTS(SELECT 1 FROM fpp_posts p WHERE p.id=meacha_demand_signals.post_id AND p.status='published')`,[status,note,randomUUID(),id,revision,status]);
 return result.affected_row_count===1;
}
