import {publicTravelOffers} from '@/lib/travel-offers';
import { publicDestinations } from '@/lib/destination-images';
import TravellingV1 from '@/components/TravellingV1';
import { publicTravelAgencies } from '@/lib/travel-agencies';
export const dynamic='force-dynamic';
export default async function Page(){let agencies:Array<Record<string,string|null>>=[];let unavailable=false;try{agencies=await publicTravelAgencies();}catch{unavailable=true;}let offers:Record<string,string|null>[]=[];let offersUnavailable=false;try{offers=await publicTravelOffers();}catch{offersUnavailable=true;}const destinationRecords=await publicDestinations();return <TravellingV1 offers={offers} offersUnavailable={offersUnavailable} destinationRecords={destinationRecords} language="en" agencies={agencies} unavailable={unavailable}/>;}
