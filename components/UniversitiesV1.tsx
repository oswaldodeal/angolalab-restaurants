'use client';

import { useMemo, useState } from 'react';
import { CITIES, COUNTRIES } from '@/lib/store';

type Language = 'pt' | 'en';

const institutionTypes = [
  { id: 'public', pt: 'Públicas', en: 'Public' },
  { id: 'private', pt: 'Privadas', en: 'Private' },
] as const;
const selectClass = 'w-full rounded-lg border border-[#d9d5c9] bg-white px-4 py-3 text-[#222222] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b38b23]';

export default function UniversitiesV1({ language }: { language: Language }) {
  const pt = language === 'pt';
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [institutionType, setInstitutionType] = useState('');
  const availableCities = useMemo(() => CITIES.filter(item => !country || item.country === country), [country]);

  return (
    <div className="min-h-screen bg-white text-[#222222]">
      <section className="page-rail py-10 md:py-14">
        <div className="mb-9 border-b-[3px] border-[#D2AC37] pb-7">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.17em] text-[#987515] sm:text-sm">AngolaLab · {pt ? 'Rede de Universidades' : 'University Network'}</p>
          <h1 className="mb-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{pt ? 'Universidades' : 'Universities'}</h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#535353] sm:text-lg">{pt ? 'Explore universidades por país, cidade e tipo de instituição.' : 'Explore universities by country, city and institution type.'}</p>
          <nav aria-label={pt ? 'Tipos de instituição' : 'Institution types'} className="mt-6">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-medium sm:gap-x-7">
              {[{ id: '', pt: 'Todas', en: 'All' }, ...institutionTypes].map(item => (
                <button key={item.id} type="button" aria-pressed={institutionType === item.id} onClick={() => setInstitutionType(item.id)}
                  className={`inline-flex min-h-11 items-center text-left hover:text-[#6d5210] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b18a23] ${institutionType === item.id ? 'font-semibold text-[#987515] underline decoration-[#D2AC37] decoration-2 underline-offset-8' : 'text-[#777777]'}`}>
                  {item[language]}
                </button>
              ))}
              <a href={pt ? '/pt/educacao' : '/en/education'} className="inline-flex min-h-11 items-center text-left text-[#777777] hover:text-[#6d5210] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b18a23]">
                {pt ? 'Educação' : 'Education'}
              </a>
            </div>
          </nav>
        </div>
        <section aria-label={pt ? 'Filtros de pesquisa' : 'Search filters'} className="mb-10 rounded-2xl border border-[#ded8c5] bg-white p-5 sm:p-7">
          <h2 className="mb-5 text-lg font-semibold text-[#987515]">{pt ? '01 · Descobrir universidades' : '01 · Discover universities'}</h2>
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
              {pt ? 'Tipo de instituição' : 'Institution type'}
              <select value={institutionType} onChange={event => setInstitutionType(event.target.value)} className={selectClass}>
                <option value="">{pt ? 'Todos os tipos' : 'All types'}</option>
                {institutionTypes.map(item => <option key={item.id} value={item.id}>{item[language]}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#ece8dc] pt-5">
            <p className="text-sm text-[#555555]">{pt ? 'Directório em preparação' : 'Directory in development'}</p>
            <a href="#university-registration" className="inline-flex rounded-lg border border-[#b18a23] bg-[#fffaf0] px-5 py-3 text-sm font-semibold text-[#75570d] hover:bg-[#f9edcb]">+ {pt ? 'Registar universidade' : 'Register university'}</a>
          </div>
        </section>
        <section aria-label={pt ? 'Resultados de universidades' : 'University results'}>
          <h2 className="mb-6 text-xl font-semibold text-[#987515]">{pt ? '02 · Perfis de universidades' : '02 · University profiles'}</h2>
          <div className="rounded-xl border border-[#ded8c5] bg-[#fffaf0] p-8 text-center">
            <p className="mb-2 font-semibold">{pt ? 'Ainda não existem perfis de universidades publicados.' : 'There are no published university profiles yet.'}</p>
            <p className="text-sm text-[#555555]">{pt ? 'A pesquisa estará disponível quando o directório estiver ligado à base de dados.' : 'Search will be available once the directory is connected to the database.'}</p>
            <button type="button" onClick={() => { setCountry(''); setCity(''); setInstitutionType(''); }} className="mt-5 rounded-lg border border-[#b18a23] bg-white px-5 py-2.5 text-sm font-medium text-[#75570d] hover:bg-[#fff6df]">{pt ? 'Limpar filtros' : 'Clear filters'}</button>
          </div>
        </section>
        <section id="university-registration" className="mt-10 scroll-mt-24 rounded-2xl border border-[#ded8c5] bg-white p-5 sm:p-7">
          <h2 className="text-lg font-semibold text-[#987515]">{pt ? 'Registar universidade' : 'Register university'}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#555555]">{pt ? 'O registo de universidades está em preparação. Cada instituição terá um perfil para apresentar as suas faculdades, cursos e informações de admissão.' : 'University registration is in development. Each institution will have a single profile for its faculties, courses and admissions information.'}</p>
          <p className="mt-3 text-sm leading-relaxed text-[#555555]">{pt ? 'A verificação da identidade institucional pela AngolaLab não substitui a acreditação académica pelas autoridades competentes.' : 'AngolaLab institutional identity verification does not replace academic accreditation by the relevant authorities.'}</p>
        </section>
      </section>
    </div>
  );
}
