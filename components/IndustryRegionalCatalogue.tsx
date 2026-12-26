import Link from 'next/link';
import { industryPath,industryGroupPath,industryRegistrationPath,type IndustryLanguage,type IndustrySector } from '@/lib/industry-sectors';
import { publicProductGroups,publicRegionalProducts,industryGroupPageSize,type ProductRow } from '@/lib/industry-products';
import { industryProductName } from '@/lib/industry-product-labels';
import IndustryPublicProductCard from '@/components/IndustryPublicProductCard';

export type IndustrySearchParams=Record<string,string|string[]|undefined>;
const value=(v:string|string[]|undefined)=>typeof v==='string'?v.trim().slice(0,120):'';
const pageNumber=(v:string|string[]|undefined)=>typeof v==='string'&&/^\d{1,5}$/.test(v)?Math.max(1,Number(v)):1;
const inputClass='mt-1 block w-full rounded-lg border border-[#d9d5c9] bg-white px-3 py-2 text-[#222]';
export default async function IndustryRegionalCatalogue({language,sector,searchParams}:{language:IndustryLanguage;sector:IndustrySector;searchParams:IndustrySearchParams}){
 const pt=language==='pt',path=industryPath(language,sector),product=value(searchParams.product),province=value(searchParams.province),q=value(searchParams.q),region=value(searchParams.region),page=pageNumber(searchParams.page);
 const listing=value(searchParams.listing);
 const single=Boolean(product&&province);
 let rows:ProductRow[]|null=null;
 try{rows=single?await publicRegionalProducts(sector.id,product,province,page,listing):await publicProductGroups(sector.id,q,region,page,language);}catch{}
 const more=Boolean(rows&&rows.length>industryGroupPageSize),visible=rows?.slice(0,industryGroupPageSize)??[];
 const productName=single?industryProductName(visible[0]?.name??product,language):sector.title[language],provinceName=visible[0]?.province??province;
 const pageHref=(number:number)=>{
  const params=new URLSearchParams();
  if(single){params.set('product',product);params.set('province',province);if(listing)params.set('listing',listing);}else{if(q)params.set('q',q);if(region)params.set('region',region);}
  if(number>1)params.set('page',String(number));
  const query=params.toString();return path+(query?'?'+query:'');
 };
 return <div className="min-h-screen bg-[#f3f2ef] text-[#252525]">
  <section className="lab-dark-section py-10 sm:py-14"><div className="page-rail text-center">
   <p className="mb-3 text-xl font-bold text-[#f2c94c] sm:text-3xl">{single?sector.title[language]:pt?'Ligação Industrial':'Industry Connection'}</p>
   <h1 className="mx-auto max-w-5xl break-words text-4xl font-bold leading-tight text-white sm:text-6xl">{productName}</h1>
   <p className="mx-auto mt-3 max-w-3xl text-base text-slate-200 sm:text-lg">{single?provinceName+', Angola':sector.examples[language]}</p>
  </div></section>
  <section className="page-rail py-8 sm:py-10">
   {single?<div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">{pt?'Produtos Verificados':'Verified Products'}</h2><Link href={path} className="rounded-lg border border-[#b18a23] px-4 py-2 text-sm font-semibold text-[#75570d]">{pt?'Explorar outros produtos':'Explore other products'}</Link></div>:<>
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-semibold">{pt?'Produtos por província':'Products by province'}</h2><Link href={industryRegistrationPath(language)} className="rounded-lg border border-[#b18a23] px-4 py-2 text-sm font-semibold text-[#75570d]">+ {pt?'Registar produtor':'Register producer'}</Link></div>
    <form method="get" action={path} className="mt-4 grid gap-3 rounded-xl border border-[#ded8c5] bg-white p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
     <label className="text-sm font-semibold">{pt?'Produto':'Product'}<input className={inputClass} name="q" defaultValue={q} maxLength={120} placeholder={pt?'Ex.: Laranja':'E.g. Orange'}/></label>
     <label className="text-sm font-semibold">{pt?'Província':'Province'}<input className={inputClass} name="region" defaultValue={region} maxLength={120} placeholder="Huambo"/></label>
     <button className="rounded-lg bg-emerald-800 px-5 py-2 font-semibold text-white">{pt?'Pesquisar':'Search'}</button>
    </form>
    {(q||region)&&<Link href={path} className="mt-2 inline-block text-sm font-semibold text-emerald-800 underline">{pt?'Limpar pesquisa':'Clear search'}</Link>}
   </>}
   <p className="mt-3 text-sm leading-6 text-[#555]">{pt?'Quantidades e preços são declarados pelos produtores. As previsões não representam stock disponível. A verificação não garante stock, qualidade ou venda.':'Quantities and prices are reported by producers. Forecasts are not available stock. Verification does not guarantee stock, quality or sale.'}</p>
   {rows===null?<p role="alert" className="mt-5 rounded-xl border bg-white p-6">{pt?'Não foi possível carregar os produtos.':'Unable to load products.'}</p>:visible.length===0?<p className="mt-5 rounded-xl border border-[#ded8c5] bg-white p-6">{pt?'Ainda não existem produtos verificados para esta pesquisa.':'No verified products for this search yet.'}</p>:single?<div className="mt-5 grid gap-5 sm:grid-cols-2">{visible.map(row=><IndustryPublicProductCard key={row.id} row={row} language={language}/>)}</div>:<div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visible.map(row=><Link key={row.product_key+'|'+row.province_key} href={industryGroupPath(language,sector,row.product_key??'',row.province_key??'')} className="rounded-xl border border-[#c9ae72] bg-white p-5 hover:bg-[#fffcf4]"><h3 className="text-lg font-bold">{industryProductName(row.name,language)}</h3><p className="mt-1 text-sm">{row.province}, Angola</p><p className="mt-3 text-sm font-semibold text-emerald-800">{row.listing_count} {row.listing_count==='1'?(pt?'publicação verificada':'verified listing'):(pt?'publicações verificadas':'verified listings')}</p><p className="mt-3 text-sm font-semibold text-[#75570d]">{pt?'Explorar produtos':'Explore products'} →</p></Link>)}</div>}
   {(page>1||more)&&<nav aria-label={pt?'Paginação':'Pagination'} className="mt-5 flex items-center gap-4">{page>1&&<Link className="rounded-lg border px-4 py-2 text-sm font-semibold" href={pageHref(page-1)}>{pt?'Anterior':'Previous'}</Link>}<span className="text-sm">{pt?'Página':'Page'} {page}</span>{more&&<Link className="rounded-lg border px-4 py-2 text-sm font-semibold" href={pageHref(page+1)}>{pt?'Seguinte':'Next'}</Link>}</nav>}
   <div className="mt-8 flex flex-wrap gap-4 text-sm font-semibold text-emerald-800"><Link href={industryPath(language)} className="underline">{pt?'Sectores de produção':'Production sectors'}</Link><Link href={path+'?view=producers'} className="underline">{pt?'Consultar produtores registados':'View registered producers'}</Link></div>
  </section>
 </div>
}
