import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import AccountUnavailable from '@/components/AccountUnavailable';
import AccommodationRegistration from '@/components/AccommodationRegistration';
import { accountsConfigured } from '@/lib/account-auth';
import { ownerAccommodations } from '@/lib/accommodations';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };
export default async function Page() {
  if (!accountsConfigured()) return <AccountUnavailable language="en"/>;
  const { userId } = await auth();
  if (!userId) redirect('/en/signin?accommodationRegistration=1');
  let rows: Awaited<ReturnType<typeof ownerAccommodations>> = [];
  let loadFailed = false;
  try { rows = await ownerAccommodations(userId); } catch { loadFailed = true; }
  return <AccommodationRegistration language="en" rows={rows} loadFailed={loadFailed}/>;
}
