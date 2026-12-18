import 'server-only';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import { prepareAccommodations } from '@/lib/accommodations';

export async function prepareAccommodationOffers() {
  await prepareAccommodations();
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS accommodation_offers (
    id TEXT PRIMARY KEY, accommodation_id TEXT NOT NULL, pro_at TEXT NOT NULL,
    title TEXT NOT NULL, price_minor TEXT NOT NULL, currency TEXT NOT NULL,
    expiry_date TEXT NOT NULL, conditions TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','revoked')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, withdrawn_at TEXT, review_note TEXT, reviewed_at TEXT
  )`);
}
const eligible = "a.status='basic' AND a.verified_at IS NOT NULL AND a.pro_at IS NOT NULL AND a.pro_at=o.pro_at";
const active = "o.withdrawn_at IS NULL AND o.expiry_date>=date('now')";
const lifecycle = `CASE WHEN o.withdrawn_at IS NOT NULL THEN 'withdrawn' WHEN o.status IN ('pending','approved') AND o.expiry_date<date('now') THEN 'expired' WHEN o.status IN ('pending','approved') AND NOT COALESCE((${eligible}),0) THEN 'inactive' ELSE o.status END AS lifecycle_status`;
export async function publicAccommodationOffers(id?:string,city?:{id:string;country:string}) {
  await prepareAccommodationOffers();
  return sqlRows(await executePrivateSql(`SELECT o.id,o.accommodation_id,o.title,o.price_minor,o.currency,o.expiry_date,o.conditions,a.accommodation_name,a.city,a.country,CASE WHEN a.cover_image IS NOT NULL THEN '1' ELSE '0' END AS has_cover FROM accommodation_offers o JOIN accommodation_submissions a ON a.id=o.accommodation_id WHERE o.status='approved' AND ${active} AND ${eligible}`+(id?' AND a.id=?':'')+(city?' AND a.city=? AND a.country=?':'')+" ORDER BY o.expiry_date,o.id LIMIT 200",[...(id?[id]:[]),...(city?[city.id,city.country]:[])]));
}
export async function ownerAccommodationOffers(id:string,userId:string) {
  await prepareAccommodationOffers();
  return sqlRows(await executePrivateSql(`SELECT o.*,${lifecycle} FROM accommodation_offers o JOIN accommodation_submissions a ON a.id=o.accommodation_id WHERE a.id=? AND a.owner_id=? ORDER BY o.created_at DESC LIMIT 100`,[id,userId]));
}
export async function staffAccommodationOffers() {
  await prepareAccommodationOffers();
  return sqlRows(await executePrivateSql(`SELECT o.*,a.accommodation_name,${lifecycle} FROM accommodation_offers o JOIN accommodation_submissions a ON a.id=o.accommodation_id ORDER BY CASE o.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,o.created_at DESC LIMIT 200`));
}
export async function decideAccommodationOffer(id:string,decision:'approve'|'reject'|'revoke',note:string) {
  await prepareAccommodationOffers();
  const result=await executePrivateSql(`UPDATE accommodation_offers SET status=?,review_note=?,reviewed_at=CURRENT_TIMESTAMP WHERE id=? AND status=?`+(decision==='approve'?` AND withdrawn_at IS NULL AND expiry_date>=date('now') AND EXISTS (SELECT 1 FROM accommodation_submissions a WHERE a.id=accommodation_offers.accommodation_id AND a.status='basic' AND a.verified_at IS NOT NULL AND a.pro_at=accommodation_offers.pro_at)`:decision==='reject'?' AND withdrawn_at IS NULL':''),[decision==='approve'?'approved':decision==='reject'?'rejected':'revoked',note,id,decision==='revoke'?'approved':'pending']);
  return result.affected_row_count===1;
}
