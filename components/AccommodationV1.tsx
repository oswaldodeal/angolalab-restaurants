'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CITIES, COUNTRIES } from '@/lib/store';

import { accommodationTypes as categories } from '@/lib/accommodation-types';

type Language = 'pt' | 'en';

const selectClass = 'w-full rounded-lg border border-[#d9d5c9] bg-white px-4 py-3 text-[#222222] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b38b23]';

export default function AccommodationV1({ language, rows, unavailable }: { language: Language; rows: Record<string,string|null>[]; unavailable: boolean }) {
  const pt = language === 'pt';
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const availableCities = useMemo(() => CITIES.filter(item => !country || item.country === country), [country]);

  const visible = rows.filter(row => (!country || row.country===country) && (!city || row.city===city) && (!category || row.accommodation_type===category));
  const base = pt ? '/pt/alojamentos' : '/en/accommodation';

  return (
    <div className="min-h-screen bg-white text-[#222222]">
      <section className="page-rail py-10 md:py-14">
        <div className="mb-9 border-b-[3px] border-[#D2AC37] pb-7">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.17em] text-[#987515] sm:text-sm">AngolaLab · {pt ? 'Rede de Alojamentos' : 'Accommodation Network'}</p>
          <h1 className="mb-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{pt ? 'Ver Alojamentos' : 'View Accommodation'}</h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#535353] sm:text-lg">{pt ? 'Explore alojamentos por país, cidade e tipo de alojamento.' : 'Explore accommodation by country, city and accommodation type.'}</p>
          <nav aria-label={pt ? 'Tipos de alojamento' : 'Accommodation types'} className="mt-6">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-medium sm:gap-x-7">
              {[{ id: '', pt: 'Todos', en: 'All' }, ...categories].map(item => (
                <button key={item.id} type="button" aria-pressed={category === item.id}
                  onClick={() => setCategory(item.id)}
                  className={`inline-flex min-h-11 items-center text-left hover:text-[#6d5210] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b18a23] ${category === item.id ? 'font-semibold text-[#987515] underline decoration-[#D2AC37] decoration-2 underline-offset-8' : 'text-[#777777]'}`}>
                  {item[language]}
                </button>
              ))}
            </div>
          </nav>
        </div>
        <section aria-label={pt ? 'Filtros de pesquisa' : 'Search filters'} className="mb-10 rounded-2xl border border-[#ded8c5] bg-white p-5 sm:p-7">
          <h2 className="mb-5 text-lg font-semibold text-[#987515]">{pt ? '01 · Descobrir alojamentos' : '01 · Discover accommodation'}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="flex min-w-0 flex-col gap-2 text-sm font-medium">
              {pt ? 'País' : 'Country'}
              <select value={country} onChange={event => { setCountry(event.target.value); setCity(''); }} className={selectClass}>
                <option value="">{pt ? 'Todos os países' : 'All countries'}</option>
                {COUNTRIES.map(item => <option key={item.id} value={item.id}>{item[language]}</option>)}
              </select>
            </label>
            <label className="flex min-w-0 flex-col gap-2 text-sm font-medium">
              {pt ? 'Cidade' : 'City'}
              <select value={city} onChange={event => setCity(event.target.value)} className={selectClass}>
                <option value="">{pt ? 'Todas as cidades' : 'All cities'}</option>
                {availableCities.map(item => <option key={item.id} value={item.id}>{item[language]}</option>)}
              </select>
            </label>
            <label className="flex min-w-0 flex-col gap-2 text-sm font-medium">
              {pt ? 'Tipo de alojamento' : 'Accommodation type'}
              <select value={category} onChange={event => setCategory(event.target.value)} className={selectClass}>
                <option value="">{pt ? 'Todos os tipos' : 'All types'}</option>
                {categories.map(item => <option key={item.id} value={item.id}>{item[language]}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#ece8dc] pt-5">
            <p className="text-sm text-[#555555]">{unavailable ? (pt?'Directório temporariamente indisponível.':'Directory temporarily unavailable.') : visible.length+' '+(pt?'alojamento(s) encontrado(s)':'accommodation profile(s) found')}</p>
            <a href={pt ? "/pt/alojamentos/registar" : "/en/accommodation/register"} className="inline-flex rounded-lg border border-[#b18a23] bg-[#fffaf0] px-5 py-3 text-sm font-semibold text-[#75570d] hover:bg-[#f9edcb]">+ {pt ? 'Registar alojamento' : 'Register accommodation'}</a>
          </div>
        </section>
        <section aria-label={pt ? 'Resultados de alojamentos' : 'Accommodation results'}>
          <h2 className="mb-6 text-xl font-semibold text-[#987515]">{pt ? '02 · Perfis de alojamentos' : '02 · Accommodation profiles'}</h2>
          {unavailable ? <p role="status" className="text-sm text-[#555]">{pt?'Não foi possível carregar os alojamentos.':'Unable to load accommodation profiles.'}</p> : visible.length ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map(row=><Link key={row.id} href={base+'/'+row.id} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#ded8c5] bg-white shadow-sm transition-colors hover:border-[#D2AC37] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#D2AC37]">
              <div className="relative flex h-40 items-center justify-center bg-[#f3f2ef] text-sm text-[#555]">
                {row.has_cover==='1'?<img src={'/api/accommodation/photo/'+row.id+'/cover'} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"/>:<span>{pt?'Fotografia não adicionada':'No photograph added'}</span>}
                <span className={'absolute left-3 top-3 rounded-lg px-3 py-1 text-xs font-semibold '+(row.verified_at?'bg-emerald-100 text-emerald-800':'bg-[#fff1b8] text-[#76570f]')}>{row.verified_at&&row.pro_at?(pt?'Pro Verificado':'Pro Verified'):row.verified_at?(pt?'Verificado':'Verified'):(pt?'Básico · Sem verificação':'Basic · Not verified')}</span>
              </div>
              <div className="flex-1 p-5">
                <h3 className="break-words text-xl font-semibold text-[#222]">{row.accommodation_name}</h3>
                <p className="mt-2 text-sm text-[#555]">{categories.find(item=>item.id===row.accommodation_type)?.[language]} · {CITIES.find(item=>item.id===row.city)?.[language]??row.city}, {COUNTRIES.find(item=>item.id===row.country)?.[language]??row.country}</p>
                <p className="mt-4 text-sm font-semibold text-[#92751d] group-hover:underline">{pt?'Ver perfil do alojamento →':'View accommodation profile →'}</p>
              </div>
            </Link>)}
          </div> : <div className="rounded-xl border border-[#ded8c5] bg-[#fffaf0] p-8 text-center">
            <p className="mb-2 font-semibold">{rows.length?(pt?'Nenhum alojamento corresponde aos filtros.':'No accommodation matches the filters.'):(pt?'Ainda não existem perfis de alojamentos publicados.':'There are no published accommodation profiles yet.')}</p>
            <button type="button" onClick={() => { setCountry(''); setCity(''); setCategory(''); }} className="mt-5 rounded-lg border border-[#b18a23] bg-white px-5 py-2.5 text-sm font-medium text-[#75570d] hover:bg-[#fff6df]">{pt ? 'Limpar filtros' : 'Clear filters'}</button>
          </div>}
        </section>
        <section id="accommodation-registration" className="mt-10 scroll-mt-24 rounded-2xl border border-[#ded8c5] bg-white p-5 sm:p-7">
          <h2 className="text-lg font-semibold text-[#987515]">{pt ? 'Registar alojamento' : 'Register accommodation'}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#555555]">{pt ? 'Registe o seu alojamento com a sua conta AngolaLab. A publicação depende da análise da equipa AngolaLab.' : 'Register your property with your AngolaLab account. Profile publication requires AngolaLab staff review.'}</p>
        </section>
      </section>
    </div>
  );
}
