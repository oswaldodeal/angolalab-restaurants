import AeisStream from '@/components/AeisStream';
export default async function Page({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{topic?:string}>}) { const {slug}=await params; const {topic}=await searchParams; return <AeisStream language="pt" slug={slug} topic={topic}/>; }
