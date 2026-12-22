import 'server-only';
import { prepareIndustryProducers } from '@/lib/industry-producers';
import { executePrivateSql,sqlRows } from '@/lib/turso';

export async function prepareIndustryFollows(){
 await prepareIndustryProducers();
 await executePrivateSql(`CREATE TABLE IF NOT EXISTS industry_producer_follows (
  user_id TEXT NOT NULL, producer_id TEXT NOT NULL, created_at TEXT NOT NULL,
  PRIMARY KEY(user_id,producer_id), FOREIGN KEY(producer_id) REFERENCES industry_producers(id)
 )`);
}
// Only this account's relationships; names are hidden when the underlying profile is not public.
export async function followedIndustryProducers(userId:string){
 await prepareIndustryFollows();
 return sqlRows(await executePrivateSql(`SELECT f.producer_id,
  CASE WHEN p.status='basic' THEN p.name END AS producer_name,
  CASE WHEN p.status='basic' THEN p.province END AS province,
  CASE WHEN p.status='basic' AND p.verified_at IS NOT NULL AND pr.status='active' THEN '1' ELSE '0' END AS pro_active
  FROM industry_producer_follows f LEFT JOIN industry_producers p ON p.id=f.producer_id
  LEFT JOIN industry_producer_pro pr ON pr.producer_id=p.id AND pr.producer_verified_at=p.verified_at
  WHERE f.user_id=? ORDER BY producer_name,f.producer_id`,[userId]));
}
