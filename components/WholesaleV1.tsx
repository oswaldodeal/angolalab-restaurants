'use client';

import { useMemo, useState } from 'react';
import { CITIES, COUNTRIES } from '@/lib/store';

type Language = 'pt' | 'en';
const categories = [
  { id: 'food-beverages', pt: 'Alimentação e Bebidas', en: 'Food & Beverages' },
  { id: 'hygiene-cleaning', pt: 'Higiene e Limpeza', en: 'Hygiene & Cleaning' },
  { id: 'construction', pt: 'Materiais de Construção', en: 'Building Materials' },
  { id: 'technology', pt: 'Tecnologia', en: 'Technology' },
  { id: 'clothing', pt: 'Vestuário e Calçado', en: 'Clothing & Footwear' },
  { id: 'industrial', pt: 'Equipamentos Industriais', en: 'Industrial Equipment' },
  { id: 'packaging', pt: 'Embalagens', en: 'Packaging' },
] as const;

const selectClass = 'w-full rounded-lg border border-[#d9d5c9] bg-white px-4 py-3 text-[#222222] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b38b23]';

export default function WholesaleV1({ language }: { language: Language }) {
  const pt = language === 'pt';
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('');
  const [supplierType, setSupplierType] = useState('');
  const availableCities = useMemo(() => CITIES.filter(item => !country || item.country === country), [country]);

  return (
    <div className="min-h-screen bg-white text-[#222222]">
      <section className="page-rail py-10 md:py-14">
        <div className="mb-9 border-b-[3px] border-[#D2AC37] pb-7">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.17em] text-[#987515] sm:text-sm">AngolaLab · {pt ? 'Rede de Comércio Grossista' : 'Wholesale Network'}</p>
          <h1 className="mb-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{pt ? 'Comércio Grossista' : 'Wholesale'}</h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#535353] sm:text-lg">{pt ? 'Explore fornecedores grossistas por país, cidade, categoria de produtos e tipo de fornecedor.' : 'Explore wholesale suppliers by country, city, product category and supplier type.'}</p>
          <nav aria-label={pt ? 'Categorias de produtos' : 'Product categories'} className="mt-6">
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
          <h2 className="mb-5 text-lg font-semibold text-[#987515]">{pt ? '01 · Descobrir fornecedores grossistas' : '01 · Discover wholesale suppliers'}</h2>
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
              {pt ? 'Categoria de produtos' : 'Product category'}
              <select value={category} onChange={event => setCategory(event.target.value)} className={selectClass}>
                <option value="">{pt ? 'Todos os tipos' : 'All types'}</option>
                {categories.map(item => <option key={item.id} value={item.id}>{item[language]}</option>)}
              </select>
            </label>
            <label className="flex min-w-0 flex-col gap-2 text-sm font-medium">
              {pt ? 'Tipo de fornecedor' : 'Supplier type'}
              <select value={supplierType} onChange={event => setSupplierType(event.target.value)} className={selectClass}>
                <option value="">{pt ? 'Todos os fornecedores' : 'All supplier types'}</option>
                <option value="wholesaler">{pt ? 'Grossista' : 'Wholesaler'}</option>
                <option value="distributor">{pt ? 'Distribuidor' : 'Distributor'}</option>
                <option value="manufacturer">{pt ? 'Fabricante' : 'Manufacturer'}</option>
                <option value="importer">{pt ? 'Importador' : 'Importer'}</option>
              </select>
            </label>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#ece8dc] pt-5">
            <p className="text-sm text-[#555555]">{pt ? 'Directório em preparação' : 'Directory in development'}</p>
            <a href="#wholesale-registration" className="inline-flex rounded-lg border border-[#b18a23] bg-[#fffaf0] px-5 py-3 text-sm font-semibold text-[#75570d] hover:bg-[#f9edcb]">+ {pt ? 'Registar fornecedor' : 'Register supplier'}</a>
          </div>
        </section>
        <section aria-label={pt ? 'Resultados de fornecedores' : 'Supplier results'}>
          <h2 className="mb-6 text-xl font-semibold text-[#987515]">{pt ? '02 · Perfis de fornecedores' : '02 · Supplier profiles'}</h2>
          <div className="rounded-xl border border-[#ded8c5] bg-[#fffaf0] p-8 text-center">
            <p className="mb-2 font-semibold">{pt ? 'Ainda não existem perfis de fornecedores publicados.' : 'There are no published supplier profiles yet.'}</p>
            <p className="text-sm text-[#555555]">{pt ? 'A pesquisa estará disponível quando o directório estiver ligado à base de dados.' : 'Search will be available once the directory is connected to the database.'}</p>
            <button type="button" onClick={() => { setCountry(''); setCity(''); setCategory(''); setSupplierType(''); }} className="mt-5 rounded-lg border border-[#b18a23] bg-white px-5 py-2.5 text-sm font-medium text-[#75570d] hover:bg-[#fff6df]">{pt ? 'Limpar filtros' : 'Clear filters'}</button>
          </div>
        </section>
        <section id="wholesale-registration" className="mt-10 scroll-mt-24 rounded-2xl border border-[#ded8c5] bg-white p-5 sm:p-7">
          <h2 className="text-lg font-semibold text-[#987515]">{pt ? 'Registar fornecedor' : 'Register supplier'}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#555555]">{pt ? 'O registo de fornecedores está em preparação. Ainda não é possível publicar um perfil.' : 'Supplier registration is in development. Publishing a profile is not yet available.'}</p>
        </section>
      </section>
    </div>
  );
}
