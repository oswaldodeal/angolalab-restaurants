'use server';
import { auth } from '@clerk/nextjs/server';
import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { accountsConfigured } from '@/lib/account-auth';
import { normalizeAccommodationPhone } from '@/lib/accommodation-phone';
import { normalizeContact, verifiedContactKeys, pilotContactBlocked } from '@/lib/pilot-access-blocks';
import { industrySectors, industryRegistrationPath } from '@/lib/industry-sectors';
import { prepareIndustryProducers, producerId } from '@/lib/industry-producers';
import { executePrivateSql } from '@/lib/turso';

function enabled() { return accountsConfigured() && (process.env.STAFF_REVIEW_PASSWORD?.length ?? 0) >= 16; }

export async function submitProducer(_previous: string | null, form: FormData): Promise<string> {
  if (!enabled()) return 'unavailable';
  if (form.get('consent') !== 'on') return 'invalid';
  const fields = ['name','sector','province','municipality','address','representative','phone','email'];
  const values = fields.map(field => form.get(field));
  if (values.some(value => typeof value !== 'string' || !value.trim() || value.length > 250)) return 'invalid';
  const [name,sector,province,municipality,address,representative,rawPhone,rawEmail] = values.map(value => String(value).trim());
  const phone = normalizeAccommodationPhone(rawPhone,'AO'), email = normalizeContact('email', rawEmail);
  if (!industrySectors.some(item => item.id === sector) || !phone || !email) return 'invalid';
  try {
    const { userId } = await auth();
    if (!userId) return 'sign-in';
    const keys = await verifiedContactKeys(userId);
    if (!JSON.parse(keys).length) return 'sign-in';
    await prepareIndustryProducers();
    const now = new Date().toISOString();
    const result = await executePrivateSql(`INSERT INTO industry_producers (id,owner_id,name,sector,province,municipality,address,representative,phone,email,consent_at,created_at,status)
      SELECT ?,?,?,?,?,?,?,?,?,?,?,?,'basic' WHERE NOT (${pilotContactBlocked})
      ON CONFLICT(owner_id,name,sector,province,municipality,address) DO NOTHING`,
      [randomUUID(),userId,name,sector,province,municipality,address,representative,phone,email,now,now,keys]);
    if (result.affected_row_count !== 1) return 'not-eligible';
    for (const path of ['/pt/industria/registar','/en/industry-connection/register','/staff/review/industry','/pt/industria','/en/industry-connection']) revalidatePath(path);
    revalidatePath('/pt/industria/[sector]','page');
    revalidatePath('/en/industry-connection/[sector]','page');
    return 'saved';
  } catch { return 'unavailable'; }
}

export async function requestProducerVerification(form: FormData) {
  const language = form.get('lang') === 'pt' ? 'pt' : 'en';
  const path = industryRegistrationPath(language);
  const id = form.get('id');
  if (!enabled() || !producerId(id) || form.get('confirm') !== 'on') redirect(path+'?result=invalid');
  let result = 'unavailable';
  try {
    const { userId } = await auth();
    if (userId) {
      const keys = await verifiedContactKeys(userId);
      if (JSON.parse(keys).length) {
        await prepareIndustryProducers();
        const write = await executePrivateSql(`UPDATE industry_producers SET verification_requested_at=?
          WHERE id=? AND owner_id=? AND status='basic' AND verified_at IS NULL AND verification_requested_at IS NULL
          AND NOT (${pilotContactBlocked})`,[new Date().toISOString(),id,userId,keys]);
        result = write.affected_row_count === 1 ? 'verification-requested' : 'not-eligible';
      } else result = 'sign-in';
    } else result = 'sign-in';
  } catch {}
  revalidatePath(path);
  revalidatePath('/staff/review/industry');
  redirect(path+'?result='+result);
}
