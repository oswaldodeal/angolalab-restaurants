import Link from 'next/link';
import { industryPath, industrySectors, type IndustryLanguage, type IndustrySector } from '@/lib/industry-sectors';

export default function IndustryConnection({ language, sector }: { language: IndustryLanguage; sector?: IndustrySector }) {
  const pt = language === 'pt';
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
            <h2 className="text-2xl font-bold">{pt ? 'Produtores' : 'Producers'}</h2>
            <div className="mt-5 rounded-xl border border-[#ded8c5] bg-white p-6">
              <p className="font-semibold">{pt ? 'Ainda não existem perfis de produtores publicados.' : 'No producer profiles have been published yet.'}</p>
              <p className="mt-3 text-sm leading-6 text-[#555]">{pt ? 'O registo e a verificação de produtores deste sector estão em preparação.' : 'Producer registration and verification for this sector are in development.'}</p>
            </div>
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
              <span className="text-sm font-semibold text-emerald-700">{pt ? 'Explorar produtores' : 'Explore producers'} →</span>
            </Link>
          ))}
        </div>
        {!sector && <section className="mt-8 rounded-xl border border-[#ded8c5] bg-white p-6">
          <h2 className="text-xl font-bold">{pt ? 'Participação de produtores' : 'Producer participation'}</h2>
          <p className="mt-3 text-sm leading-6 text-[#555]">{pt ? 'O registo de produtores, a verificação dos perfis e a publicação de produção estão em preparação.' : 'Producer registration, profile verification and production publishing are in development.'}</p>
        </section>}
        <p className="mt-6 text-sm leading-6 text-[#655e50]">{pt ? 'As previsões de produção serão distinguidas das quantidades disponíveis. A AngolaLab não confirma vendas ou disponibilidade de produtos sem dados adequados.' : 'Production forecasts will be distinguished from available quantities. AngolaLab does not confirm sales or product availability without adequate evidence.'}</p>
      </section>
    </div>
  );
}
