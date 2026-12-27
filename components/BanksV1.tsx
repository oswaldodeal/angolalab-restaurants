'use client';

import { useMemo, useState } from 'react';
import { CITIES, COUNTRIES } from '@/lib/store';

type Language = 'pt' | 'en';

const serviceTypes = [
  { id: 'accounts', pt: 'Contas bancárias', en: 'Bank accounts' },
  { id: 'cards', pt: 'Cartões', en: 'Cards' },
  { id: 'payments', pt: 'Pagamentos e transferências', en: 'Payments & transfers' },
  { id: 'credit', pt: 'Crédito e financiamento', en: 'Credit & finance' },
  { id: 'savings', pt: 'Poupança', en: 'Savings' },
  { id: 'business', pt: 'Serviços empresariais', en: 'Business banking' },
] as const;
const selectClass = 'w-full rounded-lg border border-[#d9d5c9] bg-white px-4 py-3 text-[#222222] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b38b23]';

export default function BanksV1({ language }: { language: Language }) {
  const pt = language === 'pt';
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [serviceType, setServiceType] = useState('');
  const availableCities = useMemo(() => CITIES.filter(item => !country || item.country === country), [country]);

  return (
    <div className="min-h-screen bg-white text-[#222222]">
      <section className="page-rail py-10 md:py-14">
        <div className="mb-9 border-b-[3px] border-[#D2AC37] pb-7">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.17em] text-[#987515] sm:text-sm">AngolaLab · {pt ? 'Rede de Bancos' : 'Banking Network'}</p>
          <h1 className="mb-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{pt ? 'Bancos' : 'Banks'}</h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#535353] sm:text-lg">{pt ? 'Explore bancos por país, cidade e serviços bancários.' : 'Explore banks by country, city and banking services.'}</p>
          <nav aria-label={pt ? 'Serviços bancários' : 'Banking services'} className="mt-6">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-medium sm:gap-x-7">
              {[{ id: '', pt: 'Todos', en: 'All' }, ...serviceTypes].map(item => (
                <button key={item.id} type="button" aria-pressed={serviceType === item.id} onClick={() => setServiceType(item.id)}
                  className={`inline-flex min-h-11 items-center text-left hover:text-[#6d5210] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b18a23] ${serviceType === item.id ? 'font-semibold text-[#987515] underline decoration-[#D2AC37] decoration-2 underline-offset-8' : 'text-[#777777]'}`}>
                  {item[language]}
                </button>
              ))}
            </div>
          </nav>
        </div>
        <section aria-label={pt ? 'Filtros de pesquisa' : 'Search filters'} className="mb-10 rounded-2xl border border-[#ded8c5] bg-white p-5 sm:p-7">
          <h2 className="mb-5 text-lg font-semibold text-[#987515]">{pt ? '01 · Descobrir bancos' : '01 · Discover banks'}</h2>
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
              {pt ? 'Serviço bancário' : 'Banking service'}
              <select value={serviceType} onChange={event => setServiceType(event.target.value)} className={selectClass}>
                <option value="">{pt ? 'Todos os serviços' : 'All services'}</option>
                {serviceTypes.map(item => <option key={item.id} value={item.id}>{item[language]}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#ece8dc] pt-5">
            <p className="text-sm text-[#555555]">{pt ? 'Directório em preparação' : 'Directory in development'}</p>
            <a href="#bank-registration" className="inline-flex rounded-lg border border-[#b18a23] bg-[#fffaf0] px-5 py-3 text-sm font-semibold text-[#75570d] hover:bg-[#f9edcb]">+ {pt ? 'Registar banco' : 'Register bank'}</a>
          </div>
        </section>
        <section aria-label={pt ? 'Resultados de bancos' : 'Bank results'}>
          <h2 className="mb-6 text-xl font-semibold text-[#987515]">{pt ? '02 · Perfis de bancos' : '02 · Bank profiles'}</h2>
          <div className="rounded-xl border border-[#ded8c5] bg-[#fffaf0] p-8 text-center">
            <p className="mb-2 font-semibold">{pt ? 'Ainda não existem perfis de bancos publicados.' : 'There are no published bank profiles yet.'}</p>
            <p className="text-sm text-[#555555]">{pt ? 'A pesquisa estará disponível quando o directório estiver ligado à base de dados.' : 'Search will be available once the directory is connected to the database.'}</p>
            <button type="button" onClick={() => { setCountry(''); setCity(''); setServiceType(''); }} className="mt-5 rounded-lg border border-[#b18a23] bg-white px-5 py-2.5 text-sm font-medium text-[#75570d] hover:bg-[#fff6df]">{pt ? 'Limpar filtros' : 'Clear filters'}</button>
          </div>
        </section>
        <section id="bank-registration" className="mt-10 scroll-mt-24 rounded-2xl border border-[#ded8c5] bg-white p-5 sm:p-7">
          <h2 className="text-lg font-semibold text-[#987515]">{pt ? 'Registar banco' : 'Register bank'}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#555555]">{pt ? 'O registo de bancos está em preparação. Cada instituição terá um perfil para apresentar os seus serviços bancários e, futuramente, ofertas sujeitas a análise.' : 'Bank registration is in development. Each institution will have a single profile for its banking services and, in future, offers subject to review.'}</p>
          <p className="mt-3 text-sm leading-relaxed text-[#555555]">{pt ? 'A AngolaLab disponibiliza informação e visibilidade. A aprovação de produtos e serviços financeiros compete exclusivamente à instituição financeira.' : 'AngolaLab provides information and visibility. Financial product and service approvals remain the responsibility of the financial institution.'}</p>
        </section>
      </section>
    </div>
  );
}
