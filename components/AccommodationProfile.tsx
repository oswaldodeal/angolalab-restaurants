import 'server-only';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { publicAccommodation } from '@/lib/accommodations';
import { accommodationTypes } from '@/lib/accommodation-types';
import { CITIES, COUNTRIES } from '@/lib/store';
import AccommodationComments from './AccommodationComments';

export default async function AccommodationProfile({id,language,showComments=false}:{id:string;language:'pt'|'en';showComments?:boolean}) {
  const pt = language==='pt';
  let row;
  try { row = await publicAccommodation(id); }
  catch { return <div className="page-rail py-12"><p>{pt?'Perfil temporariamente indisponível.':'Profile temporarily unavailable.'}</p></div>; }
  if (!row) notFound();
  const type = accommodationTypes.find(item=>item.id===row.accommodation_type)?.[language];
  const city = CITIES.find(item=>item.id===row.city)?.[language]??row.city;
  const country = COUNTRIES.find(item=>item.id===row.country)?.[language]??row.country;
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
    {row.verified_at?<section className="mt-7 flex flex-wrap items-center justify-between gap-5 rounded-xl border border-[#ded8c5] bg-[#fffdf8] p-5 sm:p-6"><div className="min-w-0"><h2 className="text-lg font-semibold">{pt?'Morada e contacto público':'Address and public contact'}</h2><p className="mt-2 text-sm font-semibold text-emerald-800">{pt?'✓ Alojamento verificado':'✓ Verified accommodation'}</p><p className="mt-2 break-words text-sm">{row.address}</p><p className="mt-1 text-sm">{row.phone}</p></div><div className="flex flex-wrap gap-3">{row.address&&<a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([row.address,city,country].filter(Boolean).join(', '))} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-[#b18a23] px-4 py-2 text-sm font-semibold text-[#75570d]">{pt?'Como chegar':'Get directions'}</a>}{row.phone&&<a href={'tel:'+row.phone.replace(/[^+0-9]/g,'')} className="rounded-lg bg-[#252a32] px-4 py-2 text-sm font-semibold text-white">{pt?'Ligar':'Call'}</a>}</div></section>:<div className="mt-7 rounded-xl border border-[#ded8c5] bg-[#fffdf8] p-5 text-sm"><p>{pt?'Registo Básico analisado pela equipa AngolaLab. A verificação do alojamento ainda não foi concluída. A morada completa e os contactos permanecem privados.':'Staff-reviewed Basic listing. Accommodation verification is not complete. Full address and contact details remain private.'}</p></div>}
    <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(270px,1fr)]">
      <div className="space-y-6">
        <section className="rounded-xl border border-[#ded8c5] bg-white p-6"><h2 className="text-xl font-semibold">{pt?'01 · Sobre o alojamento':'01 · About the accommodation'}</h2><p className="mt-3 whitespace-pre-line break-words text-[#555]">{row.description||(pt?'Descrição ainda não adicionada.':'Description not yet added.')}</p>{row.description&&<p className="mt-4 text-xs text-[#866415]">{pt?'Informação fornecida pelo alojamento.':'Information supplied by the property.'}</p>}</section>
        <section className="rounded-xl border border-[#ded8c5] bg-white p-6"><h2 className="text-xl font-semibold">{pt?'02 · Quartos e serviços':'02 · Rooms and services'}</h2><p className="mt-3 whitespace-pre-line break-words text-[#555]">{row.rooms_services||(pt?'Informação ainda não disponibilizada.':'Information not yet available.')}</p>{row.rooms_services&&<p className="mt-4 text-xs text-[#866415]">{pt?'Informação fornecida pelo alojamento.':'Information supplied by the property.'}</p>}</section>
        <section className="rounded-xl border border-[#ded8c5] bg-white p-6"><h2 className="text-xl font-semibold">{pt?'03 · Inteligência Turística':'03 · Tourism Intelligence'}</h2><p className="mt-3 font-semibold text-[#92751d]">{pt?'Conheça o alojamento antes de escolher.':'Know your accommodation before you choose.'}</p><p className="mt-3 text-sm text-[#555]">{pt?'Ainda não existem resultados de investigação publicados para este alojamento.':'No research outcomes have been published for this property yet.'}</p></section>
        <AccommodationComments id={id} language={language} showComments={showComments}/>
      </div>
      <aside className="self-start rounded-xl border border-[#ded8c5] bg-[#fffdf8] p-6"><h2 className="text-lg font-semibold">{pt?'Informação do perfil':'Profile information'}</h2><dl className="mt-4 space-y-3 text-sm text-[#555]"><div><dt className="font-semibold">{pt?'Tipo':'Type'}</dt><dd>{type}</dd></div><div><dt className="font-semibold">{pt?'Cidade':'City'}</dt><dd>{city}</dd></div><div><dt className="font-semibold">{pt?'País':'Country'}</dt><dd>{country}</dd></div>{row.check_in_out&&<div><dt className="font-semibold">{pt?'Check-in e check-out':'Check-in and check-out'}</dt><dd className="whitespace-pre-line break-words">{row.check_in_out}</dd></div>}</dl>{row.profile_updated_at&&<p className="mt-4 text-xs text-[#866415]">{pt?'Última actualização pelo alojamento':'Last updated by the property'}: {row.profile_updated_at.slice(0,10)}</p>}</aside>
    </div>
  </article></div>;
}
