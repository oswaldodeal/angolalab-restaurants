import TravelOfferCard from '@/components/TravelOfferCard';
import {publicTravelOffers} from '@/lib/travel-offers';
import {publicDestinations} from '@/lib/destination-images';
import 'server-only';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import RestaurantQrImage from '@/components/RestaurantQrImage';
import { publicTravelAgency } from '@/lib/travel-agencies';

export default async function TravelAgencyProfile({id,language}:{id:string;language:'pt'|'en'}){
 const pt=language==='pt';let agency;
 try{agency=await publicTravelAgency(id);}catch{return <main className="page-rail py-12"><p>{pt?'Perfil temporariamente indisponível.':'Profile temporarily unavailable.'}</p></main>;}
 if(!agency)notFound();
 const scope=agency.scope==='both'?(pt?'Viagens nacionais e internacionais':'National and international travel'):agency.scope==='national'?(pt?'Viagens nacionais':'National travel'):(pt?'Viagens internacionais':'International travel');
 const basic=agency.verified_at&&agency.pro_at?(pt?'Pro Verificado':'Pro Verified'):agency.verified_at?(pt?'Perfil verificado':'Verified profile'):(pt?'Perfil Básico':'Basic profile');
 let offers:Record<string,string|null>[]=[];let offersUnavailable=false;try{if(agency.verified_at)offers=await publicTravelOffers(id);}catch{offersUnavailable=true;}const records=await publicDestinations();
 const profilePath=pt?'/pt/viagens/'+id:'/en/travelling/'+id;
 const communityPath=(pt?'/pt/profissionais/perfil/travel-':'/en/professionals/profile/travel-')+id;
 const signup=pt?'/pt/registar':'/en/signup';
 const mapPinIcon = (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0">
      <path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
  const phoneIcon = (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`size-4 shrink-0 ${agency.pro_at ? 'text-[#b38a24]' : ''}`}>
      <path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-1.5 2a14 14 0 0 1-7.5-7.5L9 8 7 3Z" />
    </svg>
  );

 const navClass='inline-flex min-h-11 items-center whitespace-nowrap text-[#777777]';
 const qrClass='flex min-w-0 flex-col items-center gap-2 rounded-lg border border-[#ded8c5] p-2 text-center text-sm font-semibold text-emerald-800 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2';
 return <main className="bg-[#f3f2ef] text-[#242424]"><article className="page-rail overflow-hidden">
 <div className="flex flex-wrap items-center justify-between gap-5 pt-8">
 <div className="flex min-w-0 flex-1 basis-full items-center gap-4 sm:basis-auto">
 {agency.logo_image&&(agency.verified_at&&agency.community_published_at?<Link href={communityPath} aria-label={pt?'Abrir perfil na Comunidade':'Open Community profile'} className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"><img src={agency.logo_image} alt="" width={160} height={100} className="h-20 w-28 object-contain sm:h-28 sm:w-40"/></Link>:<img src={agency.logo_image} alt="" width={160} height={100} className="h-20 w-28 shrink-0 object-contain sm:h-28 sm:w-40"/> )}
 <div className={`min-w-0 ${agency.logo_image?'border-l border-[#d9d5c9] pl-4':''}`}><h1 className="break-words text-2xl font-semibold tracking-tight sm:text-4xl">{agency.agency_name}</h1><p className="mt-2 text-sm text-[#555]">{agency.city}, {agency.country}</p><p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#555]">{pt?'Agência de viagens':'Travel agency'}</p></div>
 </div><span className={agency.pro_at&&agency.verified_at?'ml-auto shrink-0 rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800':'ml-auto shrink-0 rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700'}>{basic}</span></div>
 
 {agency.verified_at&&agency.pro_at&&['hiring','not_hiring'].includes(agency.employment_status??'')&&<div className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-1 text-[10px] sm:text-base"><p className={agency.employment_status==='hiring'?'font-bold text-emerald-800':'font-semibold text-[#555]'}>{agency.employment_status==='hiring'?(pt?'VAGAS DE EMPREGO DISPONÍVEIS':'JOB OPPORTUNITIES AVAILABLE'):(pt?'SEM VAGAS DE MOMENTO':'NO VACANCIES AT THE MOMENT')}</p>{agency.employment_status==='hiring'&&<><span className="text-[#92751d]">|</span><Link className="font-semibold text-[#76570f] underline underline-offset-4" href={(pt?'/pt/conta':'/en/account')+'?agency='+id+'#travel-recruitment'}>{pt?'Pergunta sobre vagas':'Ask about vacancies'}</Link></>}</div>}
 <nav aria-label={pt?'Serviços relacionados':'Related services'} className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-medium sm:gap-x-7">
 <Link href={pt?'/pt/viagens':'/en/travelling'} className={navClass+' hover:text-emerald-800'}>{pt?'Viagens':'Travelling'}</Link>
 <span className={navClass} title={pt?'Em breve':'Planned'}>{pt?'Hotéis':'Hotels'} <span className="ml-1 text-xs">({pt?'Em breve':'Soon'})</span></span>
 <span className={navClass} title={pt?'Em breve':'Planned'}>{pt?'Aluguer de Viaturas':'Car Rental'} <span className="ml-1 text-xs">({pt?'Em breve':'Soon'})</span></span>
 <Link href={pt?'/pt/restaurantes':'/en/restaurants'} className={navClass+' hover:text-emerald-800'}>{pt?'Restaurantes':'Restaurants'}</Link>
 </nav>
 <section className="mt-6 sm:mt-7" aria-label={pt?'Fotografia da agência':'Agency photograph'}>
 {agency.cover_image?<div className="h-[290px] overflow-hidden rounded-xl border border-[#e9e5db] sm:h-[390px] lg:h-[510px]"><img src={agency.cover_image} alt={pt?'Fotografia de capa da agência':'Agency cover photograph'} className="h-full w-full object-cover"/></div>:<div className="flex min-h-28 items-center justify-center rounded-xl border border-[#e9e5db] bg-[#fffdf8] p-6 text-center text-sm text-[#555]">{pt?'Fotografia da agência ainda não adicionada.':'Agency photograph not yet added.'}</div>}
 </section>
 <div className="pb-12 pt-7 sm:pt-8">
 {!agency.verified_at?<p className="mb-7 border-l-4 border-[#D2AC37] bg-[#fbf7ed] p-4 text-sm">{pt?'Registo Básico analisado pela equipa. A verificação da agência ainda não foi concluída. Contactos, morada completa e mapa permanecem privados.':'Staff-reviewed Basic listing. Agency verification is not complete. Contacts, full address and map remain private.'}</p>:<section className="mb-7 flex flex-wrap items-center justify-between gap-5 rounded-xl border border-[#e9e5db] bg-[#fffdf8] p-5 sm:p-6">
 <div className="flex min-w-0 items-stretch gap-4 sm:gap-5"><div className="flex shrink-0 items-center border-r border-[#e9e5db] pr-4 sm:pr-5"><svg aria-hidden="true" viewBox="0 0 24 24" className="size-10 text-emerald-700 sm:size-12"><path fill="currentColor" d="m12 1 3 2.2 3.7.2 1.4 3.4 2.9 2.3-1 3.6.4 3.7-3.2 1.8-2 3.1-3.6-.6L12 23l-3.4-2.3-3.6.6-2-3.1-3.2-1.8.4-3.7-1-3.6 2.9-2.3 1.4-3.4 3.7-.2L12 1Z"/><path d="m7.5 12 3 3 6-6" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
 <div className="min-w-0"><h2 className="text-lg font-semibold">{pt?'Morada e contacto público':'Address and public contact'}</h2><p className="mt-1 text-sm font-semibold text-emerald-800">{basic}</p>{agency.address&&<p className="mt-2 flex items-start gap-2 text-sm text-[#555]">{mapPinIcon}<span className="min-w-0 break-words">{agency.address}</span></p>}{agency.phone&&<p className="mt-1 flex items-start gap-2 text-sm text-[#555]">{phoneIcon}<span className="min-w-0 break-words">{pt?'Telefone público':'Public phone'}: {agency.phone}</span></p>}</div></div>
 <div className="flex flex-wrap gap-3">{agency.pro_at&&<Link href={'/findme?lang='+language+'&city='+encodeURIComponent(agency.city??'')} className="inline-flex items-center gap-2 rounded-lg border border-[#d9d5c9] px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50">{mapPinIcon}{pt?'Explorar com MeAcha':'Explore with FindMe'}</Link>}{agency.address&&<a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([agency.address,agency.city,agency.country].filter(Boolean).join(', '))} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-[#b18a23] px-4 py-2 text-sm font-semibold text-[#75570d] hover:bg-[#fbf7ed]">{mapPinIcon}{pt?'Como chegar':'Get directions'}</a>}{agency.phone&&<a href={'tel:'+agency.phone.replace(/[^+0-9]/g,'')} className="inline-flex items-center gap-2 rounded-lg bg-[#252a32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#424850]">{phoneIcon}{pt?'Ligar':'Call'}</a>}</div></section>}

 <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(270px,1fr)]"><div className="space-y-6">
 <section className="rounded-xl border border-[#e9e5db] p-6 sm:p-8"><h2 className="text-xl font-semibold">{pt?'01 · Sobre a agência':'01 · About the agency'}</h2><p className="mt-4 whitespace-pre-line break-words leading-relaxed text-[#555]">{agency.description||(pt?'A descrição da agência ainda não foi adicionada.':'The agency description has not been added yet.')}</p></section>
 <section className="rounded-xl border border-[#e9e5db] p-6 sm:p-8"><h2 className="text-xl font-semibold">{pt?'02 · Ofertas de viagens':'02 · Travel offers'}</h2>{offersUnavailable?<p className="mt-4 text-sm">{pt?'Ofertas temporariamente indisponíveis.':'Offers temporarily unavailable.'}</p>:offers.length?<div className="mt-4 grid gap-4 sm:grid-cols-2">{offers.map(o=><TravelOfferCard key={o.id} offer={o} language={language} records={records} showAgency={false}/>)}</div>:<p className="mt-4 text-sm">{agency.verified_at?(pt?'Sem ofertas activas.':'No active offers.'):(pt?'As ofertas estão disponíveis apenas para agências verificadas.':'Offer publishing is available only to verified agencies.')}</p>}</section>
 <section className="rounded-xl border border-[#e9e5db] p-6"><h2 className="text-xl font-semibold">{pt?'03 · Comentários':'03 · Comments'}</h2><p className="mt-3 text-sm text-[#555]">{pt?'Funcionalidade em preparação.':'Feature in development.'}</p></section>
 </div><aside className="space-y-6"><section className="rounded-xl border border-[#e9e5db] bg-[#fffdf8] p-6"><h2 className="text-lg font-semibold">{pt?'Informação do perfil':'Profile information'}</h2><p className="mt-4 whitespace-pre-line break-words text-sm text-[#555]">{pt?'Horário':'Hours'}: {agency.opening_hours}</p><p className="mt-4 text-sm text-[#555]">{pt?'Cidade':'City'}: {agency.city}</p><p className="mt-2 text-sm text-[#555]">{pt?'País':'Country'}: {agency.country}</p><p className="mt-4 border-t border-[#e9e5db] pt-4 text-sm font-medium text-[#866415]">{basic}</p></section>
 <section className="rounded-xl border border-[#e9e5db] bg-[#fffdf8] p-6"><h2 className="text-lg font-semibold">{pt?'Serviços de viagens':'Travel services'}</h2><p className="mt-4 text-sm text-[#555]">{scope}</p></section></aside></div>
 <section className="mt-6 rounded-xl border border-[#e9e5db] bg-[#fffdf8] p-4 sm:p-6"><div className="grid gap-6 lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] lg:items-center"><div><h2 className="text-lg font-semibold">{pt?'Códigos QR':'QR codes'}</h2><div className="mt-4 grid max-w-md grid-cols-2 gap-3"><Link href={profilePath} className={qrClass}><RestaurantQrImage path={'/pt/viagens/'+id}/>{pt?'Ver agência':'View agency'}</Link><Link href={signup} className={qrClass}><RestaurantQrImage path="/pt/registar"/>{pt?'Criar conta AngolaLab':'Create an AngolaLab account'}</Link></div>{!pt&&<p className="mt-3 text-xs text-[#555]">Scanning either code opens its Portuguese page.</p>}</div><figure className="relative isolate flex min-h-44 items-end overflow-hidden rounded-lg bg-[#252a32] lg:min-h-0 lg:self-stretch"><img src="/angolalab-education.svg" alt="" width={800} height={680} loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover object-[center_40%]"/><figcaption className="w-full bg-[#252a32] px-4 py-3 font-semibold text-[#F2C94C]">{pt?'Apoia a Educação Segura-Jovem':'Support Hold-Youth Education'}</figcaption></figure></div></section>
 </div></article></main>;
}
