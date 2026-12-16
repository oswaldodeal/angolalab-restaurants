'use client';

import { useMemo, useState } from 'react';
import { CITIES, COUNTRIES } from '@/lib/store';

type Language = 'pt' | 'en';
const categories = [
  { id: 'city-car', pt: 'Citadino', en: 'City car' },
  { id: 'saloon', pt: 'Berlina', en: 'Saloon' },
  { id: 'suv', pt: 'SUV / 4x4', en: 'SUV / 4x4' },
  { id: 'pickup', pt: 'Pick-up', en: 'Pick-up' },
  { id: 'van', pt: 'Carrinha', en: 'Van' },
  { id: 'minibus', pt: 'Minibus', en: 'Minibus' },
] as const;

const selectClass = 'w-full rounded-lg border border-[#d9d5c9] bg-white px-4 py-3 text-[#222222] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b38b23]';

export default function CarDealersV1({ language }: { language: Language }) {
  const pt = language === 'pt';
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [condition, setCondition] = useState('');
  const availableCities = useMemo(() => CITIES.filter(item => !country || item.country === country), [country]);

  return (
    <div className="min-h-screen bg-white text-[#222222]">
      <section className="page-rail py-10 md:py-14">
        <div className="mb-9 border-b-[3px] border-[#D2AC37] pb-7">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.17em] text-[#987515] sm:text-sm">AngolaLab · {pt ? 'Rede de Concessionários Automóveis' : 'Car Dealer Network'}</p>
          <h1 className="mb-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{pt ? 'Concessionários Automóveis' : 'Car Dealers'}</h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#535353] sm:text-lg">{pt ? 'Explore concessionários por país, cidade, tipo de viatura e condição.' : 'Explore car dealers by country, city, vehicle type and condition.'}</p>
          <nav aria-label={pt ? 'Tipos de viatura' : 'Vehicle types'} className="mt-6">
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
          <h2 className="mb-5 text-lg font-semibold text-[#987515]">{pt ? '01 · Descobrir concessionários' : '01 · Discover car dealers'}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
              {pt ? 'Tipo de viatura' : 'Vehicle type'}
              <select value={category} onChange={event => setCategory(event.target.value)} className={selectClass}>
                <option value="">{pt ? 'Todos os tipos' : 'All types'}</option>
                {categories.map(item => <option key={item.id} value={item.id}>{item[language]}</option>)}
              </select>
            </label>
            <label className="flex min-w-0 flex-col gap-2 text-sm font-medium">
              {pt ? 'Condição da viatura' : 'Vehicle condition'}
              <select value={condition} onChange={event => setCondition(event.target.value)} className={selectClass}>
                <option value="">{pt ? 'Todas as condições' : 'All conditions'}</option>
                <option value="new">{pt ? 'Nova' : 'New'}</option>
                <option value="used">{pt ? 'Usada' : 'Used'}</option>
              </select>
            </label>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#ece8dc] pt-5">
            <p className="text-sm text-[#555555]">{pt ? 'Directório em preparação' : 'Directory in development'}</p>
            <a href="#car-dealer-registration" className="inline-flex rounded-lg border border-[#b18a23] bg-[#fffaf0] px-5 py-3 text-sm font-semibold text-[#75570d] hover:bg-[#f9edcb]">+ {pt ? 'Registar concessionário' : 'Register car dealer'}</a>
          </div>
        </section>
        <section aria-label={pt ? 'Resultados de concessionários' : 'Car dealer results'}>
          <h2 className="mb-6 text-xl font-semibold text-[#987515]">{pt ? '02 · Perfis de concessionários' : '02 · Car dealer profiles'}</h2>
          <div className="rounded-xl border border-[#ded8c5] bg-[#fffaf0] p-8 text-center">
            <p className="mb-2 font-semibold">{pt ? 'Ainda não existem perfis de concessionários publicados.' : 'There are no published car dealer profiles yet.'}</p>
            <p className="text-sm text-[#555555]">{pt ? 'A pesquisa estará disponível quando o directório estiver ligado à base de dados.' : 'Search will be available once the directory is connected to the database.'}</p>
            <button type="button" onClick={() => { setCountry(''); setCity(''); setCategory(''); setCondition(''); }} className="mt-5 rounded-lg border border-[#b18a23] bg-white px-5 py-2.5 text-sm font-medium text-[#75570d] hover:bg-[#fff6df]">{pt ? 'Limpar filtros' : 'Clear filters'}</button>
          </div>
        </section>
        <section id="car-dealer-registration" className="mt-10 scroll-mt-24 rounded-2xl border border-[#ded8c5] bg-white p-5 sm:p-7">
          <h2 className="text-lg font-semibold text-[#987515]">{pt ? 'Registar concessionário' : 'Register car dealer'}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#555555]">{pt ? 'O registo de concessionários está em preparação. Ainda não é possível publicar um perfil.' : 'Car dealer registration is in development. Publishing a profile is not yet available.'}</p>
        </section>
      </section>
    </div>
  );
}
