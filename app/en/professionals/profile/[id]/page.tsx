import TravelCommunityProfile from '@/components/TravelCommunityProfile';
import FppVisitorProfile from '@/components/FppVisitorProfile';

export const metadata = { robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const {id}=await params;
  if(id.startsWith('travel-'))return <TravelCommunityProfile id={id.slice(7)} language="en"/>;
  return <FppVisitorProfile id={id} language="en" />;
}
