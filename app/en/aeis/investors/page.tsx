import InvestorResearch from '@/components/InvestorResearch';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{reference?:string}>}){return <InvestorResearch language="en" reference={(await searchParams).reference}/>;}
