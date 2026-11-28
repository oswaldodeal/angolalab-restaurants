'use server';

import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { accountsConfigured } from '@/lib/account-auth';
import { storeFppBusinessProfile } from '@/lib/fpp-business-profile';
import { countryCodes } from '@/lib/fpp-visitor-settings';
import { verifiedContactKeys } from '@/lib/pilot-access-blocks';
import { prepareRestaurantDatabase } from '@/lib/restaurant-data';

export async function saveBusinessProfile(_previous: string, form: FormData) {
  if (!accountsConfigured()) return 'unavailable';
  const { userId } = await auth();
  if (!userId) return 'unavailable';

  const id = form.get('id');
  const description = form.get('description');
  const services = form.get('services');
  const markets = form.getAll('markets');
  if (typeof id !== 'string' || !/^[a-zA-Z0-9-]{1,100}$/.test(id) ||
      typeof description !== 'string' || description.trim().length > 2000 ||
      typeof services !== 'string' || services.trim().length > 1000 || markets.length > countryCodes.length ||
      !markets.every((value): value is string => countryCodes.some(code => code === value))) return 'invalid';

  const published = form.get('published') === 'on';
  try {
    await prepareRestaurantDatabase();
    const contacts = await verifiedContactKeys(userId);
    const profile = { description: description.trim(), services: services.trim(), markets: [...new Set(markets)], published };
    if (!(await storeFppBusinessProfile(userId, id, profile, contacts))) return 'unavailable';
  } catch {
    return 'unavailable';
  }

  for (const path of ['/en/account', '/pt/conta']) revalidatePath(path);
  for (const path of ['/en/professionals/profile/[id]', '/pt/profissionais/perfil/[id]']) revalidatePath(path, 'page');
  return published ? 'published' : 'saved';
}
