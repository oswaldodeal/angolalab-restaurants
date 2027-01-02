import {industryPublishers} from '@/lib/industry-publisher';
import IndustryPublisherIdentity from '@/components/IndustryPublisherIdentity';
import {industryRecruitmentPath} from '@/lib/industry-recruitment-path';
import { notFound } from 'next/navigation';
import { publicProducts } from '@/lib/industry-products';
import Link from 'next/link';
import IndustryPublicProductCard from '@/components/IndustryPublicProductCard';
import { publicProducer } from '@/lib/industry-producers';
import { industryGroupPath, type IndustryLanguage, type IndustrySector } from '@/lib/industry-sectors';

export default async function ProducerProfile({language,sector,id}:{language:IndustryLanguage;sector:IndustrySector;id:string}) {
  const pt=language==='pt';
  let row;
  try { row=await publicProducer(sector.id,id); } catch {
    return <section className="bg-white py-10 text-[#222]"><div className="page-rail"><p role="alert">{pt?'Não foi possível carregar o perfil.':'Unable to load the profile.'}</p></div></section>;
  }
  if(!row) notFound();
  const publisher=(await industryPublishers([id])).get(id);
  let products:Awaited<ReturnType<typeof publicProducts>>|null=null;
  if(row.verified_at)try{products=await publicProducts(id);}catch{}
  return <div className="min-h-screen bg-[#f3f2ef] text-[#222]"><section className="lab-dark-section py-10 sm:py-14"><div className="page-rail">
    <p className="mb-2 font-semibold text-[#f2c94c]">{sector.title[language]}</p>
    <h1 className="text-3xl font-bold sm:text-4xl">{row.name}</h1>
    {publisher&&<div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-200"><span>{pt?'Publicado por:':'Published by:'}</span><IndustryPublisherIdentity name={publisher.name} producerId={id} profileId={publisher.profileId} hasPhoto={publisher.hasPhoto} language={language} header/></div>}
    <p className="mt-3 text-slate-200">{row.municipality}, {row.province}, Angola</p>
    {row.hiring==='1'&&<Link href={industryRecruitmentPath(language,id)!} className="mt-4 inline-block rounded-lg border border-[#b18d32] bg-white px-4 py-2 text-sm font-semibold text-emerald-800">{pt?'VAGAS DE EMPREGO DISPONÍVEIS · Pergunta sobre vagas':'JOB VACANCIES AVAILABLE · Ask about vacancies'} →</Link>}
  </div></section><section className="page-rail py-10">
    {(!products||products.length===0)&&<div className="rounded-xl border border-[#ded8c5] bg-white p-6">
      <p className="font-semibold text-emerald-800">{row.verified_at?(row.pro_active==='1'?(pt?'Produtor Pro Verificado':'Pro Verified producer'):(pt?'Produtor Verificado':'Verified producer')):(pt?'Perfil Básico':'Basic profile')}</p>
      {row.verified_at&&<dl className="mt-4 space-y-3"><div><dt className="font-semibold">{pt?'Morada comercial':'Business address'}</dt><dd className="mt-1 space-y-1"><span className="block font-semibold">{row.name}</span><span className="block">{row.address}</span><span className="block">{pt?'Município':'Municipality'}: {row.municipality}</span><span className="block">{pt?'Província':'Province'}: {row.province}</span><span className="block">Angola</span></dd></div><div><dt className="font-semibold">{pt?'Telefone comercial':'Business phone'}</dt><dd>{row.phone}</dd></div></dl>}

    </div>}
    {row.verified_at&&<section className="mt-8"><h2 className="text-2xl font-semibold">{pt?'Produtos Verificados':'Verified Products'}</h2><p className="mt-2 text-sm text-[#555]">{pt?'Quantidades e preços declarados pelo produtor. A verificação do produto não garante stock, qualidade ou venda.':'Quantities and prices are reported by the producer. Product verification does not guarantee stock, quality or sale.'}</p>{products===null?<p role="alert" className="mt-4">{pt?'Não foi possível carregar os produtos.':'Unable to load products.'}</p>:products.length===0?<p className="mt-4 rounded-xl border border-[#ded8c5] bg-white p-6">{pt?'Ainda não existem produtos verificados publicados.':'No verified products published yet.'}</p>:<div className="mt-4 grid gap-4 sm:grid-cols-2">{products.map(product=><div key={product.id} className="space-y-2"><IndustryPublicProductCard hidePublisher row={{...product,producer_name:row.name,sector:sector.id,province:row.province,municipality:row.municipality,public_address:row.address,public_phone:row.phone,pro_active:row.pro_active}} language={language}/><Link href={industryGroupPath(language,sector,product.name??'',row.province??'')} className="inline-block text-sm font-semibold text-emerald-800 underline">{pt?'Ver todos os produtores deste produto na província':'View all producers of this product in the province'} →</Link></div>)}</div>}</section>}
  </section></div>
}
