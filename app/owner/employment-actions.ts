'use server';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { executePrivateSql } from '@/lib/turso';
import { prepareRestaurantDatabase } from '@/lib/restaurant-data';
export async function saveEmploymentStatus(_previous: string, form: FormData): Promise<string> {
  const {userId}=await auth();
  const id=String(form.get('id') ?? ''), status=String(form.get('status') ?? '');
  if (!userId || !/^[a-zA-Z0-9-]{1,100}$/.test(id) || !['hidden','hiring','not_hiring'].includes(status)) return 'denied';
  try {
    await prepareRestaurantDatabase();
    const changed=await executePrivateSql(`INSERT INTO restaurant_employment_status (restaurant_id,status)
      SELECT l.id,? FROM restaurant_listings l JOIN restaurant_owners o ON o.restaurant_id=l.id
      JOIN restaurant_verified_contacts v ON v.id=l.id JOIN restaurant_pro_plans p ON p.id=v.id
      WHERE l.id=? AND o.clerk_user_id=? AND v.is_active=1 AND v.verified_at<>'' AND v.public_address<>'' AND v.public_phone<>'' AND p.profile_tier='pro'
      ON CONFLICT(restaurant_id) DO UPDATE SET status=excluded.status`,[status,id,userId]);
    if(Number(changed.affected_row_count)!==1) return 'denied';
  } catch { return 'unavailable'; }
  revalidatePath('/pt/conta'); revalidatePath('/en/account');
  revalidatePath('/pt/restaurantes/'+id); revalidatePath('/en/restaurants/'+id);
  return 'saved';
}
