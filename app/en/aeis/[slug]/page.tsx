import AeisStream from '@/components/AeisStream';
export default async function Page({params}:{params:Promise<{slug:string}>}) { const {slug}=await params; return <AeisStream language="en" slug={slug}/>; }
