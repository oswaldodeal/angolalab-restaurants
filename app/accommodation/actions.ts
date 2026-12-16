'use server';
import { auth } from '@clerk/nextjs/server';
import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { accountsConfigured } from '@/lib/account-auth';
import { accommodationTypes } from '@/lib/accommodation-types';
import { COUNTRIES, CITIES } from '@/lib/store';
import { prepareAccommodations } from '@/lib/accommodations';
import { executePrivateSql } from '@/lib/turso';
import { normalizeContact, verifiedContactKeys, pilotContactBlocked } from '@/lib/pilot-access-blocks';

export async function submitAccommodation(_previous: string | null, form: FormData): Promise<string> {
  if (!accountsConfigured() || (process.env.STAFF_REVIEW_PASSWORD?.length ?? 0) < 16) return 'unavailable';
  const names = ['accommodationName','accommodationType','ownerName','country','city','address','phone','email'];
  const values = names.map(name => form.get(name));
  if (values.some(value => typeof value !== 'string' || !value.trim() || value.length > 250) || form.get('consent') !== 'on') return 'invalid';
  const clean = values.map(value => String(value).trim());
  const [name, type, owner, country, city, address, rawPhone, rawEmail] = clean;
  const phone = normalizeContact('phone', rawPhone);
  const email = normalizeContact('email', rawEmail);
  if (!phone || !email || !accommodationTypes.some(item => item.id === type) ||
      !COUNTRIES.some(item => item.id === country) || !CITIES.some(item => item.id === city && item.country === country)) return 'invalid';
  try {
    const { userId } = await auth();
    if (!userId) return 'sign-in';
    const keys = await verifiedContactKeys(userId);
    if (!JSON.parse(keys).length) return 'sign-in';
    await prepareAccommodations();
    const result = await executePrivateSql(
      `INSERT INTO accommodation_submissions (id,owner_id,accommodation_name,accommodation_type,owner_name,country,city,address,phone,email)
      SELECT ?,?,?,?,?,?,?,?,?,? WHERE NOT (${pilotContactBlocked})
      ON CONFLICT(owner_id,accommodation_name,country,city,address) DO NOTHING`,
      [randomUUID(),userId,name,type,owner,country,city,address,phone,email,keys]
    );
    if (result.affected_row_count !== 1) return 'not-eligible';
    revalidatePath('/en/accommodation/register');
    revalidatePath('/pt/alojamentos/registar');
    revalidatePath('/staff/review/accommodation');
    return 'saved';
  } catch {
    console.error('Accommodation registration unavailable');
    return 'unavailable';
  }
}
