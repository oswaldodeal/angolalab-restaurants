import { notFound } from 'next/navigation';
import IndustryRegionalCatalogue, { type IndustrySearchParams } from '@/components/IndustryRegionalCatalogue';
import IndustryConnection from '@/components/IndustryConnection';
import { industrySectorForSlug } from '@/lib/industry-sectors';
export const dynamic='force-dynamic';
export default async function Page({params,searchParams}:{params:Promise<{sector:string}>;searchParams:Promise<IndustrySearchParams>}) {
  const item=industrySectorForSlug('pt',(await params).sector);
  if(!item) notFound();
  const query=await searchParams;
  if(query.view==='producers')return <IndustryConnection language="pt" sector={item}/>;
  return <IndustryRegionalCatalogue language="pt" sector={item} searchParams={query}/>;
}
