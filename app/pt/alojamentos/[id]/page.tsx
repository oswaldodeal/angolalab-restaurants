import AccommodationProfile from '@/components/AccommodationProfile';
export const dynamic = 'force-dynamic';
export default async function Page({params}:{params:Promise<{id:string}>}) { const {id}=await params;return <AccommodationProfile id={id} language="pt"/>; }
