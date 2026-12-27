import 'server-only';
import { executePrivateSql, sqlRows } from '@/lib/turso';

export async function prepareAccommodations() {
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS accommodation_submissions (
    id TEXT PRIMARY KEY NOT NULL,
    owner_id TEXT NOT NULL,
    accommodation_name TEXT NOT NULL COLLATE NOCASE,
    accommodation_type TEXT NOT NULL CHECK(accommodation_type IN ('hotel','guest-house','bb','resort','hostel','serviced-apartment')),
    owner_name TEXT NOT NULL,
    country TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT NOT NULL COLLATE NOCASE,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','basic')),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    review_note TEXT,
    reviewed_at TEXT,
    description TEXT,
    rooms_services TEXT,
    check_in_out TEXT,
    logo_image TEXT,
    cover_image TEXT,
    profile_updated_at TEXT,
    verification_requested_at TEXT,
    verified_at TEXT,
    verification_note TEXT,
    verification_reviewed_at TEXT,
    pro_requested_at TEXT,
    pro_at TEXT,
    pro_note TEXT,
    pro_reviewed_at TEXT,
    employment_status TEXT,
    UNIQUE(owner_id, accommodation_name, country, city, address)
  )`);
  const columns = sqlRows(await executePrivateSql('PRAGMA table_info(accommodation_submissions)'));
  for (const column of ['review_note', 'reviewed_at', 'description', 'rooms_services', 'check_in_out', 'logo_image', 'cover_image', 'profile_updated_at', 'verification_requested_at', 'verified_at', 'verification_note', 'verification_reviewed_at','pro_requested_at','pro_at','pro_note','pro_reviewed_at','employment_status']) {
    if (!columns.some(row => row.name === column)) {
      try { await executePrivateSql('ALTER TABLE accommodation_submissions ADD COLUMN ' + column + ' TEXT'); }
      catch (error) {
        if (!sqlRows(await executePrivateSql('PRAGMA table_info(accommodation_submissions)')).some(row => row.name === column)) throw error;
      }
    }
  }
}

export async function ownerAccommodations(userId: string) {
  await prepareAccommodations();
  return sqlRows(await executePrivateSql(
    "SELECT id, accommodation_name, accommodation_type, country, city, status, created_at, verification_requested_at, verified_at, pro_requested_at, pro_at FROM accommodation_submissions WHERE owner_id=? ORDER BY created_at DESC, id LIMIT 100", [userId]
  ));
}

export async function staffAccommodations() {
  await prepareAccommodations();
  return sqlRows(await executePrivateSql(
    "SELECT id, accommodation_name, accommodation_type, owner_name, country, city, address, phone, email, status, created_at, review_note, reviewed_at, verification_requested_at, verified_at, verification_note, verification_reviewed_at, pro_requested_at, pro_at, pro_note, pro_reviewed_at, employment_status FROM accommodation_submissions ORDER BY CASE WHEN status='pending' THEN 0 WHEN verification_requested_at IS NOT NULL AND verified_at IS NULL THEN 1 WHEN verified_at IS NOT NULL AND pro_requested_at IS NOT NULL AND pro_at IS NULL THEN 2 ELSE 3 END, created_at DESC, id LIMIT 100"
  ));
}

export async function publishBasicAccommodation(id: string, note: string) {
  await prepareAccommodations();
  const result = await executePrivateSql("UPDATE accommodation_submissions SET status='basic', review_note=?, reviewed_at=CURRENT_TIMESTAMP WHERE id=? AND status='pending'", [note,id]);
  return result.affected_row_count === 1;
}

// Directory fields deliberately exclude owner and contact details.
const basicFields = "id, accommodation_name, accommodation_type, country, city, verified_at, CASE WHEN verified_at IS NOT NULL THEN pro_at ELSE NULL END AS pro_at, CASE WHEN cover_image IS NOT NULL THEN '1' ELSE '0' END AS has_cover";
// MeAcha uses the same published records and requires both verification and Pro.
export async function publicProAccommodations(city?: {id:string;country:string}) {
  await prepareAccommodations();
  return sqlRows(await executePrivateSql("SELECT " + basicFields + ", employment_status FROM accommodation_submissions WHERE status='basic' AND verified_at IS NOT NULL AND pro_at IS NOT NULL" + (city ? " AND city=? AND country=?" : "") + " ORDER BY accommodation_name, id LIMIT 200", city ? [city.id,city.country] : []));
}

export async function publicAccommodations() {
  await prepareAccommodations();
  return sqlRows(await executePrivateSql("SELECT " + basicFields + " FROM accommodation_submissions WHERE status='basic' ORDER BY accommodation_name, id LIMIT 200"));
}
export async function publicAccommodation(id: string) {
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) return null;
  await prepareAccommodations();
  return sqlRows(await executePrivateSql("SELECT " + basicFields + ", description, rooms_services, check_in_out, profile_updated_at, CASE WHEN logo_image IS NOT NULL THEN '1' ELSE '0' END AS has_logo, CASE WHEN verified_at IS NOT NULL AND pro_at IS NOT NULL THEN employment_status ELSE NULL END AS employment_status, CASE WHEN verified_at IS NOT NULL THEN address ELSE NULL END AS address, CASE WHEN verified_at IS NOT NULL THEN phone ELSE NULL END AS phone FROM accommodation_submissions WHERE id=? AND status='basic' LIMIT 1", [id]))[0] ?? null;
}

export async function ownerAccommodationProfile(id:string,userId:string) {
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) return null;
  await prepareAccommodations();
  return sqlRows(await executePrivateSql("SELECT id, accommodation_name, accommodation_type, country, city, status, description, rooms_services, check_in_out, logo_image, cover_image, profile_updated_at, address, phone, verification_requested_at, verified_at, verification_reviewed_at, pro_requested_at, pro_at, pro_reviewed_at, employment_status FROM accommodation_submissions WHERE id=? AND owner_id=? AND status='basic' LIMIT 1",[id,userId]))[0]??null;
}

export async function publishedAccommodationPhoto(id:string,kind:string) {
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id) || !['logo','cover'].includes(kind)) return null;
  await prepareAccommodations();
  const column = kind==='logo'?'logo_image':'cover_image';
  return sqlRows(await executePrivateSql("SELECT "+column+" AS photo FROM accommodation_submissions WHERE id=? AND status='basic' LIMIT 1",[id]))[0]?.photo??null;
}
