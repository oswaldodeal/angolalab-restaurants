import AccommodationOwnerPage from '@/components/AccommodationOwnerPage';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;return <AccommodationOwnerPage id={id} language="en"/>;}
