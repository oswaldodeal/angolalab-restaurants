import 'server-only';

import { isBusinessInterest, type BusinessInterest } from '@/lib/business-interests';
import { pilotContactBlocked } from '@/lib/pilot-access-blocks';
import { executePrivateSql, sqlRows } from '@/lib/turso';

export type BusinessProfile = {
  description: string;
  services: string;
  interests: BusinessInterest[];
  published: boolean;
};

let preparation: Promise<void> | undefined;
export function prepareFppBusinessProfiles() {
  preparation ??= prepareTable().catch(error => { preparation = undefined; throw error; });
  return preparation;
}

async function prepareTable() {
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS fpp_business_profiles (
    restaurant_id TEXT PRIMARY KEY NOT NULL REFERENCES restaurant_listings(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    services TEXT NOT NULL,
    markets TEXT NOT NULL CHECK (json_valid(markets)),
    interests TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(interests)),
    published INTEGER NOT NULL CHECK (published IN (0, 1))
  )`);
  const columns = async () => sqlRows(await executePrivateSql('PRAGMA table_info(fpp_business_profiles)'));
  if ((await columns()).some(column => column.name === 'interests')) return;
  try {
    await executePrivateSql("ALTER TABLE fpp_business_profiles ADD COLUMN interests TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(interests))");
  } catch (error) {
    if (!(await columns()).some(column => column.name === 'interests')) throw error;
  }
}

export async function getOwnedFppBusinessProfiles(userId: string) {
  await prepareFppBusinessProfiles();
  const rows = sqlRows(await executePrivateSql(`SELECT b.restaurant_id, b.description, b.services, b.interests, b.published
    FROM fpp_business_profiles b JOIN restaurant_owners o ON o.restaurant_id = b.restaurant_id
    WHERE o.clerk_user_id = ?`, [userId]));
  return new Map<string, BusinessProfile>(rows.map(row => [row.restaurant_id!, {
    description: row.description ?? '',
    services: row.services ?? '',
    interests: (JSON.parse(row.interests ?? '[]') as unknown[]).filter(isBusinessInterest),
    published: row.published === '1',
  }]));
}

export async function storeFppBusinessProfile(userId: string, restaurantId: string, profile: BusinessProfile, contactKeys: string) {
  await prepareFppBusinessProfiles();
  const result = await executePrivateSql(`INSERT INTO fpp_business_profiles (restaurant_id, description, services, markets, interests, published)
    SELECT l.id, ?, ?, '[]', ?, CAST(? AS INTEGER)
    FROM restaurant_listings l JOIN restaurant_owners o ON o.restaurant_id = l.id
    WHERE l.id = ? AND o.clerk_user_id = ? AND NOT ${pilotContactBlocked}
    ON CONFLICT(restaurant_id) DO UPDATE SET description = excluded.description, services = excluded.services,
      interests = excluded.interests, published = excluded.published`,
  [profile.description, profile.services, JSON.stringify(profile.interests), profile.published ? '1' : '0', restaurantId, userId, contactKeys]);
  return Number(result.affected_row_count) === 1;
}
