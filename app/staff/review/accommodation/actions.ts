'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { staffAuthorized } from '@/lib/staff-auth';
import { publishBasicAccommodation } from '@/lib/accommodations';

const reviewPath = '/staff/review/accommodation';
export async function approveAccommodationBasic(form: FormData) {
  if (!await staffAuthorized()) redirect('/staff/review/login');
  const id = form.get('id'), note = form.get('note');
  if (typeof id !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id) ||
      typeof note !== 'string' || note.trim().length < 20 || note.length > 2000 || form.get('confirm') !== 'on') {
    redirect(reviewPath + '?result=invalid');
  }
  let result = 'error';
  try { result = await publishBasicAccommodation(id, note.trim()) ? 'saved' : 'stale'; } catch {}
  for (const path of [reviewPath, '/pt/alojamentos', '/en/accommodation', '/pt/alojamentos/registar', '/en/accommodation/register', '/pt/alojamentos/'+id, '/en/accommodation/'+id]) revalidatePath(path);
  redirect(reviewPath + '?result=' + result);
}
