import Link from 'next/link';
import { accountsConfigured } from '@/lib/account-auth';
import { demandOpportunities,demandOpportunityThreshold } from '@/lib/meacha-demand';
import { demandItems } from '@/lib/meacha-demand-rules';
import { CITIES } from '@/lib/store';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function DemandOpportunitiesPage({searchParams}:{searchParams:Promise<{lang?:string;from?:string}>}){
 const query=await searchParams,pt=query.lang==='pt',language=pt?'pt':'en';
 const international=query.from==='international';
 const back=query.from==='research'?'/'+language+'/aeis#meacha-plus':international?(pt?'/pt/negocios-internacionais':'/en/international-business'):query.from==='national'?(pt?'/pt#aeis-business':'/en#aeis-business'):'/findme?lang='+language;
 const backLabel=query.from==='research'?(pt?'Investigação':'Research'):international?(pt?'Negócios Internacionais':'International Business'):query.from==='national'?(pt?'Negócios Nacionais':'National Business'):(pt?'MeAcha':'FindMe');
 let rows:null|Awaited<ReturnType<typeof demandOpportunities>>=null;
 if(accountsConfigured())try{rows=await demandOpportunities();}catch{}
 const opportunities=rows?.flatMap(row=>{
  const item=demandItems.find(i=>i.id===row.item_id),city=CITIES.find(c=>c.id===row.city&&c.country===row.country);
  return item&&city&&city.country==='AO'&&['catalogue_gap','no_matching_offer'].includes(row.signal_kind??'')&&['5–9','10–19','20+'].includes(row.interest_band??'')?[{item,city,kind:row.signal_kind,band:row.interest_band}]:[];
 });
 return <main className="min-h-screen bg-[#f3f2ef] text-[#222]"><div className="page-rail py-10">
 <Link href={back} className="font-semibold text-emerald-800 underline">← {backLabel}</Link>
 <h1 className="mt-5 text-3xl font-semibold">MeAcha Plus</h1>
 <p className="mt-2 text-[#555]">{pt?'Inteligência de procura':'Demand Intelligence'}</p>
 <section className="mt-8 space-y-4" aria-labelledby="opportunities-title">
 <h2 id="opportunities-title" className="text-2xl font-semibold">{pt?'Possíveis oportunidades de negócio em Angola':'Potential business opportunities in Angola'}</h2>
 <p className="max-w-3xl text-sm leading-6 text-[#555]">{pt?'Interesses registados nos últimos 30 dias e aceites para investigação através de verificações automáticas ou análise da equipa AngolaLab. Apenas grupos com pelo menos cinco contas distintas são apresentados, em intervalos, sem dados pessoais.':'Interest signals recorded in the last 30 days and accepted for research through automated checks or staff review. Only groups with at least five distinct accounts are shown, in ranges, without personal details.'}</p>
 {opportunities===undefined?<div role="status" className="rounded-xl border border-[#ded8c5] bg-white p-6">{pt?'Inteligência de procura temporariamente indisponível.':'Demand intelligence is temporarily unavailable.'}</div>:opportunities.length===0?<div className="rounded-xl border border-[#ded8c5] bg-white p-6"><h3 className="font-semibold">{pt?'Ainda não existem oportunidades disponíveis.':'No opportunities available yet.'}</h3><p className="mt-2 text-sm text-[#555]">{pt?'Os resultados serão apresentados quando existirem pelo menos '+demandOpportunityThreshold+' contas distintas com sinais aceites para o mesmo produto, cidade e tipo de sinal.':'Results will appear when at least '+demandOpportunityThreshold+' distinct accounts have accepted signals for the same product, city and signal type.'}</p></div>:<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{opportunities.map(({item,city,kind,band})=><article key={item.id+':'+city.id+':'+kind} className="rounded-xl border border-[#c9ae72] bg-white p-5">
 <h3 className="text-lg font-semibold">{item[language]}</h3><p className="mt-1 text-sm text-[#555]">🇦🇴 {city[language]}, {pt?'Angola':'Angola'}</p>
 <p className="mt-4 text-sm text-[#555]">{pt?'Contas com interesse aceite':'Accounts with accepted interest'}</p><p className="mt-1 text-2xl font-semibold text-emerald-800">{band}</p>
 <p className="mt-4 border-t border-[#ded8c5] pt-3 text-sm">{kind==='catalogue_gap'?(pt?'Produto ainda não coberto pelo catálogo':'Product not yet covered by catalogue'):(pt?'Sem oferta correspondente no catálogo pesquisado':'No matching offer in the checked catalogue')}</p>
 </article>)}</div>}
 <p className="rounded-xl border border-[#ded8c5] bg-[#fffcf4] p-4 text-sm leading-6 text-[#555]">{pt?'Estes sinais não são encomendas, percentagens de procura do mercado nem prova de indisponibilidade. Os grupos de cobertura do catálogo e de ofertas não correspondentes são separados; não some os intervalos.':'These signals are not orders, percentages of market demand or proof of unavailability. Catalogue gaps and unmatched offers are separate groups; do not add the ranges.'}</p>
 </section></div></main>;
}
