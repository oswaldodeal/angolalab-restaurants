'use client';

import { useMemo, useState } from 'react';
import { CITIES, COUNTRIES } from '@/lib/store';

type Language = 'pt' | 'en';

const categories = [
  { id: 'clinic', pt: 'Clínicas', en: 'Clinics' },
  { id: 'dental', pt: 'Medicina Dentária', en: 'Dental Clinics' },
  { id: 'pharmacy', pt: 'Farmácias', en: 'Pharmacies' },
  { id: 'optician', pt: 'Ópticas', en: 'Opticians' },
  { id: 'salon', pt: 'Salões de Beleza', en: 'Beauty Salons' },
  { id: 'barber', pt: 'Barbearias', en: 'Barbers' },
  { id: 'spa', pt: 'Spas e Bem-estar', en: 'Spas & Wellness' },
  { id: 'fitness', pt: 'Ginásios', en: 'Gyms' },
] as const;
const selectClass = 'w-full rounded-lg border border-[#d9d5c9] bg-white px-4 py-3 text-[#222222] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b38b23]';

export default function HealthBeautyV1({ language }: { language: Language }) {
  const pt = language === 'pt';
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const availableCities = useMemo(() => CITIES.filter(item => !country || item.country === country), [country]);

  return (
    <div className="min-h-screen bg-white text-[#222222]">
      <section className="page-rail py-10 md:py-14">
        <div className="mb-9 border-b-[3px] border-[#D2AC37] pb-7">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.17em] text-[#987515] sm:text-sm">AngolaLab · {pt ? 'Rede de Saúde e Beleza' : 'Health & Beauty Network'}</p>
          <h1 className="mb-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{pt ? 'Saúde e Beleza' : 'Health & Beauty'}</h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#535353] sm:text-lg">{pt ? 'Explore serviços de saúde, beleza e bem-estar por país, cidade e categoria.' : 'Explore health, beauty and wellness services by country, city and category.'}</p>
          <nav aria-label={pt ? 'Categorias de serviços' : 'Service categories'} className="mt-6">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-medium sm:gap-x-7">
              {[{ id: '', pt: 'Todas', en: 'All' }, ...categories].map(item => (
                <button key={item.id} type="button" aria-pressed={category === item.id} onClick={() => setCategory(item.id)}
                  className={`inline-flex min-h-11 items-center text-left hover:text-[#6d5210] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b18a23] ${category === item.id ? 'font-semibold text-[#987515] underline decoration-[#D2AC37] decoration-2 underline-offset-8' : 'text-[#777777]'}`}>
                  {item[language]}
                </button>
              ))}
            </div>
          </nav>
        </div>
        <section aria-label={pt ? 'Filtros de pesquisa' : 'Search filters'} className="mb-10 rounded-2xl border border-[#ded8c5] bg-white p-5 sm:p-7">
          <h2 className="mb-5 text-lg font-semibold text-[#987515]">{pt ? '01 · Descobrir serviços de saúde e beleza' : '01 · Discover health & beauty services'}</h2>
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
              {pt ? 'Categoria' : 'Category'}
              <select value={category} onChange={event => setCategory(event.target.value)} className={selectClass}>
                <option value="">{pt ? 'Todas as categorias' : 'All categories'}</option>
                {categories.map(item => <option key={item.id} value={item.id}>{item[language]}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#ece8dc] pt-5">
            <p className="text-sm text-[#555555]">{pt ? 'Directório em preparação' : 'Directory in development'}</p>
            <a href="#health-beauty-registration" className="inline-flex rounded-lg border border-[#b18a23] bg-[#fffaf0] px-5 py-3 text-sm font-semibold text-[#75570d] hover:bg-[#f9edcb]">+ {pt ? 'Registar negócio' : 'Register business'}</a>
          </div>
        </section>
        <section aria-label={pt ? 'Resultados de negócios' : 'Business results'}>
          <h2 className="mb-6 text-xl font-semibold text-[#987515]">{pt ? '02 · Perfis de negócios' : '02 · Business profiles'}</h2>
          <div className="rounded-xl border border-[#ded8c5] bg-[#fffaf0] p-8 text-center">
            <p className="mb-2 font-semibold">{pt ? 'Ainda não existem perfis de negócios publicados.' : 'There are no published business profiles yet.'}</p>
            <p className="text-sm text-[#555555]">{pt ? 'A pesquisa estará disponível quando o directório estiver ligado à base de dados.' : 'Search will be available once the directory is connected to the database.'}</p>
            <button type="button" onClick={() => { setCountry(''); setCity(''); setCategory(''); }} className="mt-5 rounded-lg border border-[#b18a23] bg-white px-5 py-2.5 text-sm font-medium text-[#75570d] hover:bg-[#fff6df]">{pt ? 'Limpar filtros' : 'Clear filters'}</button>
          </div>
        </section>
        <section id="health-beauty-registration" className="mt-10 scroll-mt-24 rounded-2xl border border-[#ded8c5] bg-white p-5 sm:p-7">
          <h2 className="text-lg font-semibold text-[#987515]">{pt ? 'Registar negócio' : 'Register business'}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#555555]">{pt ? 'O registo de negócios de saúde e beleza está em preparação. Cada negócio terá um perfil para apresentar os seus serviços.' : 'Health and beauty business registration is in development. Each business will have a profile to present its services.'}</p>
          <p className="mt-3 text-sm leading-relaxed text-[#555555]">{pt ? 'A verificação de identidade pela AngolaLab não substitui licenças profissionais ou autorizações exigidas pelas autoridades competentes.' : 'AngolaLab identity verification does not replace professional licences or authorisations required by the relevant authorities.'}</p>
        </section>
      </section>
    </div>
  );
}
