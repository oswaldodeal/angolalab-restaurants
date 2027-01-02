import IndustryOrganisationProjects from '@/components/IndustryOrganisationProjects';
import Link from 'next/link';
import { galleryPath } from '@/lib/talent-illustrations';
import { industryPath, industryRegistrationPath, industrySectors, type IndustryLanguage, type IndustrySector } from '@/lib/industry-sectors';

import { publicProducers } from '@/lib/industry-producers';

export default async function IndustryConnection({ language, sector }: { language: IndustryLanguage; sector?: IndustrySector }) {
  const pt = language === 'pt';
  let rows: Awaited<ReturnType<typeof publicProducers>> | null = null;
  if (sector) { try { rows = await publicProducers(sector.id); } catch {} }
  const title = pt ? 'Ligação Industrial' : 'Industry Connection';
  return (
    <div className="min-h-screen bg-[#f3f2ef] text-[#252525]">
      <section className="lab-dark-section py-10 sm:py-14">
        <div className="page-rail">
          {sector && <p className="mb-3 text-sm font-semibold text-[#f2c94c]">{title}</p>}
          <h1 className="text-3xl font-bold leading-tight text-white sm:text-5xl">{sector ? sector.title[language] : title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-200 sm:text-lg">{sector ? sector.examples[language] : pt ? 'Ligar produtores em Angola a compradores empresariais, grossistas e à indústria de transformação.' : 'Connect producers in Angola with commercial buyers, wholesalers and processors.'}</p>
        </div>
      </section>
      <section className="page-rail py-10 sm:py-14">
        {sector ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-bold">{pt ? 'Produtores' : 'Producers'}</h2><Link href={industryRegistrationPath(language)} className="rounded-lg border border-[#b18a23] px-4 py-3 text-sm font-semibold text-[#75570d] hover:bg-[#fff6df]">+ {pt?'Registar produtor':'Register producer'}</Link></div>
            <Link href={industryPath(language,sector)} className="mt-3 inline-block text-sm font-semibold text-emerald-800 underline">{pt?'Explorar produtos por província':'Explore products by province'}</Link>
            {rows===null?<p role="alert" className="mt-5 rounded-xl border bg-white p-6">{pt?'Não foi possível carregar os produtores.':'Unable to load producers.'}</p>:rows.length===0?<p className="mt-5 rounded-xl border border-[#ded8c5] bg-white p-6">{pt?'Ainda não existem perfis de produtores publicados.':'No producer profiles have been published yet.'}</p>:<div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rows.map(row=><Link key={row.id} href={industryPath(language,sector)+'/'+row.id} className="rounded-xl border border-[#c9ae72] bg-white p-5 hover:bg-[#fffcf4]"><h3 className="text-lg font-bold">{row.name}</h3><p className="mt-2 text-sm text-[#555]">{row.municipality}, {row.province}, Angola</p><p className="mt-3 text-sm font-semibold text-emerald-800">{row.verified_at?(row.pro_active==='1'?(pt?'Pro Verificado':'Pro Verified'):(pt?'Verificado':'Verified')):(pt?'Perfil Básico':'Basic profile')}</p></Link>)}</div>}
            <h2 className="mt-9 text-xl font-bold">{pt ? 'Outros sectores de produção' : 'Other production sectors'}</h2>
          </>
        ) : <h2 className="text-2xl font-bold">{pt ? 'Sectores de produção' : 'Production sectors'}</h2>}
        <div className={"mt-5 grid gap-4 sm:grid-cols-2" + (sector ? ' lg:grid-cols-3' : '')}>
          {industrySectors.filter(item => item.id !== sector?.id).map(item => (
            <Link key={item.id} href={industryPath(language, item)} className="group flex min-h-40 flex-col justify-between gap-4 rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] sm:p-6">
              <div>
                <h3 className="text-lg font-bold">{item.title[language]}</h3>
                <p className="mt-2 text-sm leading-6 text-[#555]">{item.examples[language]}</p>
              </div>
              <span className="text-sm font-semibold text-emerald-700">{pt ? 'Explorar produtos' : 'Explore products'} →</span>
            </Link>
          ))}
        </div>
        {!sector && <section className="mt-8 rounded-xl border border-[#ded8c5] bg-white p-6">
          <h2 className="text-xl font-bold">{pt ? 'Participação de produtores' : 'Producer participation'}</h2>
          <p className="mt-3 text-sm leading-6 text-[#555]">{pt ? 'Regista o teu produtor com um perfil Básico sem análise manual. Pede verificação para publicar produtos.' : 'Register your producer with a Basic profile without manual review. Request verification to publish products.'}</p>
          <Link href={industryRegistrationPath(language)} className="mt-4 inline-flex rounded-lg bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900">{pt?'Registar produtor':'Register producer'} →</Link>
        </section>}
        {!sector&&<IndustryOrganisationProjects language={language}/>}
        <Link href={galleryPath(language)+(sector?'?category='+sector.id:'')} className="mt-6 inline-block rounded-lg border border-[#b18a23] bg-white px-4 py-2 text-sm font-semibold text-[#76570f]">{pt?'IA Galeria da AngolaLab':'AngolaLab AI Gallery'}</Link>
        <p className="mt-6 text-sm leading-6 text-[#655e50]">{pt ? 'As previsões de produção são distinguidas das quantidades disponíveis. A AngolaLab não confirma vendas ou disponibilidade de produtos sem dados adequados.' : 'Production forecasts are distinguished from available quantities. AngolaLab does not confirm sales or product availability without adequate evidence.'}</p>
      </section>
    </div>
  );
}
