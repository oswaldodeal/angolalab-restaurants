import { restaurantIllustration } from '@/lib/restaurant-illustrations';
import 'server-only';
import { randomUUID } from 'node:crypto';
import { prepareRestaurantDatabase } from '@/lib/restaurant-data';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import { readMenuPhotos } from '@/lib/store';

export async function mutateMenuItem(form: FormData, ownerId: string | null): Promise<string> {
  const id = String(form.get('restaurantId') ?? '');
  const itemId = String(form.get('itemId') ?? '');
  const expected = String(form.get('version') ?? '');
  const remove = form.get('intent') === 'remove';
  const name = String(form.get('name') ?? '').trim();
  const nameEn = ownerId === null && form.has('nameEn') ? String(form.get('nameEn') ?? '').trim() : null;
  const category = String(form.get('category') ?? '');
  const price = String(form.get('price') ?? '').trim();
  const offer = String(form.get('offerPrice') ?? '').trim();
  const availability = form.has('availability') ? String(form.get('availability')) : null;
  const photoIndex = String(form.get('photo') ?? '');
  const validId = (s: string) => /^[a-zA-Z0-9-]{1,100}$/.test(s);
  if (!validId(id) || (itemId && !validId(itemId)) || (remove && !itemId)
    || (!remove && ((availability !== null && !['available','unavailable'].includes(availability)) || (nameEn?.length ?? 0) > 100 || name.length < 2 || name.length > 100 || !['mains','drinks','desserts'].includes(category)
      || !/^\d{1,7}(\.\d{1,2})?$/.test(price) || (offer !== '' && (!/^\d{1,7}(\.\d{1,2})?$/.test(offer) || Number(offer) >= Number(price)))))) return 'invalid-item';
  let result = 'stale';
  try {
    await prepareRestaurantDatabase();
    const ownerGuard = ownerId ? ' AND EXISTS (SELECT 1 FROM restaurant_owners o WHERE o.restaurant_id=l.id AND o.clerk_user_id=?)' : '';
    const row = sqlRows(await executePrivateSql(`SELECT l.id,v.verified_at,p.menu_photo_url,p.cover_photo_url
      FROM restaurant_listings l LEFT JOIN restaurant_verified_contacts v ON v.id=l.id AND v.is_active=1
      LEFT JOIN restaurant_profile_media p ON p.id=l.id WHERE l.id=?${ownerGuard}`, ownerId ? [id,ownerId] : [id]))[0];
    if (row) {
      const photos = readMenuPhotos(row.menu_photo_url, row.cover_photo_url);
      const illustration = photoIndex.startsWith('gallery:') ? restaurantIllustration(photoIndex.slice(8),category) : undefined;
      const photo = illustration ? null : photoIndex === '' ? null : (/^\d$/.test(photoIndex) ? photos[Number(photoIndex)] : undefined);
      if (!remove && (photo === undefined || (!row.verified_at && !['mains','drinks'].includes(category)))) {
        result = 'invalid-item';
      } else {
        const limit = row.verified_at ? '60' : '2';
        const tierGuard = row.verified_at ? ' AND EXISTS(SELECT 1 FROM restaurant_verified_contacts v WHERE v.id=l.id AND v.is_active=1)' : '';
        const permission = `EXISTS (SELECT 1 FROM restaurant_listings l WHERE l.id=?${ownerGuard}${tierGuard})`;
        const permissionArgs = ownerId ? [id,ownerId] : [id];
        const room = `(SELECT count(*) FROM restaurant_menu_items WHERE restaurant_id=? AND id!=?) < ${limit}`;
        let changed;
        if (remove) {
          changed = await executePrivateSql(`DELETE FROM restaurant_menu_items WHERE restaurant_id=? AND id=? AND updated_at=? AND ${permission}`, [id,itemId,expected,...permissionArgs]);
        } else if (itemId) {
          changed = await executePrivateSql(`UPDATE restaurant_menu_items SET name_en=CASE WHEN ? IS NOT NULL THEN ? WHEN name != ? THEN NULL ELSE name_en END,name=?,category=?,price=?,offer_price=?,photo=?,illustration_id=?,availability=COALESCE(?,availability),updated_at=?
            WHERE restaurant_id=? AND id=? AND updated_at=? AND ${permission} AND ${room}`,
            [nameEn,nameEn,name,name,category,Number(price).toFixed(2),offer === '' ? null : Number(offer).toFixed(2),photo!,illustration?.id??null,availability,new Date(Math.max(Date.now(),(Date.parse(expected) || 0) + 1)).toISOString(),id,itemId,expected,...permissionArgs,id,itemId]);
        } else {
          changed = await executePrivateSql(`INSERT INTO restaurant_menu_items (id,restaurant_id,name,name_en,category,price,offer_price,photo,illustration_id,availability,updated_at)
            SELECT ?,?,?,?,?,?,?,?,?,COALESCE(?,'available'),? WHERE ${permission} AND ${room}`,
            [randomUUID(),id,name,nameEn,category,Number(price).toFixed(2),offer === '' ? null : Number(offer).toFixed(2),photo!,illustration?.id??null,availability,new Date().toISOString(),...permissionArgs,id,'']);
        }
        if (Number(changed.affected_row_count) === 1) result = remove ? 'item-removed' : 'item-saved';
      }
    }
  } catch { result = 'unavailable'; }
  return result;
}

/** Confirm only the currently saved commercial facts, never submitted prices or client timestamps. */
export async function confirmMenuItem(form: FormData, ownerId: string): Promise<string> {
  const id = String(form.get('restaurantId') ?? '');
  const itemId = String(form.get('itemId') ?? '');
  const expected = String(form.get('version') ?? '');
  const validId = (s: string) => /^[a-zA-Z0-9-]{1,100}$/.test(s);
  if (!ownerId || !validId(id) || !validId(itemId) || !expected || !Number.isFinite(Date.parse(expected))) return 'invalid-item';
  try {
    await prepareRestaurantDatabase();
    const now = new Date().toISOString();
    const version = new Date(Math.max(Date.now(), Date.parse(expected) + 1)).toISOString();
    const changed = await executePrivateSql(`UPDATE restaurant_menu_items SET confirmed_at=?,updated_at=?
      WHERE restaurant_id=? AND id=? AND updated_at=?
        AND EXISTS (SELECT 1 FROM restaurant_listings l JOIN restaurant_owners o ON o.restaurant_id=l.id
          WHERE l.id=? AND o.clerk_user_id=?)
        AND (category IN ('mains','drinks') OR EXISTS (SELECT 1 FROM restaurant_verified_contacts v WHERE v.id=? AND v.is_active=1))`,
      [now,version,id,itemId,expected,id,ownerId,id]);
    return Number(changed.affected_row_count) === 1 ? 'item-confirmed' : 'stale';
  } catch { return 'unavailable'; }
}
