import BanksV1 from '@/components/BanksV1';
import {publishedBanks} from '@/lib/bank-institutions-v1';
export const dynamic='force-dynamic';
export default async function Page(){let banks:Record<string,string|null>[]=[];let unavailable=false;try{banks=await publishedBanks();}catch{unavailable=true;}return <BanksV1 language="pt" banks={banks} unavailable={unavailable}/>;}
