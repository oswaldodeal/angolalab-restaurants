'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CITIES, COUNTRIES } from '@/lib/store';

type Language = 'pt' | 'en';

import {serviceTypes} from '@/lib/bank-service-policy';
const selectClass = 'w-full rounded-lg border border-[#d9d5c9] bg-white px-4 py-3 text-[#222222] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b38b23]';

export default function BanksV1({ language, banks, unavailable, categories, serviceUnavailable }: { language: Language; banks: Record<string,string|null>[]; unavailable: boolean; categories: Record<string,string|null>[]; serviceUnavailable:boolean }) {
  const pt = language === 'pt';
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [service,setService]=useState('');
  const base = pt ? '/pt/bancos' : '/en/banks';
  const visible = banks.filter(b => (!country || b.country === country) && (!city || b.city === city) && (!service || categories.some(c=>c.bank_id===b.id&&c.category===service)));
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
                <button key={item.id} type="button" aria-pressed={service===item.id} disabled={!!item.id&&serviceUnavailable} onClick={()=>setService(item.id)}
                  className={`inline-flex min-h-11 items-center text-left hover:text-[#6d5210] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b18a23] ${service===item.id ? 'font-semibold text-[#987515] underline decoration-[#D2AC37] decoration-2 underline-offset-8' : 'text-[#777777]'}`}>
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
              <select value={service} onChange={e=>setService(e.target.value)} disabled={serviceUnavailable} className={selectClass}>
                <option value="">{pt ? 'Todos os serviços' : 'All services'}</option>
                {serviceTypes.map(item => <option key={item.id} value={item.id}>{item[language]}</option>)}
              </select>
            </label>
          </div>
          {serviceUnavailable&&<p className="mt-3 text-xs text-[#777]">{pt?'Pesquisa por serviço temporariamente indisponível.':'Service search temporarily unavailable.'}</p>}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#ece8dc] pt-5">
            <p className="text-sm text-[#555555]">{unavailable ? (pt ? 'Directório temporariamente indisponível' : 'Directory temporarily unavailable') : visible.length + (pt ? ' perfil(is) encontrado(s)' : ' profile(s) found')}</p>
            <Link href={base + (pt ? '/registar' : '/register')} className="inline-flex rounded-lg border border-[#b18a23] bg-[#fffaf0] px-5 py-3 text-sm font-semibold text-[#75570d] hover:bg-[#f9edcb]">+ {pt ? 'Registar banco' : 'Register bank'}</Link>
          </div>
        </section>
        <section aria-label={pt ? 'Resultados de bancos' : 'Bank results'}>
          <h2 className="mb-6 text-xl font-semibold text-[#987515]">{pt ? '02 · Perfis de bancos' : '02 · Bank profiles'}</h2>
          {unavailable || !visible.length ? <div className="rounded-xl border border-[#ded8c5] bg-[#fffaf0] p-8 text-center">
            <p className="mb-2 font-semibold">{unavailable ? (pt ? 'Directório temporariamente indisponível.' : 'Directory temporarily unavailable.') : banks.length ? (pt ? 'Nenhum perfil corresponde aos filtros.' : 'No profiles match the filters.') : (pt ? 'Ainda não existem perfis de bancos publicados.' : 'There are no published bank profiles yet.')}</p>
            <p className="text-sm text-[#555555]">{unavailable ? (pt ? 'Tente novamente mais tarde.' : 'Please try again later.') : (pt ? 'Os perfis aprovados serão apresentados aqui.' : 'Approved profiles will appear here.')}</p>
            <button type="button" onClick={() => { setCountry(''); setCity(''); setService(''); }} className="mt-5 rounded-lg border border-[#b18a23] bg-white px-5 py-2.5 text-sm font-medium text-[#75570d] hover:bg-[#fff6df]">{pt ? 'Limpar filtros' : 'Clear filters'}</button>
          </div> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map(bank => <Link key={bank.id} href={base+'/'+bank.id} className="rounded-xl border border-[#ded8c5] p-5 hover:border-[#D2AC37]">
              <p className="text-xs font-semibold text-[#987515]">{bank.status==='pro'?(pt?'Pro Verificado':'Pro Verified'):bank.status==='verified'?(pt?'Verificado':'Verified'):(pt?'Basic · Verificação completa pendente':'Basic · Full verification pending')}</p>
              <h3 className="mt-2 text-xl font-semibold">{bank.legal_name}</h3><p className="mt-2 text-sm">{CITIES.find(c=>c.id===bank.city)?.[language]}, {COUNTRIES.find(c=>c.id===bank.country)?.[language]}</p>
              <div className="mt-3 flex flex-wrap gap-2">{serviceTypes.filter(t=>categories.some(c=>c.bank_id===bank.id&&c.category===t.id)).map(t=><span key={t.id} className="rounded border border-[#ded8c5] px-2 py-1 text-xs">{t[language]}</span>)}</div><p className="mt-4 font-semibold text-emerald-800">{pt?'Ver perfil do banco':'View bank profile'} →</p>
            </Link>)}</div>}
        </section>
        <section id="bank-registration" className="mt-10 scroll-mt-24 rounded-2xl border border-[#ded8c5] bg-white p-5 sm:p-7">
          <h2 className="text-lg font-semibold text-[#987515]">{pt ? 'Registar banco' : 'Register bank'}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#555555]">{pt ? 'Cada instituição pode solicitar um perfil sujeito a análise. As instituições verificadas podem submeter serviços com ofertas para análise.' : 'Each institution can request a profile subject to review. Verified institutions can submit services with offers for review.'}</p>
          <p className="mt-3 text-sm leading-relaxed text-[#555555]">{pt ? 'A AngolaLab disponibiliza informação e visibilidade. A aprovação de produtos e serviços financeiros compete exclusivamente à instituição financeira.' : 'AngolaLab provides information and visibility. Financial product and service approvals remain the responsibility of the financial institution.'}</p>
        </section>
      </section>
    </div>
  );
}
