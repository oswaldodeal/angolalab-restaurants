import { notFound } from 'next/navigation';
import IndustryConnection from '@/components/IndustryConnection';
import { industrySectors, industrySectorForSlug } from '@/lib/industry-sectors';

export function generateStaticParams() { return industrySectors.map(item => ({ sector: item.slug.en })); }
export default async function Page({ params }: { params: Promise<{ sector: string }> }) {
  const { sector } = await params;
  const item = industrySectorForSlug('en', sector);
  if (!item) notFound();
  return <IndustryConnection language="en" sector={item} />;
}
