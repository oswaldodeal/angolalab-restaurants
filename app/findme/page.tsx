import {publicTravelOffers} from '@/lib/travel-offers';
import {publicDestinations} from '@/lib/destination-images';
import TravelOfferCard from '@/components/TravelOfferCard';
import Link from 'next/link';
import { matchPostIntent } from '@/lib/fpp-matching';
import { getPublishedFppPosts } from '@/lib/fpp-community';
import { prepareFppBusinessProfiles } from '@/lib/fpp-business-profile';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import { getRestaurantDirectory, getSavedMenu, prepareRestaurantDatabase } from '@/lib/restaurant-data';
import { CITIES, COUNTRIES } from '@/lib/store';

export const dynamic = 'force-dynamic';

const categories = [
  { id: 'travel-offers', en: 'Travel offers', pt: 'Ofertas de viagem' },
  { id: 'offers', en: 'Offers', pt: 'Promoções' },
  { id: 'hotels', en: 'Hotels', pt: 'Hotéis' },
  { id: 'parks', en: 'Parks', pt: 'Parques' },
  { id: 'restaurants', en: 'Restaurants', pt: 'Restaurantes' },
  { id: 'arts', en: 'Arts and culture', pt: 'Artes e cultura' },
  { id: 'events', en: 'Events', pt: 'Eventos' },
  { id: 'businesses', en: 'Businesses', pt: 'Empresas' },
  { id: 'colleges', en: 'Colleges and universities', pt: 'Faculdades e universidades' },
  { id: 'hospitals', en: 'Hospitals', pt: 'Hospitais' },
];

export default async function FindMe({ searchParams }: PageProps<'/findme'>) {
  const params = await searchParams;
  const language = params.lang === 'pt' ? 'pt' : 'en';
  const pt = language === 'pt';
  const city = CITIES.find(item => item.id === params.city);
  const country = COUNTRIES.find(item => item.id === city?.country);
  const location = city && country ? `${city[language]}, ${country[language]}` : '';

  const selected = categories.find(category => category.id === params.category);
  const postId = typeof params.post === 'string' && /^[a-f0-9-]{36}$/.test(params.post) ? params.post : undefined;
  const post = postId ? (await getPublishedFppPosts(postId).catch(() => []))[0] : undefined;
  const intent = post ? matchPostIntent(post.title, post.body) : null;
  const wholesale = selected?.id === 'businesses' && intent === 'wholesale-food';
  const directory = (selected?.id === 'restaurants' || selected?.id === 'offers' || wholesale) ? await getRestaurantDirectory() : null;
  const restaurants = directory?.restaurants.filter(restaurant =>
    restaurant.status === 'verified' && restaurant.profilePlan === 'pro' && restaurant.ownerId !== 'demo' &&
    (!city || (restaurant.city === city.id && restaurant.country === city.country))
  ) ?? [];
  let offersUnavailable = false;
  let matches = restaurants;
  if (wholesale && !directory?.unavailable) {
    try {
      await prepareFppBusinessProfiles();
      const rows = sqlRows(await executePrivateSql("SELECT restaurant_id FROM fpp_business_profiles WHERE published=1 AND EXISTS (SELECT 1 FROM json_each(interests) WHERE value='wholesale-food')"));
      const ids = new Set(rows.map(row => row.restaurant_id));
      matches = restaurants.filter(restaurant => ids.has(restaurant.id) && restaurant.id !== post?.business_id);
    } catch { offersUnavailable = true; matches = []; }
  }

  const offers = selected?.id === 'offers' && !directory?.unavailable ? await (async () => {
    try {
      await prepareRestaurantDatabase();
      const groups = await Promise.all(restaurants.map(async restaurant => ({
        restaurant, items: (await getSavedMenu(restaurant.id, true)).filter(item =>
          item.availability === 'available' && item.offerPrice != null && Number(item.offerPrice) < Number(item.price))
      })));
      return groups.flatMap(({restaurant, items}) => items.map(item => ({restaurant, item})));
    } catch { offersUnavailable = true; return []; }
  })() : [];
  let travelUnavailable=false;
  const travel=selected?.id==='travel-offers'?await (async()=>{
    try{
      const records=await publicDestinations();
      const normalize=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
      const text=normalize(post?post.title+' '+post.body:'');
      const escape=(value:string)=>value.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,'\\  const restaurantPath');
      const destinations=records.filter(d=>[d.pt,d.en].some(n=>new RegExp('\\b(?:para|ate|to|bound for)\\s+'+escape(normalize(n))+'\\b').test(text)));
      const origins=records.filter(d=>[d.pt,d.en].some(n=>new RegExp('\\b(?:de|desde|from)\\s+'+escape(normalize(n))+'\\b').test(text)));
      const offers=(await publicTravelOffers(undefined,true)).filter(o=>(!postId||(intent==='travel-offers'&&destinations.some(d=>d.id===o.destination_id)))&&(!origins.length||origins.some(d=>d.id===o.origin_id))&&(!city||records.some(d=>d.id===o.origin_id&&normalize(d[language])===normalize(city[language]))));
      return {records,offers};
    }catch{travelUnavailable=true;return {records:[],offers:[]};}
  })():null;
  const restaurantPath = pt ? '/pt/restaurantes' : '/en/restaurants';

  return (
    <main className="min-h-screen bg-[#f3f2ef] text-[#242424]">
      <section className="page-rail py-12">
        <h1 className="text-4xl font-semibold">{pt ? 'MeAcha' : 'FindMe'}</h1>
        <p className="mt-3 text-[#555]">
          {location
            ? (pt ? `Escolha o que procura em ${location}.` : `Choose what to explore in ${location}.`)
            : (pt ? 'Escolha o que procura.' : 'Choose what you want to explore.')}
        </p>
        <p className="mt-2 text-sm text-[#555]">{pt ? 'O MeAcha apresenta perfis Pro Verificados do AngolaLab.' : 'FindMe features AngolaLab Pro Verified profiles.'}</p>
        <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map(category => {
            const query = new URLSearchParams({ lang: language, category: category.id });
            if (city) query.set('city', city.id);
            const active = selected?.id === category.id;
            return (
              <li key={category.id}>
                <Link href={`/findme?${query}#findme-results`} aria-current={active ? 'true' : undefined}
                  className={`block rounded-xl border bg-white p-5 font-semibold hover:border-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-4 ${active ? 'border-emerald-700 text-emerald-700' : 'border-[#ded8c5]'}`}>
                  {category[language]}
                </Link>
              </li>
            );
          })}
        </ul>
        {selected && (
          <section id="findme-results" className="mt-8 scroll-mt-28 rounded-xl border border-[#ded8c5] bg-white p-5 sm:p-7">
            <h2 className="text-2xl font-semibold">{selected[language]}</h2>
            {wholesale && <p className="mt-3 text-sm text-[#555]">{pt ? 'Possíveis clientes: restaurantes Pro Verificados com interesse em alimentos por grosso. Confirme localização e necessidades diretamente. Não constitui uma encomenda.' : 'Potential customers: Pro Verified restaurants interested in wholesale food. Confirm location and needs directly. This is not an order.'}</p>}
            {(directory?.unavailable || offersUnavailable || travelUnavailable) ? (
              <p role="status" className="mt-3 text-[#555]">{pt ? 'Os registos estão temporariamente indisponíveis.' : 'Listings are temporarily unavailable.'}</p>
            ) : selected.id === 'travel-offers' ? (
              <>{postId&&<p className="mt-3 text-sm text-[#555]">{pt?'Possíveis correspondências com o destino solicitado. Confirme as condições com a agência.':'Potential matches for the requested destination. Confirm conditions with the agency.'}</p>}{travel?.offers.length?<div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{travel.offers.map(o=><TravelOfferCard key={o.id} offer={o} language={language} records={travel.records}/>)}</div>:<p className="mt-3 text-[#555]">{pt?'Não há ofertas de viagem Pro Verificadas correspondentes.':'No matching Pro Verified travel offers.'}</p>}</>
            ) : selected.id === 'offers' ? (
              offers.length ? <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {offers.map(({restaurant, item}) => {
                  const name = pt ? item.name : item.nameEn || item.name;
                  const currency = restaurant.country === 'GB' ? 'GBP' : restaurant.country === 'PT' ? 'EUR' : 'AOA';
                  const money = (value: string) => new Intl.NumberFormat(pt ? 'pt-PT' : 'en-GB', {style:'currency',currency}).format(Number(value));
                  return <li key={item.id} className="overflow-hidden rounded-xl border border-[#ded8c5] border-t-4 border-t-[#b18d32] bg-white">
                    {item.photo && <div className="relative"><img src={item.photo} alt={name} loading="lazy" className="aspect-[4/3] w-full object-cover"/><span className="absolute bottom-3 right-3 rounded bg-[#76570f] px-3 py-1 font-bold text-white">{pt ? 'Promoção' : 'Offer'}</span></div>}
                    <div className="p-4">
                      <p className="text-sm font-semibold text-[#76570f]">{restaurant.name} · {CITIES.find(city => city.id === restaurant.city)?.[language] ?? restaurant.city}</p>
                      <h3 className="mt-2 font-semibold">{name}</h3>
                      <p className="mt-1 text-sm text-[#555]">{item.referenceCode}</p>
                      <p className="mt-2 text-sm text-[#555] line-through">{money(item.price)}</p>
                      <p className="text-xl font-semibold text-emerald-800">{money(item.offerPrice!)}</p>
                      <Link href={`${restaurantPath}/${encodeURIComponent(restaurant.id)}`} className="mt-3 inline-block font-semibold text-emerald-700 underline">{pt ? 'Ver restaurante' : 'View restaurant'}</Link>
                    </div>
                  </li>;
                })}
              </ul> : <p className="mt-3 text-[#555]">{pt ? 'Não há promoções disponíveis nesta seleção.' : 'No active offers for this selection.'}</p>
            ) : matches.length > 0 ? (
              <ul className="mt-4 divide-y divide-[#e9e5db]">
                {matches.map(restaurant => (
                  <li key={restaurant.id} className="py-3">
                    <Link href={`${restaurantPath}/${encodeURIComponent(restaurant.id)}`} className="font-semibold text-emerald-700 underline underline-offset-4">
                      {restaurant.name}
                    </Link>
                    <p className="mt-1 text-sm text-[#555]">
                      {CITIES.find(item => item.id === restaurant.city)?.[language] ?? restaurant.city}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[#555]">{pt ? 'Ainda não há perfis Pro Verificados no AngolaLab para esta seleção.' : 'There are no Pro Verified AngolaLab profiles for this selection yet.'}</p>
            )}
            {(selected.id === 'restaurants' || selected.id === 'offers') && city && (
              <Link href={`/findme?lang=${language}&category=${selected.id}#findme-results`} className="mt-4 inline-block font-semibold text-emerald-700 underline underline-offset-4">
                {pt ? 'Ver em todas as cidades' : 'Show in all cities'}
              </Link>
            )}
          </section>
        )}
      </section>
    </main>
  );
}
