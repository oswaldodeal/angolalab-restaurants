import {travelReferral} from '@/lib/travel-recruitment';
import { restaurantReferral } from '@/lib/restaurant-referral';
import PilotAccountPage from '@/components/PilotAccountPage';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ restaurant?: string | string[]; agency?: string | string[]; findmeReturn?: string | string[] }> }) {
  const restaurantId = restaurantReferral((await searchParams).restaurant);
  return <PilotAccountPage findmeReturn={(await searchParams).findmeReturn} agencyId={travelReferral((await searchParams).agency)} restaurantId={restaurantId} language="en" mode="sign-in" />;
}
