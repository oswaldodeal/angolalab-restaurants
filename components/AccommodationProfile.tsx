import 'server-only';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { publicAccommodation } from '@/lib/accommodations';
import { accommodationTypes } from '@/lib/accommodation-types';
import { CITIES, COUNTRIES } from '@/lib/store';
import AccommodationComments from './AccommodationComments';
import { PublicAccommodationOffers } from './AccommodationOffers';

export default async function AccommodationProfile({id,language,showComments=false}:{id:string;language:'pt'|'en';showComments?:boolean}) {
  const pt = language==='pt';
  let row;
  try { row = await publicAccommodation(id); }
  catch { return <div className="page-rail py-12"><p>{pt?'Perfil temporariamente indisponível.':'Profile temporarily unavailable.'}</p></div>; }
  if (!row) notFound();
  const type = accommodationTypes.find(item=>item.id===row.accommodation_type)?.[language];
  const city = CITIES.find(item=>item.id===row.city)?.[language]??row.city;
  const country = COUNTRIES.find(item=>item.id===row.country)?.[language]??row.country;
 const mapPinIcon = (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0">
      <path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
  const phoneIcon = (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`size-4 shrink-0 ${row.pro_at ? 'text-[#b38a24]' : ''}`}>
      <path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-1.5 2a14 14 0 0 1-7.5-7.5L9 8 7 3Z" />
    </svg>
  );

  return <div className="min-h-screen bg-[#f3f2ef] text-[#242424]"><article className="page-rail py-10">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 items-center gap-4">{row.has_logo==='1'&&<img src={'/api/accommodation/photo/'+id+'/logo'} alt="" width={110} height={80} className="h-16 w-20 shrink-0 object-contain mix-blend-multiply brightness-[1.05] sm:h-20 sm:w-28"/>}<div className={`min-w-0 ${row.has_logo==='1'?'border-l border-[#d9d5c9] pl-4':''}`}><h1 className="break-words text-3xl font-semibold tracking-tight sm:text-4xl">{row.accommodation_name}</h1><p className="mt-2 text-sm text-[#555]">{city}, {country} · {type}</p></div></div>
      <span className={'rounded-full px-4 py-2 text-sm font-semibold '+(row.verified_at?'bg-emerald-100 text-emerald-800':'bg-white text-[#75570d]')}>{row.verified_at&&row.pro_at?(pt?'Pro Verificado':'Pro Verified'):row.verified_at?(pt?'Perfil verificado':'Verified profile'):(pt?'Perfil Básico':'Basic profile')}</span>
    </div>
    {row.verified_at&&row.pro_at&&['hiring','not_hiring'].includes(row.employment_status??'')&&<div className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-1 text-[10px] sm:text-base"><p className={row.employment_status==='hiring'?'font-bold text-emerald-800':'font-semibold text-[#555]'}>{row.employment_status==='hiring'?(pt?'VAGAS DE EMPREGO DISPONÍVEIS':'JOB OPPORTUNITIES AVAILABLE'):(pt?'SEM VAGAS DE MOMENTO':'NO VACANCIES AT THE MOMENT')}</p>{row.employment_status==='hiring'&&<><span className="text-[#92751d]">|</span><Link className="font-semibold text-[#76570f] underline underline-offset-4" href={(pt?'/pt/conta':'/en/account')+'?accommodationJob='+id+'#accommodation-recruitment'}>{pt?'Pergunta sobre vagas':'Ask about vacancies'}</Link></>}</div>}
    <nav className="mt-6 flex flex-wrap gap-6 border-b-[3px] border-[#D2AC37] pb-5 text-sm font-medium">
      <Link className="hover:text-emerald-800" href={pt?'/pt/viagens':'/en/travelling'}>{pt?'Viagens':'Travelling'}</Link>
      <Link className="hover:text-emerald-800" href={pt?'/pt/restaurantes':'/en/restaurants'}>{pt?'Restaurantes':'Restaurants'}</Link>
      <Link className="hover:text-emerald-800" href={pt?'/pt/aluguer-de-viaturas':'/en/car-rental'}>{pt?'Aluguer de viaturas':'Car rental'}</Link>
    </nav>
    {row.has_cover==='1'&&<section className="mt-7 h-[260px] overflow-hidden rounded-xl border border-[#ded8c5] sm:h-[390px] lg:h-[510px]"><img src={'/api/accommodation/photo/'+id+'/cover'} alt={pt?'Fotografia de capa do alojamento':'Accommodation cover photograph'} className="h-full w-full object-cover"/></section>}
    {row.verified_at?<section className="mt-7 flex flex-wrap items-center justify-between gap-5 rounded-xl border border-[#ded8c5] bg-[#fffdf8] p-5 sm:p-6"><div className="flex min-w-0 items-stretch gap-4 sm:gap-5"><div className="flex shrink-0 items-center border-r border-[#e9e5db] pr-4 sm:pr-5"><svg aria-hidden="true" viewBox="0 0 24 24" className="size-10 text-emerald-700 sm:size-12"><path fill="currentColor" d="m12 1 3 2.2 3.7.2 1.4 3.4 2.9 2.3-1 3.6.4 3.7-3.2 1.8-2 3.1-3.6-.6L12 23l-3.4-2.3-3.6.6-2-3.1-3.2-1.8.4-3.7-1-3.6 2.9-2.3 1.4-3.4 3.7-.2L12 1Z"/><path d="m7.5 12 3 3 6-6" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></div><div className="min-w-0"><h2 className="text-lg font-semibold">{pt?'Morada e contacto público':'Address and public contact'}</h2><p className="mt-2 text-sm font-semibold text-emerald-800">{row.pro_at?(pt?'Pro Verificado':'Pro Verified'):(pt?'Alojamento verificado':'Verified accommodation')}</p>{row.address&&<p className="mt-2 flex items-start gap-2 text-sm text-[#555]">{mapPinIcon}<span className="min-w-0 break-words">{row.address}</span></p>}{row.phone&&<p className="mt-1 flex items-start gap-2 text-sm text-[#555]">{phoneIcon}<span className="min-w-0 break-words">{pt?'Telefone público':'Public phone'}: {row.phone}</span></p>}</div></div><div className="flex flex-wrap gap-3">{row.pro_at&&<Link href={'/findme?'+new URLSearchParams({lang:language,category:'hotels',...(row.city?{city:row.city}:{})}).toString()} className="inline-flex items-center gap-2 rounded-lg border border-[#ded8c5] px-4 py-2 text-sm font-semibold text-emerald-800 hover:border-[#b18d32] hover:bg-[#fbf7ed]">{mapPinIcon}{pt?'Explorar com MeAcha':'Explore with FindMe'}</Link>}{row.address&&<a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([row.address,city,country].filter(Boolean).join(', '))} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-[#b18a23] px-4 py-2 text-sm font-semibold text-[#75570d] hover:bg-[#fbf7ed]">{mapPinIcon}{pt?'Como chegar':'Get directions'}</a>}{row.phone&&<a href={'tel:'+row.phone.replace(/[^+0-9]/g,'')} className="inline-flex items-center gap-2 rounded-lg bg-[#252a32] px-4 py-2 text-sm font-semibold text-white hover:bg-[#424850]">{phoneIcon}{pt?'Ligar':'Call'}</a>}</div></section>:<div className="mt-7 rounded-xl border border-[#ded8c5] bg-[#fffdf8] p-5 text-sm"><p>{pt?'Registo Básico analisado pela equipa AngolaLab. A verificação do alojamento ainda não foi concluída. A morada completa e os contactos permanecem privados.':'Staff-reviewed Basic listing. Accommodation verification is not complete. Full address and contact details remain private.'}</p></div>}
    <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(270px,1fr)]">
      <div className="space-y-6">
        <section className="rounded-xl border border-[#ded8c5] bg-white p-6"><h2 className="text-xl font-semibold">{pt?'01 · Sobre o alojamento':'01 · About the accommodation'}</h2><p className="mt-3 whitespace-pre-line break-words text-[#555]">{row.description||(pt?'Descrição ainda não adicionada.':'Description not yet added.')}</p>{row.description&&<p className="mt-4 text-xs text-[#866415]">{pt?'Informação fornecida pelo alojamento.':'Information supplied by the property.'}</p>}</section>
        <section className="rounded-xl border border-[#ded8c5] bg-white p-6"><h2 className="text-xl font-semibold">{pt?'02 · Quartos e serviços':'02 · Rooms and services'}</h2><p className="mt-3 whitespace-pre-line break-words text-[#555]">{row.rooms_services||(pt?'Informação ainda não disponibilizada.':'Information not yet available.')}</p>{row.rooms_services&&<p className="mt-4 text-xs text-[#866415]">{pt?'Informação fornecida pelo alojamento.':'Information supplied by the property.'}</p>}</section>
        <section className="rounded-xl border border-[#ded8c5] bg-white p-6"><h2 className="text-xl font-semibold">{pt?'03 · Inteligência Turística':'03 · Tourism Intelligence'}</h2><p className="mt-3 font-semibold text-[#92751d]">{pt?'Conheça o alojamento antes de escolher.':'Know your accommodation before you choose.'}</p><p className="mt-3 text-sm text-[#555]">{pt?'Ainda não existem resultados de investigação publicados para este alojamento.':'No research outcomes have been published for this property yet.'}</p></section>
        {row.verified_at&&row.pro_at&&<PublicAccommodationOffers id={id} language={language}/>}
        <AccommodationComments id={id} language={language} showComments={showComments}/>
      </div>
      <aside className="self-start rounded-xl border border-[#ded8c5] bg-[#fffdf8] p-6"><h2 className="text-lg font-semibold">{pt?'Informação do perfil':'Profile information'}</h2><dl className="mt-4 space-y-3 text-sm text-[#555]"><div><dt className="font-semibold">{pt?'Tipo':'Type'}</dt><dd>{type}</dd></div><div><dt className="font-semibold">{pt?'Cidade':'City'}</dt><dd>{city}</dd></div><div><dt className="font-semibold">{pt?'País':'Country'}</dt><dd>{country}</dd></div>{row.check_in_out&&<div><dt className="font-semibold">{pt?'Check-in e check-out':'Check-in and check-out'}</dt><dd className="whitespace-pre-line break-words">{row.check_in_out}</dd></div>}</dl>{row.profile_updated_at&&<p className="mt-4 text-xs text-[#866415]">{pt?'Última actualização pelo alojamento':'Last updated by the property'}: {row.profile_updated_at.slice(0,10)}</p>}</aside>
    </div>
  </article></div>;
}
