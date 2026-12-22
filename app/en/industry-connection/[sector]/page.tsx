import { notFound } from 'next/navigation';
import IndustryConnection from '@/components/IndustryConnection';
import { industrySectorForSlug } from '@/lib/industry-sectors';
export const dynamic='force-dynamic';
export default async function Page({params}:{params:Promise<{sector:string}>}) {
  const item=industrySectorForSlug('en',(await params).sector);
  if(!item) notFound();
  return <IndustryConnection language="en" sector={item}/>;
}
