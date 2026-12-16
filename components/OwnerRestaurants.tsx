import RecruitmentInbox from '@/components/RecruitmentInbox';
import OwnerEmploymentForm from '@/components/OwnerEmploymentForm';
import RestaurantOrders from '@/components/RestaurantOrders';
import OwnerPublishedComments from '@/components/OwnerPublishedComments';
import OwnerLogoForm from '@/components/OwnerLogoForm';
import OwnerDetailsForm from '@/components/OwnerDetailsForm';
import OwnerBusinessProfileForm from '@/components/OwnerBusinessProfileForm';
import OwnerCoverPhoto from '@/components/OwnerCoverPhoto';
import { createHash } from 'node:crypto';
import OwnerMenuPhotos from '@/components/OwnerMenuPhotos';
import Link from 'next/link';
import { getOwnedRestaurants } from '@/lib/restaurant-owners';
import { getOwnedFppBusinessProfiles } from '@/lib/fpp-business-profile';
import { readMenuPhotos } from '@/lib/store';
import StaffMenuEditor from '@/components/StaffMenuEditor';

export default async function OwnerRestaurants({ userId, language }: { userId: string; language: 'en' | 'pt' }) {
  const pt = language === 'pt';
  let restaurants;
  try { restaurants = await getOwnedRestaurants(); }
  catch { return <p role="alert" className="mt-6 text-red-700">{pt ? 'Não foi possível carregar os seus restaurantes. Tente novamente.' : 'Unable to load your restaurants. Please try again.'}</p>; }
  if (!restaurants.length) return null;
  const businessProfiles = await getOwnedFppBusinessProfiles(userId).catch(() => null);
  return <section className="mt-6 border-t border-[#ded8c5] pt-6">
    <h2 className="text-xl font-semibold">{pt ? 'Os meus restaurantes' : 'My restaurants'}</h2>
    <div className="mt-4 space-y-6">{restaurants.map(restaurant => <article key={restaurant.id} className="rounded-xl border border-[#ded8c5] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">{restaurant.name}</h3>
        <Link href={`${pt ? '/pt/restaurantes' : '/en/restaurants'}/${restaurant.id}`} className="font-semibold text-emerald-700 underline underline-offset-4">{pt ? 'Ver perfil' : 'View profile'}</Link>
      </div>
      {businessProfiles
        ? <OwnerBusinessProfileForm id={restaurant.id!} language={language} profile={businessProfiles.get(restaurant.id!)} />
        : <p role="alert" className="mt-4 text-sm text-red-700">{pt ? 'Não foi possível carregar os detalhes do Perfil Empresarial.' : 'Unable to load Business Profile details.'}</p>}
      {restaurant.verified_at && restaurant.pro_id && restaurant.profile_tier === 'pro' && <OwnerEmploymentForm id={restaurant.id!} language={language} status={restaurant.employment_status ?? 'hidden'} />}
      {restaurant.verified_at && restaurant.pro_id && restaurant.profile_tier === 'pro' && <RecruitmentInbox language={language} restaurantId={restaurant.id!} employer />}
      <RestaurantOrders userId={userId} language={language} restaurantId={restaurant.id!} counter />
      <OwnerPublishedComments restaurantId={restaurant.id!} userId={userId} language={language}/>
      <OwnerLogoForm id={restaurant.id!} language={language} src={restaurant.logo_url} token={restaurant.logo_url ? createHash('sha256').update(restaurant.logo_url).digest('hex') : ''} />
      <OwnerDetailsForm id={restaurant.id!} language={language} description={restaurant.description ?? ''} hours={restaurant.opening_hours ?? ''} version={restaurant.details_version ?? ''} />
      <OwnerCoverPhoto id={restaurant.id!} language={language} src={restaurant.cover_photo_url} token={restaurant.cover_photo_url ? createHash('sha256').update(restaurant.cover_photo_url).digest('hex') : ''} />
      <OwnerMenuPhotos id={restaurant.id!} language={language} limit={restaurant.verified_at ? 6 : 2} photos={readMenuPhotos(restaurant.menu_photo_url,restaurant.cover_photo_url).map(src => ({src, token: createHash('sha256').update(src).digest('hex')}))} />
      <StaffMenuEditor id={restaurant.id!} country={restaurant.country!} verified={Boolean(restaurant.verified_at)} photos={readMenuPhotos(restaurant.menu_photo_url,restaurant.cover_photo_url)} owner language={language} />
    </article>)}</div>
  </section>;
}
