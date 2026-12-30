import FollowedBankFeed from '@/components/FollowedBankFeed';
import {followedBanks} from '@/lib/bank-follows';
import CollaborationMatches from '@/components/CollaborationMatches';
import FindMeTalentDiscovery from '@/components/FindMeTalentDiscovery';
import {publicTalentProjects} from '@/lib/talent-projects';
import {talentCollaborationFilter,talentCollaborationFilters,talentPath} from '@/lib/talent-project-fields';
import {industryProvinceFilter,industryProvinceOptions} from '@/lib/meacha-industry-regions';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { Fragment as ResearchFragment } from 'react';
import { publications, streams } from '@/lib/aeis-research';
import { researchTopics } from '@/lib/aeis-topics';
import DirectoryFollowButton from '@/components/DirectoryFollowButton';
import {getProfessionalProfile} from '@/lib/professional-profile';
import {getFppVisitorSettings} from '@/lib/fpp-visitor-storage';
import {ClerkProvider, SignOutButton} from '@clerk/nextjs';
import {enGB, ptPT} from '@clerk/localizations';
import {auth, currentUser} from '@clerk/nextjs/server';
import {accountsConfigured} from '@/lib/account-auth';
import {relationshipContext} from '@/lib/community-relationships';
import {publicTravelOffers} from '@/lib/travel-offers';
import {publicDestinations} from '@/lib/destination-images';
import AngolaLabIllustrationMark from '@/components/AngolaLabIllustrationMark';
import DestinationImage from '@/components/DestinationImage';
import TravelOfferCard from '@/components/TravelOfferCard';
import Link from 'next/link';
import { matchPostIntent, matchBankingTopic } from '@/lib/fpp-matching';
import { getPublishedFppPosts } from '@/lib/fpp-community';
import { prepareFppBusinessProfiles } from '@/lib/fpp-business-profile';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import { getRestaurantDirectory, getSavedMenu, prepareRestaurantDatabase, getPublishedRestaurant } from '@/lib/restaurant-data';
import { prepareTravelAgencies } from '@/lib/travel-agencies';
import { publicProIndustryProducts,publicFollowedIndustryProducts,followedIndustryPageSize } from '@/lib/industry-products';
import { followedIndustryProducers } from '@/lib/industry-follows';
import { changeIndustryFollow } from '@/app/industry/follow-actions';
import { producerId } from '@/lib/industry-producers';
import { industryGroupPath,industryPath,industrySectors } from '@/lib/industry-sectors';
import { numberLabel,unitLabel,industryProductName } from '@/lib/industry-product-labels';
import { publicProAccommodations } from '@/lib/accommodations';
import { publicAccommodationOffers } from '@/lib/accommodation-offers';
import { accommodationTypes } from '@/lib/accommodation-types';
import { CITIES, COUNTRIES } from '@/lib/store';

export const dynamic = 'force-dynamic';

const categories = [
  { id: 'research', en: 'Research', pt: 'Investigação' },
  { id: 'talent', en: 'Talent & Projects', pt: 'Talentos e Projectos' },
  { id: 'travel-offers', en: 'Travel offers', pt: 'Ofertas de viagem' },
  { id: 'banking', en: 'Banking services', pt: 'Serviços bancários' },
  { id: 'menus', en: 'Menus', pt: 'Menus' },
  { id: 'industry', en: 'Producer products', pt: 'Produtos' },
  { id: 'agencies', en: 'Travel agencies', pt: 'Agências de viagens' },
  { id: 'jobs', en: 'Jobs', pt: 'Emprego' },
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

async function prepareResearchFollows() {
 await executePrivateSql("CREATE TABLE IF NOT EXISTS aeis_stream_follows (user_id TEXT NOT NULL, stream TEXT NOT NULL, PRIMARY KEY(user_id,stream))");
}
async function changeResearchFollow(form: FormData) {
 'use server';
 const {userId}=await auth();
 const stream=form.get('stream');
 if (!userId || typeof stream!=='string' || !streams.some(s=>s===stream)) throw new Error('Invalid research follow');
 await prepareResearchFollows();
 await executePrivateSql(form.get('follow')==='1' ? 'INSERT OR IGNORE INTO aeis_stream_follows(user_id,stream) VALUES (?,?)' : 'DELETE FROM aeis_stream_follows WHERE user_id=? AND stream=?',[userId,stream]);
 revalidatePath('/findme');
 const query=new URLSearchParams({lang:form.get('lang')==='pt'?'pt':'en'});
 if(form.get('category')==='research') query.set('category','research');
 if(form.get('following')==='1') query.set('following','1');
 redirect('/findme?'+query.toString());
}
// Resolve the heading and logo from the same owned business; never use a followed business.
async function singleOwnedBusinessIdentity(userId: string): Promise<{name:string;photo:string}|null> {
  const queries = [
    "SELECT DISTINCT l.id, l.name, 'restaurant' AS kind FROM restaurant_owners o JOIN restaurant_listings l ON l.id=o.restaurant_id WHERE o.clerk_user_id=? LIMIT 2",
    "SELECT id, agency_name AS name, 'travel' AS kind FROM travel_agency_submissions WHERE owner_id=? LIMIT 2",
    "SELECT id, accommodation_name AS name, 'accommodation' AS kind FROM accommodation_submissions WHERE owner_id=? LIMIT 2",
    "SELECT id, legal_name AS name, 'bank' AS kind FROM bank_institutions_v1 WHERE owner_id=? LIMIT 2",
    "SELECT id, name, 'industry' AS kind FROM industry_producers WHERE owner_id=? LIMIT 2",
  ];
  try {
    const groups = await Promise.all(queries.map(async query => sqlRows(await executePrivateSql(query,[userId]))));
    const businesses = groups.flat();
    // A multi-business account is still a personal account; never choose an arbitrary business.
    if (businesses.length !== 1) return null;
    const business = businesses[0];
    const name = business.name?.trim();
    if (!name || !business.id) return null;
    const logoQuery =
      business.kind === 'restaurant' ? "SELECT g.photo_url AS photo FROM restaurant_logos g JOIN restaurant_owners o ON o.restaurant_id=g.restaurant_id WHERE g.restaurant_id=? AND o.clerk_user_id=? LIMIT 1" :
      business.kind === 'travel' ? "SELECT logo_image AS photo FROM travel_agency_submissions WHERE id=? AND owner_id=? LIMIT 1" :
      business.kind === 'accommodation' ? "SELECT logo_image AS photo FROM accommodation_submissions WHERE id=? AND owner_id=? LIMIT 1" : null;
    let photo = '';
    if (logoQuery) {
      // A missing legacy logo table or image must never hide a valid business name.
      try { photo = sqlRows(await executePrivateSql(logoQuery,[business.id,userId]))[0]?.photo?.trim() || ''; } catch {}
    }
    return {name,photo};
  } catch { return null; }
}

type MeAchaGroup='discover'|'talent'|'industry';
type MeAchaIdentity={name:string;photo:string;business:boolean};
async function readMeAchaIdentity(userId:string):Promise<MeAchaIdentity>{
 const [profile,settings,account,businessIdentity]=await Promise.all([getProfessionalProfile(userId).catch(()=>null),getFppVisitorSettings(userId).catch(()=>null),currentUser().catch(()=>null),singleOwnedBusinessIdentity(userId)]);
 const personalName=[profile?.displayName,account?.fullName,account?.username].map(name=>name?.trim()).find(name=>name&&!name.includes('@'))||'';
 return {name:businessIdentity?.name||personalName,photo:businessIdentity?businessIdentity.photo:settings?.photo||account?.imageUrl||'',business:Boolean(businessIdentity)};
}
function MeAchaNetworks({language,active}:{language:'pt'|'en';active:MeAchaGroup}){
 const pt=language==='pt';
 const networks=[['discover',pt?'Descubra no MeAcha':'Discover on FindMe'],['talent',pt?'Talentos e Projectos':'Talent & Projects'],['industry',pt?'Ligação Industrial':'Industry Connection']];
 return <nav aria-label={pt?'Redes MeAcha':'FindMe networks'} className="mt-5 grid gap-2 sm:grid-cols-3">
  {networks.map(([id,label])=><Link key={id} href={'/findme?'+new URLSearchParams({lang:language,...(id==='discover'?{}:{category:id})})} aria-current={active===id?'page':undefined} className={'rounded-xl border px-4 py-3 text-sm font-semibold '+(active===id?'border-[#b18d32] bg-[#fffdf8] text-[#76570f]':'border-[#b18d32] bg-white text-emerald-800 hover:bg-[#fbf7ed]')}>{label}</Link>)}
 </nav>;
}
function MeAchaAccountPanel({language,identity,group,followingHref}:{language:'pt'|'en';identity:MeAchaIdentity;group:MeAchaGroup;followingHref?:string}){
 const pt=language==='pt', identityName=identity.name,identityPhoto=identity.photo,identityIsBusiness=identity.business;
 const accountPath=pt?'/pt/conta':'/en/account';
 const profile=[accountPath,pt?'O meu perfil':'My profile'];
 const community=[pt?'/pt/profissionais':'/en/professionals',pt?'A minha comunidade':'My community'];
 const producers=['/findme?'+new URLSearchParams({lang:language,category:'industry',following:'1'})+'#findme-results',pt?'Todos os produtos dos produtores que sigo':'All products from producers I follow'];
 const links=group==='talent'?[profile,[talentPath(language)+'?view=mine',pt?'Os meus projectos':'My projects'],[pt?'/pt/conta/colaboracoes':'/en/account/collaborations',pt?'Pedidos de colaboração':'Collaboration requests'],community]:group==='industry'?[profile,producers,[industryPath(language),pt?'Explorar sectores e produtores':'Explore sectors and producers'],community]:[profile,[followingHref||'/findme?lang='+language+'&following=1',pt?'Negócios que sigo':'Businesses I follow'],producers,['/findme?lang='+language+'&category=banking',pt?'Bancos que sigo':'Banks I follow'],community];
 return <section aria-label={pt?'O seu espaço MeAcha':'Your FindMe space'} className="mt-6 rounded-xl border border-[#ded8c5] bg-white p-4 sm:p-5">
          <details className="group/account">
          <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 [&::-webkit-details-marker]:hidden">
            {identityPhoto?<img src={identityPhoto} alt="" className={identityIsBusiness?"size-12 shrink-0 rounded-full bg-white object-contain":"size-12 shrink-0 rounded-full object-cover"}/>:<span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#252a32] text-lg font-semibold text-[#D2AC37]">{identityName?identityName.slice(0,1).toUpperCase():<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-6"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>}</span>}
            <div className="min-w-0 flex-1"><h2 className="break-words text-lg font-semibold">{identityName?(pt?'Olá, ':'Hello, ')+identityName:(pt?'A sua conta AngolaLab':'Your AngolaLab account')}</h2><p className="text-sm text-[#555]">{pt?'O seu espaço MeAcha':'Your FindMe space'}</p></div>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5 shrink-0 text-[#76570f] transition-transform group-open/account:rotate-180"><path d="m6 9 6 6 6-6"/></svg>
          </summary>
          <div className="mt-3 grid max-w-sm gap-1 rounded-lg border border-[#ded8c5] bg-[#fffdf8] p-2">
            <Link href={pt?'/pt/conta':'/en/account'} className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-[#f2eee3]">{pt?'O meu perfil':'My profile'}</Link>
            <Link href={pt?'/pt/conta':'/en/account'} className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-[#f2eee3]">{pt?'Gerir a minha conta':'Manage my account'}</Link>
            <ClerkProvider localization={pt ? ptPT : enGB}><SignOutButton redirectUrl={'/findme?lang='+language}><button type="button" className="flex items-center gap-2 rounded-md border-t border-[#ded8c5] px-3 py-2 text-left text-sm font-semibold text-[#9b3030] hover:bg-[#fff0ed]"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5"><path d="M10 17l5-5-5-5M15 12H3M14 3h6a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-6"/></svg>{pt?'Terminar sessão':'Sign out'}</button></SignOutButton></ClerkProvider>
          </div>
          </details>
          <nav className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label={pt?'O meu espaço':'My space'}>
            {links.map(([href,label])=><Link key={href+'-'+label} className="rounded-lg border border-[#ded8c5] p-3 text-sm font-semibold hover:border-[#b18d32] focus-visible:ring-2 focus-visible:ring-[#b18d32]" href={href}>{label}</Link>)}
          </nav>
        </section>;
}
async function talentAccountIdentity(){
 if(!accountsConfigured())return null;
 try{const {userId}=await auth();return userId?await readMeAchaIdentity(userId):null;}catch{return null;}
}

export default async function FindMe({ searchParams }: PageProps<'/findme'>) {
  const params = await searchParams;
  const language = params.lang === 'pt' ? 'pt' : 'en';
  const pt = language === 'pt';
  if(params.category==='collaboration')return <CollaborationMatches language={language} postId={params.post}/>;
  const city = CITIES.find(item => item.id === params.city);
  const country = COUNTRIES.find(item => item.id === city?.country);
  const location = city && country ? `${city[language]}, ${country[language]}` : '';

  // Talent discovery has its own page view; never query business discovery for it.
  if(params.category==='talent'){
    const page=typeof params.talentPage==='string'&&/^\d{1,5}$/.test(params.talentPage)?Math.max(1,Number(params.talentPage)):1;
    const filter=talentCollaborationFilter(params.collaboration)?params.collaboration:undefined;
    const [rows,identity]=await Promise.all([publicTalentProjects(undefined,page,filter).catch(()=>null),talentAccountIdentity()]);
    return <main className="min-h-screen bg-[#f3f2ef] text-[#242424]"><section className="page-rail py-12">
      <Link href={'/findme?lang='+language} className="text-sm font-semibold text-emerald-800 underline">← {pt?'Voltar ao MeAcha':'Back to FindMe'}</Link>
      <h1 className="mt-4 text-4xl font-semibold">{pt?'Talentos e Projectos':'Talent & Projects'}</h1>
      <p className="mt-3 text-[#555]">{pt?'Descobre competências e projectos publicados pela comunidade.':'Discover published skills and projects from the community.'}</p>
      <MeAchaNetworks language={language} active="talent"/>
      {identity&&<MeAchaAccountPanel language={language} identity={identity} group="talent"/>}
      <div id="findme-results" className="mt-6 space-y-4 scroll-mt-28">
        <h2 className="text-2xl font-semibold">{pt?'Descubra talentos e projectos':'Discover talent & projects'}</h2>
        <nav className="flex flex-wrap gap-2" aria-label={pt?'Filtrar colaboração':'Filter collaboration'}>
          {(['all',...Object.keys(talentCollaborationFilters)] as const).map(key=>{
            const choice=talentCollaborationFilter(key)?key:undefined;
            const q=new URLSearchParams({lang:language,category:'talent',...(city?{city:city.id}:{}),...(choice?{collaboration:choice}:{})});
            return <Link key={key} href={'/findme?'+q+'#findme-results'} aria-current={filter===choice?'page':undefined} className={'rounded-lg border px-4 py-2 text-sm font-semibold '+(filter===choice?'border-[#242424] bg-[#242424] text-white':'border-[#ded8c5] bg-white hover:border-[#76570f]')}>{choice?talentCollaborationFilters[choice][language]:(pt?'Todos':'All')}</Link>;
          })}
        </nav>
        <FindMeTalentDiscovery language={language} rows={rows} page={page} city={city?.id} collaboration={filter}/>
      </div>
    </section></main>;
  }
  const selected = categories.find(category => category.id === params.category);
  const industrySelected=selected?.id==='industry';
  const industryProvince=industrySelected&&industryProvinceFilter(params.industryProvince)?params.industryProvince:undefined;
  const all = !selected;
  const postId = typeof params.post === 'string' && /^[a-f0-9-]{36}$/.test(params.post) ? params.post : undefined;
  const post = postId ? (await getPublishedFppPosts(postId).catch(() => []))[0] : undefined;
  const intent = post ? matchPostIntent(post.title, post.body) : null;
  const wholesale = selected?.id === 'businesses' && intent === 'wholesale-food';
  const directory = (all || selected?.id === 'restaurants' || selected?.id === 'offers' || selected?.id === 'menus' || selected?.id === 'jobs' || wholesale) ? await getRestaurantDirectory() : null;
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
  const travel=(all || selected?.id==='travel-offers')?await (async()=>{
    try{
      const records=await publicDestinations();
      const normalize=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
      const text=normalize(post?post.title+' '+post.body:'');
      const escape=(value:string)=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      const destinations=records.filter(d=>[d.pt,d.en].some(n=>new RegExp('\\b(?:para|ate|to|bound for)\\s+'+escape(normalize(n))+'\\b').test(text)));
      const origins=records.filter(d=>[d.pt,d.en].some(n=>new RegExp('\\b(?:de|desde|from)\\s+'+escape(normalize(n))+'\\b').test(text)));
      const offers=(await publicTravelOffers(undefined,true)).filter(o=>(!postId||(intent==='travel-offers'&&destinations.some(d=>d.id===o.destination_id)))&&(!origins.length||origins.some(d=>d.id===o.origin_id))&&(!city||records.some(d=>d.id===o.origin_id&&normalize(d[language])===normalize(city[language]))));
      return {records,offers};
    }catch{travelUnavailable=true;return {records:[],offers:[]};}
  })():null;
  let discoveryUnavailable = false;
  const profiles = (all || selected?.id === 'menus' || selected?.id === 'jobs' || selected?.id === 'restaurants') ? await Promise.all(restaurants.map(async restaurant => {
    try { return await getPublishedRestaurant(restaurant.id, language); } catch { discoveryUnavailable = true; return null; }
  })) : [];
  const publicProfiles = profiles.filter(p => p && p.status === 'verified' && p.profilePlan === 'pro');
  const agencies = (all || selected?.id === 'agencies' || selected?.id === 'jobs') ? await (async () => {
    try {
      await prepareTravelAgencies();
      return sqlRows(await executePrivateSql("SELECT id,agency_name,city,country,cover_image,employment_status FROM travel_agency_submissions WHERE status='basic' AND verified_at IS NOT NULL AND pro_at IS NOT NULL ORDER BY agency_name LIMIT 100")).filter(a => !city || (a.city === city.id && a.country === city.country));
    } catch { discoveryUnavailable = true; return []; }
  })() : [];
  const accommodations = (all || selected?.id === 'hotels' || selected?.id === 'jobs') ? await publicProAccommodations(city).catch(() => { discoveryUnavailable = true; return []; }) : [];
  const accommodationOffers=(all||selected?.id==='offers'||selected?.id==='hotels')?await publicAccommodationOffers(undefined,city).catch(()=>{discoveryUnavailable=true;return [];}):[];
  const accommodationPath = pt ? '/pt/alojamentos' : '/en/accommodation';
  const restaurantPath = pt ? '/pt/restaurantes' : '/en/restaurants';

  const agencyPath = pt ? '/pt/viagens' : '/en/travelling';
  const cards: {id:string;href:string;title:string;label:string;detail:string;image?:string|null;price?:string;destination?:string;extra?:string;restaurantImage?:boolean;menuConfirmedAt?:string|null;hotelImage?:boolean;industryProducerId?:string;industryIllustration?:boolean;industrySummary?:string;industryDate?:string;industryHiring?:boolean}[] = [];
  const money = (value: string | number, country: string) => new Intl.NumberFormat(pt?'pt-PT':'en-GB',{style:'currency',currency:country==='GB'?'GBP':country==='PT'?'EUR':'AOA'}).format(Number(value));
  for (const p of publicProfiles) {
    if (!p) continue;
    const href = restaurantPath+'/'+encodeURIComponent(p.id);
    if (all || selected?.id==='restaurants') cards.push({id:'restaurant-'+p.id,href,title:p.name,label:pt?'Restaurante':'Restaurant',detail:CITIES.find(c=>c.id===p.city)?.[language]??p.city,image:p.photos[0]});
    if (all || selected?.id==='menus') for (const item of p.menuItems??[]) {
      if (item.availability!=='available') continue;
      const promo=item.offerPrice!=null && Number(item.offerPrice)<Number(item.price);
      cards.push({id:'menu-'+p.id+'-'+item.id,href,title:pt?item.name:item.nameEn||item.name,label:promo?(pt?'Promoção':'Offer'):(pt?'Item do menu':'Menu item'),detail:p.name,image:item.photo||p.photos[0],restaurantImage:!item.photo&&Boolean(p.photos[0]),menuConfirmedAt:item.confirmedAt,price:money(promo?item.offerPrice!:item.price,p.country)});
    }
    if ((all || selected?.id==='jobs') && p.employmentStatus==='hiring') cards.push({id:'job-'+p.id,href,title:pt?'Vagas de emprego disponíveis':'Job vacancies available',label:pt?'Emprego':'Jobs',detail:p.name,image:p.photos[0]});
  }
  for (const a of agencies) {
    if (!a.id || !a.agency_name) continue;
    const href=agencyPath+'/'+encodeURIComponent(a.id);
    if (all || selected?.id==='agencies') cards.push({id:'agency-'+a.id,href,title:a.agency_name,label:pt?'Agência de viagens':'Travel agency',detail:CITIES.find(c=>c.id===a.city)?.[language]??a.city??'',image:a.cover_image});
    if ((all || selected?.id==='jobs') && a.employment_status==='hiring') cards.push({id:'agency-job-'+a.id,href,title:pt?'Vagas de emprego disponíveis':'Job vacancies available',label:pt?'Emprego':'Jobs',detail:a.agency_name,image:a.cover_image});
  }
  for (const a of accommodations) {
    if (!a.id || !a.accommodation_name) continue;
    const href=accommodationPath+'/'+encodeURIComponent(a.id);
    const detail=[CITIES.find(c=>c.id===a.city)?.[language]??a.city,COUNTRIES.find(c=>c.id===a.country)?.[language]??a.country].filter(Boolean).join(', ');
    const image=a.has_cover==='1'?'/api/accommodation/photo/'+encodeURIComponent(a.id)+'/cover':null;
    const label=accommodationTypes.find(t=>t.id===a.accommodation_type)?.[language]??(pt?'Alojamento':'Accommodation');
    if (all || selected?.id==='hotels') cards.push({id:'hotel-'+a.id,href,title:a.accommodation_name,label,detail,image});
    if ((all || selected?.id==='jobs') && a.employment_status==='hiring') cards.push({id:'hotel-job-'+a.id,href,title:pt?'Vagas de emprego disponíveis':'Job vacancies available',label:pt?'Emprego':'Jobs',detail:a.accommodation_name,image});
  }
  for(const o of accommodationOffers){
    if(!o.id||!o.accommodation_id||!o.title)continue;
    cards.push({id:'hotel-offer-'+o.id,href:accommodationPath+'/'+encodeURIComponent(o.accommodation_id)+'#offer-'+o.id,title:o.title,label:pt?'Oferta de alojamento':'Accommodation offer',detail:o.accommodation_name??'',image:o.has_cover==='1'?'/api/accommodation/photo/'+encodeURIComponent(o.accommodation_id)+'/cover':null,hotelImage:o.has_cover==='1',price:new Intl.NumberFormat(pt?'pt-PT':'en-GB',{style:'currency',currency:o.currency??'AOA'}).format(Number(o.price_minor)/100),extra:pt?'Por noite':'Per night'});
  }
  if (travel) for (const o of travel.offers) {
    if (!o.id || !o.agency_id) continue;
    const name = (id:string|null) => travel.records.find(d=>d.id===id)?.[language]??id??'';
    cards.unshift({id:'travel-'+o.id,href:agencyPath+'/'+encodeURIComponent(o.agency_id)+'#offer-'+o.id,title:name(o.origin_id)+' → '+name(o.destination_id),label:pt?'Oferta de viagem':'Travel offer',detail:o.agency_name??'',destination:o.destination_id??'',price:new Intl.NumberFormat(pt?'pt-PT':'en-GB',{style:'currency',currency:o.currency??'AOA'}).format(Number(o.fare_minor)/100),extra:pt?'Por pessoa':'Per person'});
  }
  if (selected?.id==='offers') for (const {restaurant,item} of offers) cards.push({id:'offer-'+restaurant.id+'-'+item.id,href:restaurantPath+'/'+encodeURIComponent(restaurant.id),title:pt?item.name:item.nameEn||item.name,label:pt?'Promoção':'Offer',detail:restaurant.name,image:item.photo||restaurant.photos[0],restaurantImage:!item.photo&&Boolean(restaurant.photos[0]),menuConfirmedAt:item.confirmedAt,price:money(item.offerPrice!,restaurant.country)});
  const followed = new Set<string>();
 const researchFollowed = new Set<string>();
 let researchFollowUnavailable = false;
  let followingUnavailable = false;
  let signedIn = false;
  let currentUserId:string|undefined;
  let identityName = '';
  let identityPhoto = '';
  let identityIsBusiness = false;
  let personalRoute: string | undefined;
  const targetRoutes = new Map<string,string>();
  if (accountsConfigured()) {
    try {
      const {userId} = await auth();
      signedIn = Boolean(userId);
      currentUserId=userId??undefined;
 if(userId) { try { await prepareResearchFollows(); for(const row of sqlRows(await executePrivateSql('SELECT stream FROM aeis_stream_follows WHERE user_id=?',[userId]))) if(row.stream) researchFollowed.add(row.stream); } catch { researchFollowUnavailable=true; } }
      if (userId) {
        const identity = await readMeAchaIdentity(userId);
        identityName=identity.name; identityPhoto=identity.photo; identityIsBusiness=identity.business;
        const profiles = await relationshipContext();
        const source = 'person:'+userId;
        personalRoute = profiles.find(p=>p.key===source && p.owners.includes(userId))?.route;
        for (const p of profiles) if (p.key.startsWith('restaurant:') || p.key.startsWith('travel:')) targetRoutes.set(p.key,p.route);
        const rows = sqlRows(await executePrivateSql("SELECT target FROM community_relationships WHERE source=? UNION SELECT 'travel:'||business_id AS target FROM community_business_follows WHERE user_id=? AND business_type='travel'",[source,userId]));
        const targets = new Set(rows.map(row=>row.target));
        for (const p of profiles) if (targets.has(p.key)) followed.add(p.key);
        // Legacy direct agency follows are also valid without a community directory profile.
        const legacy = sqlRows(await executePrivateSql("SELECT a.id FROM community_business_follows f JOIN travel_agency_submissions a ON a.id=f.business_id WHERE f.user_id=? AND f.business_type='travel' AND a.status='basic' AND a.verified_at IS NOT NULL",[userId]));
        for (const row of legacy) if (row.id) followed.add('travel:'+row.id);
      }
    } catch { followingUnavailable = true; followed.clear(); }
  }
  let industryFollows:Awaited<ReturnType<typeof followedIndustryProducers>>=[];
  let industryFollowUnavailable=false;
  if(currentUserId&&industrySelected){
    try{industryFollows=await followedIndustryProducers(currentUserId);for(const row of industryFollows)if(row.producer_id)followed.add('industry:'+row.producer_id);}catch{industryFollowUnavailable=true;}
  }
  let hasBankFollows=false;
  let bankFollowUnavailable=false;
  if(currentUserId&&(all||selected?.id==='banking')){
    try{const rows=await followedBanks(currentUserId);hasBankFollows=rows.length>0;for(const row of rows)if(row.id&&row.active==='1')followed.add('bank:'+row.id);}catch{bankFollowUnavailable=true;}
  }
  const producerFollowingOnly=signedIn&&selected?.id==='industry'&&params.following==='1';
  const industryPage=producerFollowingOnly&&typeof params.industryPage==='string'&&/^\d{1,5}$/.test(params.industryPage)?Math.max(1,Number(params.industryPage)):1;
  const selectedProducer=producerFollowingOnly&&producerId(params.producer)?params.producer:undefined;
  const industryProducts=industrySelected&&!postId?await (async()=>{
    try{
      if(producerFollowingOnly&&currentUserId)return await publicFollowedIndustryProducts(currentUserId,city,industryPage,selectedProducer,industryProvince);
      return await publicProIndustryProducts(city,false,industryProvince);
    }catch{discoveryUnavailable=true;return [];}
  })():[];
  const moreIndustry=producerFollowingOnly&&industryProducts.length>followedIndustryPageSize;
  if(moreIndustry)industryProducts.length=followedIndustryPageSize;
  for(const item of industryProducts){
    const sector=industrySectors.find(s=>s.id===item.sector);
    if(!sector||!item.id||!item.producer_id||!item.name||!item.province)continue;
    const url=industryGroupPath(language,sector,item.name,item.province)+'&listing='+encodeURIComponent(item.id)+'#'+encodeURIComponent(item.id);
    const forecast=item.availability==='forecast';
    cards.push({id:'industry-'+item.id,href:url,title:industryProductName(item.name,language),label:sector.title[language]+' · '+(forecast?(pt?'Previsão':'Forecast'):(pt?'Disponibilidade declarada':'Reported supply')),
      detail:[item.producer_name,item.municipality,item.province].filter(Boolean).join(' · '),image:item.photo_id?'/api/industry/product-photo/'+item.photo_id:null,
      price:item.price_aoa?numberLabel(item.price_aoa,language)+' AOA / '+unitLabel(item.unit,language):undefined,
      industryProducerId:item.producer_id,industryHiring:item.hiring==='1',industryIllustration:Boolean(item.photo_illustration_id),industrySummary:(forecast?(pt?'Quantidade prevista: ':'Forecast quantity: '):(pt?'Quantidade declarada: ':'Reported quantity: '))+numberLabel(item.quantity,language)+' '+unitLabel(item.unit,language),
      industryDate:(forecast?(pt?'Data prevista: ':'Expected date: '):(pt?'Disponível desde: ':'Available since: '))+(item.available_on?.split('-').reverse().join('/')??'')+' · '+(pt?'Válido até: ':'Valid until: ')+(item.expires_on?.split('-').reverse().join('/')??'')});
  }
  const businessKey = (card: typeof cards[number]) => {
    if(card.industryProducerId)return 'industry:'+card.industryProducerId;
    const href = card.href.split('#')[0];
    const prefix = href.startsWith(accommodationPath+'/') ? 'accommodation:' : href.startsWith(agencyPath+'/') ? 'travel:' : 'restaurant:';
    return prefix+decodeURIComponent(href.split('/').pop()??'');
  };
  const followsBusiness = (card: typeof cards[number]) => followed.has(businessKey(card));
  const followingOnly = signedIn && all && params.following === '1';
  const discoveryQuery = new URLSearchParams([['lang',language],...(city?[['city',city.id]]:[])]);
  const followingQuery = new URLSearchParams(discoveryQuery);
  followingQuery.set('following','1');
  const industryFollowingQuery=(producer?:string,page=1)=>{
    const q=new URLSearchParams({lang:language,category:'industry',following:'1'});
    if(city)q.set('city',city.id);
    if(industryProvince)q.set('industryProvince',industryProvince);
    if(producer)q.set('producer',producer);
    if(page>1)q.set('industryPage',String(page));
    return '/findme?'+q.toString()+'#findme-results';
  };
  const industryReturn=new URLSearchParams(discoveryQuery);
  if(selected?.id==='industry')industryReturn.set('category','industry');
  if(producerFollowingOnly)industryReturn.set('following','1');
  if(selectedProducer)industryReturn.set('producer',selectedProducer);
  if(industryProvince)industryReturn.set('industryProvince',industryProvince);
  if(producerFollowingOnly&&industryPage>1)industryReturn.set('industryPage',String(industryPage));
  const producerFollowMessages:Record<string,string>={
    followed:pt?'Agora segue este produtor.':'You are now following this producer.',
    unfollowed:pt?'Deixou de seguir este produtor.':'You unfollowed this producer.',
    'not-eligible':pt?'Produtor já seguido ou não elegível para seguir.':'Producer already followed or no longer eligible.',
    'sign-in':pt?'Entre com uma conta com contacto verificado.':'Sign in with a verified contact.',
    invalid:pt?'Pedido inválido.':'Invalid request.',
    unavailable:pt?'Não foi possível actualizar a relação.':'Unable to update this relationship.'
  };
  // V1: deterministic diversity, not behavioural tracking. Only rank already eligible cards.
  const rankedCards = (() => {
    if (!all) return cards;
    const groups = new Map<string, typeof cards>();
    const business = (card: typeof cards[number]) => card.industryProducerId?'industry:'+card.industryProducerId:card.href.split('#')[0];
    const kind = (card: typeof cards[number]) => card.id.startsWith('hotel-offer-') ? 'hotel-offer' : card.id.startsWith('hotel-job-') || card.id.startsWith('agency-job-') || card.id.startsWith('job-') ? 'job' : card.id.split('-')[0];
    for (const card of cards) {
      if (followingOnly && !followsBusiness(card) && !card.industryProducerId) continue;
      const key = business(card);
      const group = groups.get(key) ?? [];
      group.push(card);
      groups.set(key, group);
    }
    const result: typeof cards = [];
    const served = new Map<string, number>();
    let previousBusiness = '', previousKind = '';
    while (groups.size) {
      const keys = [...groups.keys()];
      const alternatives = keys.filter(key => key !== previousBusiness);
      const eligible = alternatives.length ? alternatives : keys;
      eligible.sort((a,b) => (served.get(a)??0)-(served.get(b)??0) ||
        Number(!followsBusiness(groups.get(a)![0]))-Number(!followsBusiness(groups.get(b)![0])) ||
        Number(!groups.get(a)!.some(card=>kind(card)!==previousKind))-Number(!groups.get(b)!.some(card=>kind(card)!==previousKind)));
      const key = eligible[0];
      const group = groups.get(key)!;
      const index = group.findIndex(card=>kind(card)!==previousKind);
      const card = group.splice(index < 0 ? 0 : index,1)[0];
      result.push(card);
      served.set(key,(served.get(key)??0)+1);
      previousBusiness=key;
      previousKind=kind(card);
      if (!group.length) groups.delete(key);
    }
    return result;
  })();
  const bankingTopic = selected?.id==='research' && intent==='banking-research' && post ? matchBankingTopic(post.title,post.body) : null;
  const bankingResearch = bankingTopic ? await publications('banking').then(rows=>rows.filter(p=>p.topic===bankingTopic)).catch(()=>null) : null;
  const showResearch = !bankingTopic && ( selected?.id==='research' || followingOnly || (all && !city && !postId));
  const research = showResearch ? await Promise.all(streams.map(s=>publications(s))).then(groups=>groups.flat().filter(p=>p.reference==='AEIS-BI-141226-006' && (!followingOnly || researchFollowed.has(p.stream)))).catch(()=>[]) : [];
  const discovery = all || ['menus','agencies','jobs','restaurants','travel-offers','offers','hotels','industry'].includes(selected?.id??'');
  return (
    <main className="min-h-screen bg-[#f3f2ef] text-[#242424]">
      <section className="page-rail py-12">
        {industrySelected?<div>
          <Link href={'/findme?lang='+language} className="text-sm font-semibold text-emerald-800 underline">← {pt?'Voltar ao MeAcha':'Back to FindMe'}</Link>
          <h1 className="mt-4 text-4xl font-semibold">{pt?'Ligação Industrial':'Industry Connection'}</h1>
          <p className="mt-3 text-[#555]">{pt?'Descobre produtos de produtores Pro Verificados.':'Discover products from Pro Verified producers.'}</p>
          <MeAchaNetworks language={language} active="industry"/>
          {signedIn&&<MeAchaAccountPanel language={language} identity={{name:identityName,photo:identityPhoto,business:identityIsBusiness}} group="industry"/>}
          <Link href={industryPath(language)} className="mt-4 inline-block rounded-lg border border-[#b18d32] bg-white px-4 py-2 text-sm font-semibold text-emerald-800">{pt?'Explorar sectores e produtores':'Explore sectors and producers'} →</Link>
        </div>:<>
        <h1 className="text-4xl font-semibold">{pt ? 'MeAcha' : 'FindMe'}</h1>
        <p className="mt-3 text-[#555]">
          {location
            ? (pt ? `Escolha o que procura em ${location}.` : `Choose what to explore in ${location}.`)
            : (pt ? 'Escolha o que procura.' : 'Choose what you want to explore.')}
        </p>
        <p className="mt-2 text-sm text-[#555]">{selected?.id==='banking'||followingOnly?(pt?'As ofertas bancárias apresentadas são dos bancos verificados que escolheu seguir.':'Banking offers are from verified banks you choose to follow.'):(pt?'O MeAcha apresenta perfis empresariais Pro Verificados e investigação publicada.':'FindMe features Pro Verified business profiles and published research.')}</p>
        <a href={'/findme/opportunities?lang='+(pt?'pt':'en')} className="mt-3 inline-block text-sm font-semibold text-emerald-800 underline">{pt?'MeAcha Plus · Inteligência de procura':'MeAcha Plus · Demand Intelligence'}</a>
        <div className="mt-5 grid gap-3 sm:grid-cols-2"><Link href={'/findme?'+new URLSearchParams({lang:language,category:'talent'})} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#b18d32] bg-white p-4 hover:bg-[#fbf7ed]"><span><span className="block font-semibold text-emerald-800">{pt?'Talentos e Projectos':'Talent & Projects'}</span><span className="mt-1 block text-sm text-[#555]">{pt?'Descobre competências e potenciais colaboradores da comunidade.':'Discover skills and potential collaborators from the community.'}</span></span><span className="text-sm font-semibold text-[#76570f]">{pt?'Explorar':'Explore'} →</span></Link>
          <Link href={'/findme?'+new URLSearchParams({lang:language,category:'industry'})} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#b18d32] bg-white p-4 hover:bg-[#fbf7ed]"><span><span className="block font-semibold text-emerald-800">{pt?'Ligação Industrial':'Industry Connection'}</span><span className="mt-1 block text-sm text-[#555]">{pt?'Descobre produtores, produtos e oportunidades na indústria.':'Discover producers, products and industrial opportunities.'}</span></span><span className="text-sm font-semibold text-[#76570f]">{pt?'Explorar':'Explore'} →</span></Link>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:gap-3">
          <Link href={(pt?'/pt/ia/galeria':'/en/ai/gallery')+'?from=meacha'} className="flex min-h-11 min-w-0 items-center justify-between gap-2 rounded-lg border border-[#b18d32] bg-white px-3 py-2.5 text-sm font-semibold leading-snug text-[#76570f] hover:bg-[#fbf7ed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] sm:px-4"><span className="min-w-0 break-words">{pt?'IA Galeria da AngolaLab':'AngolaLab AI Gallery'}</span><span aria-hidden="true" className="shrink-0">→</span></Link>
          <a href={'https://angolalab-63iw-git-feature-global-a84e48-oswaldodeal-s-projects.vercel.app/'+language+'/tech-academy?from=meacha'} className="flex min-h-11 min-w-0 items-center justify-between gap-2 rounded-lg border border-[#b18d32] bg-white px-3 py-2.5 text-sm font-semibold leading-snug text-[#76570f] hover:bg-[#fbf7ed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] sm:px-4"><span className="min-w-0 break-words">Tech Academy</span><span aria-hidden="true" className="shrink-0">→</span></a>
        </div>
        {signedIn && <MeAchaAccountPanel language={language} identity={{name:identityName,photo:identityPhoto,business:identityIsBusiness}} group="discover" followingHref={'/findme?'+followingQuery.toString()}/>}
        <ul aria-label={pt ? "Categorias" : "Categories"} className="mt-7 flex gap-2 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <li className="shrink-0"><Link href={`/findme?${new URLSearchParams([["lang",language],...(city?[["city",city.id]]:[])])}`} aria-current={all && !followingOnly ? "true" : undefined} className={`block whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-semibold ${all && !followingOnly ? "border-[#242424] bg-[#242424] text-white" : "border-[#ded8c5] bg-white"}`}>{pt ? "Todos" : "All"}</Link></li>
          {signedIn&&<li className="shrink-0"><Link href={'/findme?'+followingQuery.toString()} aria-current={followingOnly?'true':undefined} className={`block whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-semibold ${followingOnly?'border-[#242424] bg-[#242424] text-white':'border-[#ded8c5] bg-white'}`}>{pt?'A seguir':'Following'}</Link></li>}
          {categories.filter(category=>category.id!=='talent'&&category.id!=='industry').map(category => {
            const query = new URLSearchParams({ lang: language, category: category.id });
            if (city) query.set('city', city.id);
            const active = selected?.id === category.id;
            return (
              <li key={category.id} className="shrink-0">
                <Link href={`/findme?${query}#findme-results`} aria-current={active ? 'true' : undefined}
                  className={`block whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-semibold hover:border-[#76570f] focus-visible:outline-2 focus-visible:outline-offset-4 ${active ? 'border-[#242424] bg-[#242424] text-white' : 'border-[#ded8c5] bg-white'}`}>
                  {category[language]}
                </Link>
              </li>
            );
          })}
        </ul>
        {signedIn && !followingUnavailable && followed.size>0 && <p className="mt-3 text-sm text-[#555]">{pt?'Os negócios que segue têm prioridade.':'Businesses you follow receive priority.'}</p>}
        {signedIn && !followingUnavailable && followed.size===0 && <p className="mt-3 text-sm text-[#555]">{pt?'Não foram encontrados negócios seguidos pelo seu perfil pessoal.':'No followed businesses were found for your personal profile.'}</p>}
        {followingUnavailable && <p role="status" className="mt-3 text-sm text-[#555]">{pt?'A prioridade dos negócios que segue está temporariamente indisponível.':'Followed business priority is temporarily unavailable.'}</p>}
        </>}
        {(discovery || selected?.id==='research') && (
          <section id="findme-results" className="mt-6 space-y-6 scroll-mt-28">
            <h2 className="text-2xl font-semibold">{producerFollowingOnly?(pt?'Produtores que sigo':'Producers I follow'):followingOnly?(pt?'Conteúdos que sigo':'Content I follow'):all?(pt?'Descubra no MeAcha':'Discover on FindMe'):selected?.[language]}</h2>
            {industrySelected&&<div className="space-y-2">
              <nav aria-label={pt?'Províncias':'Provinces'} className="flex flex-wrap gap-2">
                {(['all',...Object.keys(industryProvinceOptions)] as const).map(key=>{
                  const choice=industryProvinceFilter(key)?key:undefined;
                  const q=new URLSearchParams({lang:language,category:'industry',...(producerFollowingOnly?{following:'1'}:{}),...(selectedProducer?{producer:selectedProducer}:{}),...(choice?{industryProvince:choice}:{})});
                  return <Link key={key} href={'/findme?'+q+'#findme-results'} aria-current={industryProvince===choice?'page':undefined} className={'rounded-lg border px-4 py-2 text-sm font-semibold '+(industryProvince===choice?'border-[#242424] bg-[#242424] text-white':'border-[#ded8c5] bg-white hover:border-[#76570f]')}>{choice?industryProvinceOptions[choice][language]:(pt?'Todos':'All')}</Link>;
                })}
                <span aria-disabled="true" title={pt?'A expansão internacional está planeada.':'International expansion is planned.'} className="rounded-lg border border-[#ded8c5] bg-white px-4 py-2 text-sm text-[#555]">{pt?'Internacional · em breve':'International · planned'}</span>
              </nav>
            </div>}
            {typeof params.producerFollow==='string'&&Object.prototype.hasOwnProperty.call(producerFollowMessages,params.producerFollow)&&<p role="status" className="rounded-lg border border-[#ded8c5] bg-white p-3 text-sm font-semibold">{producerFollowMessages[params.producerFollow]}</p>}
            {industryFollowUnavailable&&<p role="status" className="text-sm text-[#555]">{pt?'Não foi possível carregar os produtores que segue.':'Unable to load the producers you follow.'}</p>}
            {signedIn&&selected?.id==='industry'&&!producerFollowingOnly&&<Link href={industryFollowingQuery()} className="inline-flex rounded-lg border border-[#b18d32] bg-white px-4 py-2 text-sm font-semibold text-emerald-800">{pt?'Produtores que sigo':'Producers I follow'} →</Link>}
            {followingOnly&&bankFollowUnavailable&&<p role="status" className="text-sm text-[#555]">{pt?'Não foi possível carregar os bancos que segue.':'Unable to load the banks you follow.'}</p>}
            {followingOnly&&hasBankFollows&&<FollowedBankFeed language={language} userId={currentUserId} city={city}/>}
            {producerFollowingOnly&&<div className="space-y-3"><Link href={'/findme?lang='+language+'&category=industry'} className="inline-block text-sm font-semibold text-emerald-800 underline">{pt?'Explorar todos os produtos':'Explore all products'}</Link>
              {industryFollows.length>0&&<details className="rounded-xl border border-[#ded8c5] bg-white p-4" open={Boolean(selectedProducer)||undefined}><summary className="cursor-pointer font-semibold">{pt?'Gerir produtores que sigo':'Manage followed producers'} · {industryFollows.length}</summary>
                {selectedProducer&&<Link href={industryFollowingQuery()} className="mt-3 inline-block text-sm font-semibold text-emerald-800 underline">{pt?'Ver todos os produtores que sigo':'Show all followed producers'}</Link>}
                <ul className="mt-3 divide-y divide-[#ded8c5]">{industryFollows.map(row=><li key={row.producer_id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="font-semibold">{row.producer_name??(pt?'Produtor indisponível':'Producer unavailable')}</p><p className="text-xs text-[#555]">{row.pro_active==='1'?(row.province??''):(pt?'Sem participação Pro activa':'No active Pro participation')}</p>{row.pro_active==='1'&&row.producer_id&&<Link href={industryFollowingQuery(row.producer_id)} className="mt-1 inline-block text-sm font-semibold text-emerald-800 underline">{pt?'Ver todos os produtos deste produtor':'View all products from this producer'}</Link>}</div>
                <form action={changeIndustryFollow}><input type="hidden" name="id" value={row.producer_id??''}/><input type="hidden" name="lang" value={language}/><input type="hidden" name="decision" value="unfollow"/><input type="hidden" name="returnQuery" value={industryReturn.toString()}/><button className="rounded-lg border border-[#b18d32] px-3 py-2 text-sm font-semibold text-[#76570f]">{pt?'Deixar de seguir':'Unfollow'}</button></form></li>)}</ul>
              </details>}
            </div>}
            {(directory?.unavailable || travelUnavailable || discoveryUnavailable || offersUnavailable) && <p role="status" className="text-sm text-[#555]">{pt?'Alguns registos estão temporariamente indisponíveis.':'Some listings are temporarily unavailable.'}</p>}
            {bankingTopic && <article className="rounded-xl border border-[#ded8c5] bg-white p-5">
              <p className="text-xs font-semibold text-[#76570f]">ANGOLALAB · AEIS</p>
              <h3 className="mt-2 text-xl font-semibold">{pt?'Inteligência Bancária':'Banking Intelligence'} · {researchTopics.banking.find(t=>t[0]===bankingTopic)?.[pt?2:1]??bankingTopic}</h3>
              <p className="mt-2 text-sm text-[#555]">{pt?'Investigação relacionada com a sua publicação. Não é uma oferta bancária nem confirma disponibilidade ou aprovação.':'Research related to your post. This is not a bank offer or confirmation of availability or approval.'}</p>
              {bankingResearch===null?<p className="mt-3 text-sm">{pt?'Publicações temporariamente indisponíveis.':'Publications temporarily unavailable.'}</p>:bankingResearch.length===0?<p className="mt-3 text-sm">{pt?'Ainda não existem publicações neste tema.':'No published research in this topic yet.'}</p>:<ul className="mt-3 space-y-2">{bankingResearch.map(p=><li key={p.id}><Link className="font-semibold text-emerald-800 underline" href={'/'+language+'/aeis/banking?topic='+bankingTopic+'#research-'+encodeURIComponent(p.id)}>{pt?p.title_pt:p.title_en}</Link></li>)}</ul>}
              <Link href={'/'+language+'/aeis/banking?topic='+bankingTopic} className="mt-4 inline-block font-semibold text-emerald-800 underline">{pt?'Explorar investigação':'Explore research'} →</Link>
            </article>}
            <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {selected?.id==='research' && research.map(p=><article key={p.id} className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#ded8c5] bg-white hover:border-[#b18d32]"><Link href={'/'+language+'/aeis/'+p.stream} className="block"><div className="group/image flex aspect-video flex-col justify-between overflow-hidden bg-[#252a32] p-5 text-white"><p className="text-xs font-bold tracking-widest text-[#e4be58]">ANGOLALAB · AEIS</p><svg viewBox="0 0 120 65" aria-hidden="true" className="mx-auto h-16 w-28 text-[#e4be58] transition-transform group-hover/image:scale-105" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 22L60 3 110 22ZM15 26H105M22 30V54M47 30V54M73 30V54M98 30V54M15 57H105M10 62H110"/></svg><p className="font-semibold">{pt?'Compreender antes de decidir.':'Understand before you decide.'}</p></div><div className="p-4"><p className="text-xs font-semibold text-[#76570f]">{pt?'Inteligência Bancária · Teste interno':'Banking Intelligence · Internal test'}</p><h3 className="mt-2 font-semibold">{pt?'Como abrir uma conta bancária em Angola?':'How do you open a bank account in Angola?'}</h3><p className="mt-2 text-sm text-[#555]">{pt?'Banco BIC Angola · Verificação pendente':'Banco BIC Angola · Verification pending'}</p><p className="mt-2 text-xs">{p.reference}</p><p className="mt-3 font-semibold text-emerald-800">{pt?'Explorar investigação':'Explore research'} →</p></div></Link><div className="mt-auto px-4 pb-4">{signedIn ? researchFollowUnavailable ? <p className="text-xs">{pt?'Temporariamente indisponível':'Temporarily unavailable'}</p> : <form action={changeResearchFollow}><input type="hidden" name="lang" value={language}/><input type="hidden" name="category" value={typeof params.category==='string'?params.category:''}/><input type="hidden" name="following" value={followingOnly?'1':'0'}/><input type="hidden" name="stream" value={p.stream}/><input type="hidden" name="follow" value={researchFollowed.has(p.stream)?'0':'1'}/><button className="w-full rounded-lg border border-[#b18d32] px-3 py-2 text-sm font-semibold text-[#76570f] hover:bg-[#fbf7ed] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b18d32] focus-visible:ring-offset-2">{researchFollowed.has(p.stream)?(pt?'A seguir · Deixar de seguir':'Following · Unfollow'):(pt?'Seguir':'Follow')}</button></form> : <Link href={(pt?'/pt/entrar':'/en/signin')+'?findmeReturn='+encodeURIComponent(new URLSearchParams({lang:language,...(typeof params.category==='string'?{category:params.category}:{})}).toString())} className="block w-full rounded-lg border border-[#b18d32] px-3 py-2 text-center text-sm font-semibold text-[#76570f] hover:bg-[#fbf7ed]">{pt?'Seguir':'Follow'}</Link>}</div></article>)}
              {selected?.id!=='research' && rankedCards.map((c,index)=><ResearchFragment key={c.id}><article key={c.id} className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#ded8c5] bg-white hover:border-[#b18d32]"><Link href={c.href} className="block">
                {c.destination && travel?<div className="aspect-video overflow-hidden [&>div]:!aspect-video"><DestinationImage destination={c.destination} language={language} records={travel.records}/></div>:c.image?<div className="group/image relative aspect-video overflow-hidden"><img src={c.image} alt={c.restaurantImage||c.hotelImage?c.detail:c.title} loading="lazy" className={'h-full w-full object-cover transition-transform duration-300 '+(c.industryIllustration?'scale-[1.1] origin-top':'motion-safe:group-hover/image:scale-105')}/>{c.menuConfirmedAt&&<span className="absolute right-2 top-2 z-10 flex size-9 items-center justify-center rounded-full border border-[#b18d32] bg-white text-lg shadow-sm" title={(pt?'Preço e disponibilidade confirmados pelo restaurante em ':'Price and availability confirmed by the restaurant on ')+new Intl.DateTimeFormat(pt?'pt-PT':'en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(c.menuConfirmedAt))}><span aria-hidden="true">🧑‍🍳</span><span className="sr-only">{(pt?'Preço e disponibilidade confirmados pelo restaurante em ':'Price and availability confirmed by the restaurant on ')+new Intl.DateTimeFormat(pt?'pt-PT':'en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(c.menuConfirmedAt))}</span></span>}{c.industryIllustration&&<AngolaLabIllustrationMark language={language}/>}{(c.restaurantImage||c.hotelImage)&&<span className="absolute bottom-2 left-2 rounded bg-black/75 px-2 py-1 text-xs text-white">{c.hotelImage?(pt?"Imagem do hotel":"Hotel image"):(pt?"Imagem do restaurante":"Restaurant image")}</span>}</div>:<div className="flex aspect-video items-center justify-center bg-[#e9e5db] text-[#76570f]">{c.label}</div>}
                <div className={"flex flex-col p-4 "+(c.industryProducerId?"min-h-56":"h-40")}><p className="text-xs font-semibold text-[#76570f]">{c.label}</p><h3 title={c.title} className="mt-1 line-clamp-2 min-h-12 font-semibold leading-6">{c.title}</h3><p className={c.industryProducerId?"text-sm text-[#555]":"truncate text-sm text-[#555]"}>{c.detail}</p>{c.industrySummary&&<p className="mt-2 text-sm">{c.industrySummary}</p>}{c.industryDate&&<p className="mt-1 text-xs text-[#555]">{c.industryDate}</p>}{c.industryHiring&&<p className="mt-2 rounded-lg border border-[#b18d32] bg-[#fffaf0] px-2 py-2 text-xs font-bold text-[#76570f]">{pt?'VAGAS DE EMPREGO DISPONÍVEIS':'JOB VACANCIES AVAILABLE'}</p>}<p className="mt-1 min-h-6 truncate font-semibold text-emerald-800">{c.price}{c.extra&&<span className="ml-1 text-xs font-normal text-[#555]">{c.extra}</span>}</p><p className="mt-auto text-xs text-emerald-800">{pt?'Pro Verificado':'Pro Verified'}{followsBusiness(c)&&<span className="ml-2 text-[#76570f]">· {pt?'Segue':'Following'}</span>}</p></div>
              </Link><div className="mt-auto px-4 pb-4">{c.industryProducerId?<div className="space-y-2">{signedIn?industryFollowUnavailable?<p className="text-xs text-[#555]">{pt?'Seguimento temporariamente indisponível':'Following temporarily unavailable'}</p>:<form action={changeIndustryFollow}><input type="hidden" name="id" value={c.industryProducerId}/><input type="hidden" name="lang" value={language}/><input type="hidden" name="returnQuery" value={industryReturn.toString()}/><input type="hidden" name="decision" value={followsBusiness(c)?'unfollow':'follow'}/><button className="w-full rounded-lg border border-[#b18d32] px-3 py-2 text-sm font-semibold text-[#76570f] hover:bg-[#fbf7ed]">{followsBusiness(c)?(pt?'A seguir · Deixar de seguir':'Following · Unfollow'):(pt?'Seguir produtor':'Follow producer')}</button></form>:<Link href={(pt?'/pt/entrar':'/en/signin')+'?findmeReturn='+encodeURIComponent(new URLSearchParams({lang:language,category:'industry',...(city?{city:city.id}:{})}).toString())} className="block w-full rounded-lg border border-[#b18d32] px-3 py-2 text-center text-sm font-semibold text-[#76570f] hover:bg-[#fbf7ed]">{pt?'Seguir produtor':'Follow producer'}</Link>}
                {signedIn&&followsBusiness(c)&&<Link href={industryFollowingQuery(c.industryProducerId)} className="block text-center text-sm font-semibold text-emerald-800 underline">{pt?'Ver produtos do produtor':'View producer products'}</Link>}</div>:businessKey(c).startsWith('accommodation:')?null:!signedIn?<Link href={(pt?"/pt/entrar":"/en/signin")+"?findmeReturn="+encodeURIComponent(new URLSearchParams([["lang",language],...(city?[["city",city.id]]:[]),...(selected?[["category",selected.id]]:[])]).toString())} className="block w-full rounded-lg border border-[#b18d32] px-3 py-2 text-center text-sm font-semibold text-[#76570f] hover:bg-[#fbf7ed]">{pt?"Seguir":"Follow"}</Link>:personalRoute&&targetRoutes.has(businessKey(c))?<DirectoryFollowButton source={personalRoute} target={targetRoutes.get(businessKey(c))!} following={followsBusiness(c)} back={false} language={language}/>:<Link href={pt?"/pt/profissionais/diretorio":"/en/professionals/directory"} className="block w-full rounded-lg border border-[#b18d32] px-3 py-2 text-center text-sm font-semibold text-[#76570f] hover:bg-[#fbf7ed]">{pt?"Seguir na Comunidade":"Follow in Community"}</Link>}</div></article>{showResearch && index===0 && research.map(p=><article key={p.id} className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#ded8c5] bg-white hover:border-[#b18d32]"><Link href={'/'+language+'/aeis/'+p.stream} className="block"><div className="group/image flex aspect-video flex-col justify-between overflow-hidden bg-[#252a32] p-5 text-white"><p className="text-xs font-bold tracking-widest text-[#e4be58]">ANGOLALAB · AEIS</p><svg viewBox="0 0 120 65" aria-hidden="true" className="mx-auto h-16 w-28 text-[#e4be58] transition-transform group-hover/image:scale-105" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 22L60 3 110 22ZM15 26H105M22 30V54M47 30V54M73 30V54M98 30V54M15 57H105M10 62H110"/></svg><p className="font-semibold">{pt?'Compreender antes de decidir.':'Understand before you decide.'}</p></div><div className="p-4"><p className="text-xs font-semibold text-[#76570f]">{pt?'Inteligência Bancária · Teste interno':'Banking Intelligence · Internal test'}</p><h3 className="mt-2 font-semibold">{pt?'Como abrir uma conta bancária em Angola?':'How do you open a bank account in Angola?'}</h3><p className="mt-2 text-sm text-[#555]">{pt?'Banco BIC Angola · Verificação pendente':'Banco BIC Angola · Verification pending'}</p><p className="mt-2 text-xs">{p.reference}</p><p className="mt-3 font-semibold text-emerald-800">{pt?'Explorar investigação':'Explore research'} →</p></div></Link><div className="mt-auto px-4 pb-4">{signedIn ? researchFollowUnavailable ? <p className="text-xs">{pt?'Temporariamente indisponível':'Temporarily unavailable'}</p> : <form action={changeResearchFollow}><input type="hidden" name="lang" value={language}/><input type="hidden" name="category" value={typeof params.category==='string'?params.category:''}/><input type="hidden" name="following" value={followingOnly?'1':'0'}/><input type="hidden" name="stream" value={p.stream}/><input type="hidden" name="follow" value={researchFollowed.has(p.stream)?'0':'1'}/><button className="w-full rounded-lg border border-[#b18d32] px-3 py-2 text-sm font-semibold text-[#76570f] hover:bg-[#fbf7ed] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b18d32] focus-visible:ring-offset-2">{researchFollowed.has(p.stream)?(pt?'A seguir · Deixar de seguir':'Following · Unfollow'):(pt?'Seguir':'Follow')}</button></form> : <Link href={(pt?'/pt/entrar':'/en/signin')+'?findmeReturn='+encodeURIComponent(new URLSearchParams({lang:language,...(typeof params.category==='string'?{category:params.category}:{})}).toString())} className="block w-full rounded-lg border border-[#b18d32] px-3 py-2 text-center text-sm font-semibold text-[#76570f] hover:bg-[#fbf7ed]">{pt?'Seguir':'Follow'}</Link>}</div></article>)}</ResearchFragment>)}
              {all && !rankedCards.length && research.map(p=><article key={p.id} className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#ded8c5] bg-white hover:border-[#b18d32]"><Link href={'/'+language+'/aeis/'+p.stream} className="block"><div className="group/image flex aspect-video flex-col justify-between overflow-hidden bg-[#252a32] p-5 text-white"><p className="text-xs font-bold tracking-widest text-[#e4be58]">ANGOLALAB · AEIS</p><svg viewBox="0 0 120 65" aria-hidden="true" className="mx-auto h-16 w-28 text-[#e4be58] transition-transform group-hover/image:scale-105" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 22L60 3 110 22ZM15 26H105M22 30V54M47 30V54M73 30V54M98 30V54M15 57H105M10 62H110"/></svg><p className="font-semibold">{pt?'Compreender antes de decidir.':'Understand before you decide.'}</p></div><div className="p-4"><p className="text-xs font-semibold text-[#76570f]">{pt?'Inteligência Bancária · Teste interno':'Banking Intelligence · Internal test'}</p><h3 className="mt-2 font-semibold">{pt?'Como abrir uma conta bancária em Angola?':'How do you open a bank account in Angola?'}</h3><p className="mt-2 text-sm text-[#555]">{pt?'Banco BIC Angola · Verificação pendente':'Banco BIC Angola · Verification pending'}</p><p className="mt-2 text-xs">{p.reference}</p><p className="mt-3 font-semibold text-emerald-800">{pt?'Explorar investigação':'Explore research'} →</p></div></Link><div className="mt-auto px-4 pb-4">{signedIn ? researchFollowUnavailable ? <p className="text-xs">{pt?'Temporariamente indisponível':'Temporarily unavailable'}</p> : <form action={changeResearchFollow}><input type="hidden" name="lang" value={language}/><input type="hidden" name="category" value={typeof params.category==='string'?params.category:''}/><input type="hidden" name="following" value={followingOnly?'1':'0'}/><input type="hidden" name="stream" value={p.stream}/><input type="hidden" name="follow" value={researchFollowed.has(p.stream)?'0':'1'}/><button className="w-full rounded-lg border border-[#b18d32] px-3 py-2 text-sm font-semibold text-[#76570f] hover:bg-[#fbf7ed] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b18d32] focus-visible:ring-offset-2">{researchFollowed.has(p.stream)?(pt?'A seguir · Deixar de seguir':'Following · Unfollow'):(pt?'Seguir':'Follow')}</button></form> : <Link href={(pt?'/pt/entrar':'/en/signin')+'?findmeReturn='+encodeURIComponent(new URLSearchParams({lang:language,...(typeof params.category==='string'?{category:params.category}:{})}).toString())} className="block w-full rounded-lg border border-[#b18d32] px-3 py-2 text-center text-sm font-semibold text-[#76570f] hover:bg-[#fbf7ed]">{pt?'Seguir':'Follow'}</Link>}</div></article>)}
            </div>
            {!bankingTopic && !(selected?.id==='research'?research.length:rankedCards.length+research.length) && <p className="text-[#555]">{followingOnly&&hasBankFollows?(pt?'Não há outros registos nesta seleção.':'No other listings in this selection.'):(pt?'Não há registos disponíveis nesta seleção.':'No listings available for this selection.')}</p>}
            {producerFollowingOnly&&(industryPage>1||moreIndustry)&&<nav aria-label={pt?'Paginação dos produtos':'Product pages'} className="flex flex-wrap items-center gap-3">{industryPage>1&&<Link href={industryFollowingQuery(selectedProducer,industryPage-1)} className="rounded-lg border px-3 py-2 text-sm font-semibold">{pt?'Anterior':'Previous'}</Link>}<span className="text-sm">{pt?'Página':'Page'} {industryPage}</span>{moreIndustry&&<Link href={industryFollowingQuery(selectedProducer,industryPage+1)} className="rounded-lg border px-3 py-2 text-sm font-semibold">{pt?'Seguinte':'Next'}</Link>}</nav>}
            {city && <Link href={producerFollowingOnly?'/findme?'+new URLSearchParams({lang:language,category:'industry',following:'1',...(selectedProducer?{producer:selectedProducer}:{})}).toString():`/findme?lang=${language}${selected?'&category='+selected.id:''}`} className="font-semibold text-emerald-700 underline">{pt?'Ver em todas as cidades':'Show in all cities'}</Link>}
          </section>
        )}
        {selected?.id==='banking'&&<FollowedBankFeed language={language} userId={currentUserId} city={city} manage/>}
        {selected && !discovery && selected.id!=='research' && selected.id!=='banking' && (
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
