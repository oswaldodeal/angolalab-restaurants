import { notFound } from 'next/navigation';
import ProducerProfile from '@/components/ProducerProfile';
import { industrySectorForSlug } from '@/lib/industry-sectors';
export const dynamic='force-dynamic';
export default async function Page({params}:{params:Promise<{sector:string;id:string}>}) {
  const {sector,id}=await params; const item=industrySectorForSlug('pt',sector);
  if(!item) notFound();
  return <ProducerProfile language="pt" sector={item} id={id}/>;
}
