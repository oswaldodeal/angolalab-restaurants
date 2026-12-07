import TravelAgencyProfile from '@/components/TravelAgencyProfile';
export const dynamic='force-dynamic';
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;return <TravelAgencyProfile id={id} language="en"/>;}
