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
    UNIQUE(owner_id, accommodation_name, country, city, address)
  )`);
}

export async function ownerAccommodations(userId: string) {
  await prepareAccommodations();
  return sqlRows(await executePrivateSql(
    "SELECT id, accommodation_name, accommodation_type, country, city, status, created_at FROM accommodation_submissions WHERE owner_id=? ORDER BY created_at DESC, id LIMIT 100", [userId]
  ));
}

export async function staffAccommodations() {
  await prepareAccommodations();
  return sqlRows(await executePrivateSql(
    "SELECT id, accommodation_name, accommodation_type, owner_name, country, city, address, phone, email, status, created_at FROM accommodation_submissions ORDER BY created_at DESC, id LIMIT 100"
  ));
}
