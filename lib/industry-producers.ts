import 'server-only';
import { executePrivateSql, sqlRows } from '@/lib/turso';

export type ProducerRow = Record<string, string | null>;
export const producerId = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);

// Isolated from existing business tables. No payment or production records in IC02.
export async function prepareIndustryProducers() {
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS industry_producers (
    id TEXT PRIMARY KEY NOT NULL,
    owner_id TEXT NOT NULL,
    name TEXT NOT NULL COLLATE NOCASE,
    sector TEXT NOT NULL CHECK(sector IN ('agriculture','fisheries','poultry','livestock')),
    province TEXT NOT NULL COLLATE NOCASE,
    municipality TEXT NOT NULL COLLATE NOCASE,
    address TEXT NOT NULL COLLATE NOCASE,
    representative TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    consent_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','basic','rejected')),
    created_at TEXT NOT NULL,
    reviewed_at TEXT,
    review_note TEXT,
    verification_requested_at TEXT,
    verified_at TEXT,
    verification_reviewed_at TEXT,
    verification_note TEXT,
    UNIQUE(owner_id,name,sector,province,municipality,address)
  )`);
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS industry_producer_pro (
    producer_id TEXT PRIMARY KEY NOT NULL, producer_verified_at TEXT NOT NULL,
    request_id TEXT NOT NULL UNIQUE, status TEXT NOT NULL CHECK(status IN ('pending','active','declined','revoked','withdrawn')),
    requested_at TEXT NOT NULL, reviewed_at TEXT, review_note TEXT,
    FOREIGN KEY(producer_id) REFERENCES industry_producers(id)
  )`);
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS industry_producer_employment (
    producer_id TEXT PRIMARY KEY NOT NULL,
    pro_request_id TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('hiring','not-hiring')),
    updated_at TEXT NOT NULL,
    FOREIGN KEY(producer_id) REFERENCES industry_producers(id)
  )`);
}

/** A vacancy belongs to the currently active Pro approval, never a former approval. */
export function industryHiringSql(alias:'p'|'industry_producers') {
  return `EXISTS (SELECT 1 FROM industry_producer_employment e JOIN industry_producer_pro ep
    ON ep.producer_id=e.producer_id AND ep.request_id=e.pro_request_id
    WHERE e.producer_id=${alias}.id AND e.status='hiring'
    AND ep.status='active' AND ep.producer_verified_at=${alias}.verified_at
    AND ${alias}.status='basic' AND ${alias}.verified_at IS NOT NULL)`;
}

const currentPro="pr.producer_id=industry_producers.id AND pr.producer_verified_at=industry_producers.verified_at";
const publicFields = "id, name, sector, province, municipality, verified_at, CASE WHEN verified_at IS NOT NULL AND EXISTS (SELECT 1 FROM industry_producer_pro pr WHERE "+currentPro+" AND pr.status='active') THEN '1' ELSE '0' END AS pro_active";
const privatePro=",(SELECT pr.status FROM industry_producer_pro pr WHERE "+currentPro+") AS pro_status,(SELECT pr.request_id FROM industry_producer_pro pr WHERE "+currentPro+") AS pro_request_id";


export async function publicProducers(sector: string) {
  await prepareIndustryProducers();
  return sqlRows(await executePrivateSql("SELECT "+publicFields+" FROM industry_producers WHERE sector=? AND status='basic' ORDER BY name, id LIMIT 200", [sector]));
}
export async function publicProducer(sector: string, id: string) {
  if (!producerId(id)) return null;
  await prepareIndustryProducers();
  return sqlRows(await executePrivateSql("SELECT "+publicFields+", CASE WHEN "+industryHiringSql('industry_producers')+" THEN '1' ELSE '0' END AS hiring, CASE WHEN verified_at IS NOT NULL THEN address ELSE NULL END AS address, CASE WHEN verified_at IS NOT NULL THEN phone ELSE NULL END AS phone FROM industry_producers WHERE id=? AND sector=? AND status='basic' LIMIT 1", [id,sector]))[0] ?? null;
}
export async function ownerProducers(userId: string) {
  await prepareIndustryProducers();
  return sqlRows(await executePrivateSql(`SELECT id,name,sector,province,municipality,status,created_at,verification_requested_at,verified_at,verification_reviewed_at${privatePro},CASE WHEN ${industryHiringSql('industry_producers')} THEN '1' ELSE '0' END AS hiring FROM industry_producers WHERE owner_id=? ORDER BY created_at DESC,id LIMIT 100`,[userId]));
}
export async function staffProducers() {
  await prepareIndustryProducers();
  return sqlRows(await executePrivateSql("SELECT id,name,sector,province,municipality,address,representative,phone,email,status,created_at,consent_at,review_note,reviewed_at,verification_requested_at,verified_at,verification_reviewed_at,verification_note"+privatePro+" FROM industry_producers ORDER BY CASE WHEN status='pending' THEN 0 WHEN status='basic' AND verification_requested_at IS NOT NULL AND verified_at IS NULL THEN 1 WHEN status='basic' AND EXISTS (SELECT 1 FROM industry_producer_pro pr WHERE "+currentPro+" AND pr.status='pending') THEN 2 ELSE 3 END,created_at DESC,id LIMIT 200"));
}
