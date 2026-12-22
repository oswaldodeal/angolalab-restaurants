import { notFound } from 'next/navigation';
import { publicProducer } from '@/lib/industry-producers';
import type { IndustryLanguage, IndustrySector } from '@/lib/industry-sectors';

export default async function ProducerProfile({language,sector,id}:{language:IndustryLanguage;sector:IndustrySector;id:string}) {
  const pt=language==='pt';
  let row;
  try { row=await publicProducer(sector.id,id); } catch {
    return <section className="bg-white py-10 text-[#222]"><div className="page-rail"><p role="alert">{pt?'Não foi possível carregar o perfil.':'Unable to load the profile.'}</p></div></section>;
  }
  if(!row) notFound();
  return <div className="min-h-screen bg-[#f3f2ef] text-[#222]"><section className="lab-dark-section py-10 sm:py-14"><div className="page-rail">
    <p className="mb-2 font-semibold text-[#f2c94c]">{sector.title[language]}</p>
    <h1 className="text-3xl font-bold sm:text-4xl">{row.name}</h1>
    <p className="mt-3 text-slate-200">{row.municipality}, {row.province}, Angola</p>
  </div></section><section className="page-rail py-10">
    <div className="rounded-xl border border-[#ded8c5] bg-white p-6">
      <p className="font-semibold text-emerald-800">{row.verified_at?(pt?'Produtor Verificado':'Verified producer'):(pt?'Perfil Básico':'Basic profile')}</p>
      {row.verified_at&&<dl className="mt-4 space-y-3"><div><dt className="font-semibold">{pt?'Morada comercial':'Business address'}</dt><dd className="mt-1 space-y-1"><span className="block font-semibold">{row.name}</span><span className="block">{row.address}</span><span className="block">{pt?'Município':'Municipality'}: {row.municipality}</span><span className="block">{pt?'Província':'Province'}: {row.province}</span><span className="block">Angola</span></dd></div><div><dt className="font-semibold">{pt?'Telefone comercial':'Business phone'}</dt><dd>{row.phone}</dd></div></dl>}
      <p className="mt-4 text-sm text-[#555]">{pt?'A publicação de produtos e quantidades de produção está em preparação.':'Product and production quantity publishing is in development.'}</p>
    </div>
  </section></div>
}
