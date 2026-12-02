import TravellingV1 from '@/components/TravellingV1';
import { publicTravelAgencies } from '@/lib/travel-agencies';
export const dynamic='force-dynamic';
export default async function Page(){let agencies:Array<Record<string,string|null>>=[];let unavailable=false;try{agencies=await publicTravelAgencies();}catch{unavailable=true;}return <TravellingV1 language="pt" agencies={agencies} unavailable={unavailable}/>;}
