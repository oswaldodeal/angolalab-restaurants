import {travelReferral} from '@/lib/travel-recruitment';
import { restaurantReferral } from '@/lib/restaurant-referral';
import PilotAccountPage from '@/components/PilotAccountPage';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ restaurant?: string | string[]; agency?: string | string[]; view?: string | string[]; producerJob?: string | string[]; accommodationJob?: string | string[]; findmeReturn?: string | string[]; accountReturn?: string | string[]; industryRegistration?: string | string[]; bankRegistration?: string | string[]; bankReturn?: string | string[]; accommodationRegistration?: string | string[]; accommodationReturn?: string | string[] }> }) {
  const restaurantId = restaurantReferral((await searchParams).restaurant);
  return <PilotAccountPage view={(await searchParams).view} producerJob={(await searchParams).producerJob} bankReturn={(await searchParams).bankReturn} bankRegistration={(await searchParams).bankRegistration === '1'} accountReturn={(await searchParams).accountReturn === '1'} industryRegistration={(await searchParams).industryRegistration === '1'} accommodationJob={(await searchParams).accommodationJob} accommodationReturn={(await searchParams).accommodationReturn} accommodationRegistration={(await searchParams).accommodationRegistration === '1'} findmeReturn={(await searchParams).findmeReturn} agencyId={travelReferral((await searchParams).agency)} restaurantId={restaurantId} language="pt" mode="sign-in" />;
}
