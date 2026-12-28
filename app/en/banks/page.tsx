import BanksV1 from '@/components/BanksV1';
import {publishedBanks} from '@/lib/bank-institutions-v1';
import {activeBankCategories} from '@/lib/bank-services-v1';
export const dynamic='force-dynamic';
export default async function Page(){let banks:Record<string,string|null>[]=[];let unavailable=false;try{banks=await publishedBanks();}catch{unavailable=true;}let categories:Record<string,string|null>[]=[];let serviceUnavailable=false;try{categories=await activeBankCategories();}catch{serviceUnavailable=true;}return <BanksV1 categories={categories} serviceUnavailable={serviceUnavailable} language="en" banks={banks} unavailable={unavailable}/>;}
