import AccommodationV1 from '@/components/AccommodationV1';
import { publicAccommodations } from '@/lib/accommodations';
export const dynamic = 'force-dynamic';
export default async function Page(){
  let rows: Awaited<ReturnType<typeof publicAccommodations>> = [];
  let unavailable = false;
  try { rows = await publicAccommodations(); } catch { unavailable = true; }
  return <AccommodationV1 language="pt" rows={rows} unavailable={unavailable}/>;
}
