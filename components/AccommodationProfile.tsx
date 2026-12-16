import 'server-only';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { publicAccommodation } from '@/lib/accommodations';
import { accommodationTypes } from '@/lib/accommodation-types';
import { CITIES, COUNTRIES } from '@/lib/store';

export default async function AccommodationProfile({id,language}:{id:string;language:'pt'|'en'}) {
  const pt = language==='pt', base = pt?'/pt/alojamentos':'/en/accommodation';
  let row;
  try { row = await publicAccommodation(id); }
  catch { return <div className="page-rail py-12"><p>{pt?'Perfil temporariamente indisponível.':'Profile temporarily unavailable.'}</p></div>; }
  if (!row) notFound();
  const type = accommodationTypes.find(item=>item.id===row.accommodation_type)?.[language];
  const city = CITIES.find(item=>item.id===row.city)?.[language]??row.city;
  const country = COUNTRIES.find(item=>item.id===row.country)?.[language]??row.country;
  return <div className="min-h-screen bg-[#f3f2ef] text-[#242424]"><article className="page-rail py-10">
    <Link href={base} className="font-semibold text-emerald-800 hover:underline">{pt?'← Ver alojamentos':'← View accommodation'}</Link>
    <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0"><h1 className="break-words text-3xl font-semibold tracking-tight sm:text-4xl">{row.accommodation_name}</h1><p className="mt-2 text-sm text-[#555]">{city}, {country} · {type}</p></div>
      <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#75570d]">{pt?'Perfil Básico':'Basic profile'}</span>
    </div>
    <nav className="mt-6 flex flex-wrap gap-6 border-b-[3px] border-[#D2AC37] pb-5 text-sm font-medium">
      <Link className="hover:text-emerald-800" href={pt?'/pt/viagens':'/en/travelling'}>{pt?'Viagens':'Travelling'}</Link>
      <Link className="hover:text-emerald-800" href={pt?'/pt/restaurantes':'/en/restaurants'}>{pt?'Restaurantes':'Restaurants'}</Link>
      <Link className="hover:text-emerald-800" href={pt?'/pt/aluguer-de-viaturas':'/en/car-rental'}>{pt?'Aluguer de viaturas':'Car rental'}</Link>
    </nav>
    <div className="mt-7 rounded-xl border border-[#ded8c5] bg-[#fffdf8] p-5 text-sm"><p>{pt?'Registo Básico analisado pela equipa AngolaLab. A verificação do alojamento ainda não foi concluída. A morada completa e os contactos permanecem privados.':'Staff-reviewed Basic listing. Accommodation verification is not complete. Full address and contact details remain private.'}</p></div>
    <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(270px,1fr)]">
      <div className="space-y-6">
        <section className="rounded-xl border border-[#ded8c5] bg-white p-6"><h2 className="text-xl font-semibold">{pt?'01 · Sobre o alojamento':'01 · About the accommodation'}</h2><p className="mt-3 text-[#555]">{pt?'Descrição ainda não adicionada.':'Description not yet added.'}</p></section>
        <section className="rounded-xl border border-[#ded8c5] bg-white p-6"><h2 className="text-xl font-semibold">{pt?'02 · Quartos e serviços':'02 · Rooms and services'}</h2><p className="mt-3 text-[#555]">{pt?'Informação ainda não disponibilizada.':'Information not yet available.'}</p></section>
        <section className="rounded-xl border border-[#ded8c5] bg-white p-6"><h2 className="text-xl font-semibold">{pt?'03 · Inteligência Turística':'03 · Tourism Intelligence'}</h2><p className="mt-3 font-semibold text-[#92751d]">{pt?'Conheça o alojamento antes de escolher.':'Know your accommodation before you choose.'}</p><p className="mt-3 text-sm text-[#555]">{pt?'Ainda não existem resultados de investigação publicados para este alojamento.':'No research outcomes have been published for this property yet.'}</p></section>
      </div>
      <aside className="self-start rounded-xl border border-[#ded8c5] bg-[#fffdf8] p-6"><h2 className="text-lg font-semibold">{pt?'Informação do perfil':'Profile information'}</h2><dl className="mt-4 space-y-3 text-sm text-[#555]"><div><dt className="font-semibold">{pt?'Tipo':'Type'}</dt><dd>{type}</dd></div><div><dt className="font-semibold">{pt?'Cidade':'City'}</dt><dd>{city}</dd></div><div><dt className="font-semibold">{pt?'País':'Country'}</dt><dd>{country}</dd></div></dl></aside>
    </div>
  </article></div>;
}
