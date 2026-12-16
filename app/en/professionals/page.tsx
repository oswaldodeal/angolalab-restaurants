import { isFppPostType } from '@/lib/fpp-posts';
import RestaurantRegistrationEntry from '@/components/RestaurantRegistrationEntry';
import { restaurantReferral } from '@/lib/restaurant-referral';
import FppCommunity from '@/components/FppCommunity';

export default async function EnglishProfessionalsPage({ searchParams }: { searchParams: Promise<{ restaurant?: string | string[]; post?: string | string[]; type?: string | string[] }> }) {
  const query = await searchParams;
  const id = restaurantReferral(query.restaurant);
  const postId = typeof query.post === 'string' && /^[a-f0-9-]{36}$/.test(query.post) ? query.post : undefined;
  const postType = isFppPostType(query.type) ? query.type : undefined;
  return <>{id && <RestaurantRegistrationEntry language="en" id={id} />}<FppCommunity language="en" restaurantId={id} postId={postId} postType={postType} /></>;
}
