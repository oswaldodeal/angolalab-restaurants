import 'server-only';
import {withIndustryPublishers} from '@/lib/industry-publisher';
import { industryProductSearchKeys } from '@/lib/industry-product-labels';
import type { IndustryLanguage } from '@/lib/industry-sectors';
import { prepareIndustryFollows } from '@/lib/industry-follows';
import {industryProvinceSql,type IndustryProvinceFilter} from '@/lib/meacha-industry-regions';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import { prepareIndustryProducers, producerId, industryHiringSql } from '@/lib/industry-producers';

export type ProductRow = Record<string,string|null>;
export async function prepareIndustryProducts() {
  await prepareIndustryProducers();
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS industry_products (
    id TEXT PRIMARY KEY NOT NULL, producer_id TEXT NOT NULL,
    producer_verified_at TEXT NOT NULL, name TEXT NOT NULL,
    availability TEXT NOT NULL CHECK(availability IN ('forecast','available')),
    quantity REAL NOT NULL CHECK(quantity>0), unit TEXT NOT NULL CHECK(unit IN ('kg','tonne','unit','dozen','litre')),
    available_on TEXT NOT NULL, expires_on TEXT NOT NULL CHECK(expires_on>=available_on),
    price_aoa REAL CHECK(price_aoa>0),
    consent_at TEXT NOT NULL, created_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','withdrawn','revoked')),
    updated_at TEXT NOT NULL, review_note TEXT,
    FOREIGN KEY(producer_id) REFERENCES industry_producers(id)
  )`);
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS industry_product_photos (
    product_id TEXT PRIMARY KEY NOT NULL,
    photo_id TEXT NOT NULL UNIQUE,
    mime TEXT NOT NULL CHECK(mime IN ('image/jpeg','image/png','image/webp')),
    data_base64 TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected','withdrawn')),
    submitted_at TEXT NOT NULL, updated_at TEXT NOT NULL,
    review_note TEXT, illustration_id TEXT,
    FOREIGN KEY(product_id) REFERENCES industry_products(id)
  )`);
  async function hasIllustration(){return sqlRows(await executePrivateSql('PRAGMA table_info(industry_product_photos)')).some(c=>c.name==='illustration_id');}
  if(!await hasIllustration()){
    try{await executePrivateSql('ALTER TABLE industry_product_photos ADD COLUMN illustration_id TEXT');}
    catch(error){if(!await hasIllustration())throw error;}
  }
  await executePrivateSql('CREATE INDEX IF NOT EXISTS industry_products_producer_status ON industry_products(producer_id,status,expires_on)');
}
const fields='i.id,i.producer_id,i.name,i.availability,i.quantity,i.unit,i.available_on,i.expires_on,i.price_aoa,i.status,i.created_at,i.updated_at';
const hiringField=`CASE WHEN ${industryHiringSql('p')} THEN '1' ELSE '0' END AS hiring`;
const current="p.status='basic' AND p.verified_at IS NOT NULL AND p.verified_at=i.producer_verified_at";
export async function publicProducts(id:string) {
  if(!producerId(id)) return [];
  await prepareIndustryProducts();
  return withIndustryPublishers(sqlRows(await executePrivateSql(`SELECT ${fields}, ${hiringField}, CASE WHEN ph.status='approved' THEN ph.photo_id END AS photo_id,CASE WHEN ph.status='approved' THEN ph.illustration_id END AS photo_illustration_id FROM industry_products i JOIN industry_producers p ON p.id=i.producer_id LEFT JOIN industry_product_photos ph ON ph.product_id=i.id WHERE p.id=? AND ${current} AND i.status='approved' AND i.expires_on>=? ORDER BY i.updated_at DESC,i.id LIMIT 100`,[id,new Date().toISOString().slice(0,10)])));
}
export async function ownerProducts(userId:string) {
  await prepareIndustryProducts();
  return sqlRows(await executePrivateSql(`SELECT ${fields},ph.photo_id,ph.illustration_id AS photo_illustration_id,ph.status AS photo_status,ph.updated_at AS photo_updated_at,p.name AS producer_name,p.sector,CASE WHEN ${current} THEN '1' ELSE '0' END AS producer_current FROM industry_products i JOIN industry_producers p ON p.id=i.producer_id LEFT JOIN industry_product_photos ph ON ph.product_id=i.id WHERE p.owner_id=? ORDER BY i.created_at DESC,i.id LIMIT 200`,[userId]));
}
export async function staffProducts() {
  await prepareIndustryProducts();
  return sqlRows(await executePrivateSql(`SELECT ${fields},ph.photo_id,ph.illustration_id AS photo_illustration_id,ph.status AS photo_status,ph.updated_at AS photo_updated_at,p.name AS producer_name,p.sector,p.province,p.municipality,i.review_note,i.consent_at,CASE WHEN ${current} THEN '1' ELSE '0' END AS producer_current FROM industry_products i JOIN industry_producers p ON p.id=i.producer_id LEFT JOIN industry_product_photos ph ON ph.product_id=i.id ORDER BY CASE WHEN i.status='pending' OR ph.status='pending' THEN 0 ELSE 1 END,i.created_at DESC,i.id LIMIT 200`));
}

/** Public catalogue foundation: a product/place group is not a stock or demand total.
 * Only approved, unexpired listings from the current verified producer are eligible.
 * Keep source names intact; case-insensitive grouping is exact, not semantic matching.
 */
const publicGroupGuard=`${current} AND i.status='approved' AND i.expires_on>=?`;
const productKey="lower(trim(i.name))";
const provinceKey="lower(trim(p.province))";
export const industryGroupPageSize=24;
export async function publicProductGroups(sector:string,query:string,region:string,page:number,language:IndustryLanguage='pt') {
  await prepareIndustryProducts();
  const today=new Date().toISOString().slice(0,10);
  const aliases=industryProductSearchKeys(query,language);
  const aliasFilter=aliases.length?' OR '+productKey+' IN ('+aliases.map(()=>'?').join(',')+')':'';
  return sqlRows(await executePrivateSql(`SELECT MIN(i.name) AS name, MIN(p.province) AS province,
    ${productKey} AS product_key,${provinceKey} AS province_key,COUNT(*) AS listing_count
    FROM industry_products i JOIN industry_producers p ON p.id=i.producer_id
    WHERE p.sector=? AND ${publicGroupGuard} AND (instr(${productKey},lower(trim(?)))>0${aliasFilter}) AND instr(${provinceKey},lower(trim(?)))>0
    GROUP BY ${productKey},${provinceKey} ORDER BY ${productKey},${provinceKey} LIMIT ? OFFSET ?`,
    [sector,today,query,...aliases,region,String(industryGroupPageSize+1),String((page-1)*industryGroupPageSize)]));
}
export async function publicRegionalProducts(sector:string,product:string,province:string,page:number,listing='') {
  await prepareIndustryProducts();
  const today=new Date().toISOString().slice(0,10);
  return withIndustryPublishers(sqlRows(await executePrivateSql(`SELECT ${fields},${hiringField},p.name AS producer_name,p.sector,p.province,p.municipality,p.address AS public_address,p.phone AS public_phone,
    CASE WHEN EXISTS (SELECT 1 FROM industry_producer_pro pr WHERE pr.producer_id=p.id AND pr.producer_verified_at=p.verified_at AND pr.status='active') THEN '1' ELSE '0' END AS pro_active,
    CASE WHEN ph.status='approved' THEN ph.photo_id END AS photo_id,CASE WHEN ph.status='approved' THEN ph.illustration_id END AS photo_illustration_id
    FROM industry_products i JOIN industry_producers p ON p.id=i.producer_id
    LEFT JOIN industry_product_photos ph ON ph.product_id=i.id
    WHERE p.sector=? AND ${publicGroupGuard} AND ${productKey}=lower(trim(?)) AND ${provinceKey}=lower(trim(?))
    ORDER BY CASE WHEN i.id=? THEN 0 ELSE 1 END,CASE WHEN i.availability='available' THEN 0 ELSE 1 END,i.updated_at DESC,i.id
    LIMIT ? OFFSET ?`,[sector,today,product,province,listing,String(industryGroupPageSize+1),String((page-1)*industryGroupPageSize)])));
}

/** MeAcha discovery requires the independently approved Pro tier on the same producer verification. */
export async function publicProIndustryProducts(city?:{country:string;pt:string;en:string},jobsOnly=false,province?:IndustryProvinceFilter) {
  const region=industryProvinceSql(province);
  if(city&&city.country!=='AO')return [];
  await prepareIndustryProducts();
  const today=new Date().toISOString().slice(0,10);
  return withIndustryPublishers(sqlRows(await executePrivateSql(`SELECT ${fields},${hiringField},p.name AS producer_name,p.sector,p.province,p.municipality,
    CASE WHEN ph.status='approved' THEN ph.photo_id END AS photo_id,CASE WHEN ph.status='approved' THEN ph.illustration_id END AS photo_illustration_id
    FROM industry_products i JOIN industry_producers p ON p.id=i.producer_id
    JOIN industry_producer_pro pr ON pr.producer_id=p.id AND pr.producer_verified_at=p.verified_at AND pr.status='active'
    LEFT JOIN industry_product_photos ph ON ph.product_id=i.id
    WHERE ${publicGroupGuard} ${jobsOnly?`AND ${industryHiringSql('p')}`:''} ${city?"AND lower(trim(p.municipality)) IN (lower(trim(?)),lower(trim(?)))":""}
    ${region.clause} ORDER BY i.updated_at DESC,i.id LIMIT 100`,[today,...(city?[city.pt,city.en]:[]),...region.params])));
}

export const followedIndustryPageSize=24;
// Filter in SQL before pagination; a followed producer is not limited by the public discovery cap.
export async function publicFollowedIndustryProducts(userId:string,city:{country:string;pt:string;en:string}|undefined,page:number,producer?:string,province?:IndustryProvinceFilter) {
 const region=industryProvinceSql(province);
 if(city&&city.country!=='AO')return [];
 await prepareIndustryFollows();
 await prepareIndustryProducts();
 const today=new Date().toISOString().slice(0,10);
 return withIndustryPublishers(sqlRows(await executePrivateSql(`SELECT ${fields},${hiringField},p.name AS producer_name,p.sector,p.province,p.municipality,
  CASE WHEN ph.status='approved' THEN ph.photo_id END AS photo_id,CASE WHEN ph.status='approved' THEN ph.illustration_id END AS photo_illustration_id
  FROM industry_producer_follows f JOIN industry_producers p ON p.id=f.producer_id
  JOIN industry_producer_pro pr ON pr.producer_id=p.id AND pr.producer_verified_at=p.verified_at AND pr.status='active'
  JOIN industry_products i ON i.producer_id=p.id
  LEFT JOIN industry_product_photos ph ON ph.product_id=i.id
  WHERE f.user_id=? AND ${publicGroupGuard}
  ${city?"AND lower(trim(p.municipality)) IN (lower(trim(?)),lower(trim(?)))":""}
  ${producer?"AND p.id=?":""} ${region.clause}
  ORDER BY i.updated_at DESC,i.id LIMIT ? OFFSET ?`,[userId,today,...(city?[city.pt,city.en]:[]),...(producer?[producer]:[]),...region.params,String(followedIndustryPageSize+1),String((page-1)*followedIndustryPageSize)])));
}
