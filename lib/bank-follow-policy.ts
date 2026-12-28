import {activeServiceWhere} from './bank-service-policy';
export function bankFollowSql(blocked:string){return `INSERT INTO community_business_follows(user_id,business_type,business_id)
 SELECT ?,'bank',b.id FROM bank_institutions_v1 b WHERE b.id=? AND b.owner_id<>? AND b.status IN ('verified','pro') AND NOT (${blocked})
 ON CONFLICT(user_id,business_type,business_id) DO UPDATE SET business_id=excluded.business_id`;}
export const bankUnfollowSql="DELETE FROM community_business_follows WHERE user_id=? AND business_type='bank' AND business_id=?";
export const bankFollowStateSql="SELECT b.owner_id=? AS own,EXISTS(SELECT 1 FROM community_business_follows f WHERE f.user_id=? AND f.business_type='bank' AND f.business_id=b.id) AS following FROM bank_institutions_v1 b WHERE b.id=? AND b.status IN ('verified','pro')";
export const followedBanksSql=`SELECT f.business_id AS id,CASE WHEN b.status IN ('verified','pro') THEN b.legal_name END AS legal_name,
 CASE WHEN b.status IN ('verified','pro') THEN b.city END AS city,CASE WHEN b.status IN ('verified','pro') THEN b.country END AS country,
 CASE WHEN b.status IN ('verified','pro') THEN '1' ELSE '0' END AS active
 FROM community_business_follows f LEFT JOIN bank_institutions_v1 b ON b.id=f.business_id
 WHERE f.user_id=? AND f.business_type='bank' ORDER BY f.created_at DESC,f.business_id`;
export const followedBankOffersSql=`SELECT s.id,s.bank_id,s.category,s.title,s.description,s.offer,s.fees,s.eligibility,s.conditions,s.starts_on,s.expires_on,s.language,b.legal_name,b.city,b.country
 FROM bank_services_v1 s JOIN bank_institutions_v1 b ON b.id=s.bank_id JOIN community_business_follows f ON f.business_id=b.id AND f.business_type='bank'
 WHERE f.user_id=? AND ${activeServiceWhere}`;
