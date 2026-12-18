import AccommodationProfile from '@/components/AccommodationProfile';
export const dynamic = 'force-dynamic';
export default async function Page({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{comments?:string|string[]}>}) { const {id}=await params;return <AccommodationProfile id={id} showComments={(await searchParams).comments==='1'} language="en"/>; }
