import Link from 'next/link';
import {researchTopics} from '@/lib/aeis-topics';
import { publications,responseMap } from '@/lib/aeis-research';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';

export default async function AeisStream({language,slug,topic}:{language:'en'|'pt';slug:string;topic?:string}) {
 const pt=language==='pt';
  const streams = pt ? [
 ['Inteligência dos Mercados','Compreender os mercados e os factores económicos.'],
 ['Inteligência Bancária','Investigar serviços bancários e o acesso financeiro em Angola.'],
 ['Inteligência Logística','Estudar fornecedores, comércio grossista e circulação de mercadorias.'],
 ['Inteligência Turística','Investigar turismo, alojamento e serviços locais.'],
 ['Inteligência Empresarial','Compreender oportunidades e desafios empresariais.'],
 ['Inteligência Tecnológica','Investigar tecnologia e inteligência artificial aplicada.']
 ] : [
 ['Market Intelligence','Understand markets and economic drivers.'],
 ['Banking Intelligence','Research banking services and financial access in Angola.'],
 ['Logistics Intelligence','Study suppliers, wholesale and the movement of goods.'],
 ['Tourism Intelligence','Research tourism, accommodation and local services.'],
 ['Business Intelligence','Understand business opportunities and challenges.'],
 ['Technology Intelligence','Research technology and applied artificial intelligence.']
 ];

 const slugs=["markets","banking","logistics","tourism","business","technology"];
 const index=slugs.indexOf(slug);
 if(index<0) notFound();
 await connection();
 const all=await publications(slug).catch(()=>null);
 const selected=researchTopics[slug].some(t=>t[0]===topic)?topic:undefined;
 const items=all===null?null:all.filter(item=>!selected||item.topic===selected);
 const [title,description]=streams[index];
 const topics=researchTopics[slug];
 return <>
 <section className="lab-dark-section py-10 sm:py-14"><div className="page-rail">
 <p className="mt-5 text-xs font-bold uppercase tracking-widest text-[#f2c94c]">AngolaLab · AEIS</p>
 <h1 className="mt-3 text-3xl font-bold text-white sm:text-5xl">{title}</h1>
 <p className="mt-4 max-w-3xl leading-7 text-slate-300">{description}</p>
 </div></section>
 <section className="bg-[#f3f2ef] py-10 text-[#252525]"><div className="page-rail">
 <h2 className="text-xl font-bold">{pt?'Temas de investigação':'Research topics'}</h2>
 <div className="mt-4 flex flex-wrap gap-2">{[['', 'All','Todos'],...topics].map(([id,en,ptLabel])=><Link key={id} href={'/'+language+'/aeis/'+slug+(id?'?topic='+id:'')} aria-current={(selected??'')===id?'page':undefined} className={'rounded-full border border-[#c9ae72] px-4 py-2 text-sm '+((selected??'')===id?'bg-[#252a32] text-white':'bg-white')}>{pt?ptLabel:en}</Link>)}</div>
 <section className="mt-8"><h2 className="text-2xl font-bold">{pt?'Pesquisa gratuita':'Free research'}</h2>
 {items===null?<p role="alert" className="mt-4 rounded-xl border border-[#e4d8bc] bg-white p-6">{pt?'Não foi possível carregar as publicações. Tente novamente mais tarde.':'Unable to load publications. Please try again later.'}</p>:items.length===0?<p className="mt-4 rounded-xl border border-[#e4d8bc] bg-white p-6">{pt?'Ainda não existem publicações nesta área.':'No publications in this stream yet.'}</p>:<div className="mt-4 space-y-4">{items.map(item=><article key={item.id} id={'research-'+item.id} className="scroll-mt-28 rounded-xl border border-[#e4d8bc] bg-white p-5 sm:p-6"><p className="text-xs font-semibold uppercase tracking-wide text-[#987515]">{pt?'Pesquisa gratuita':'Free research'}{item.published_at?' · '+new Date(item.published_at).toLocaleDateString(pt?'pt-PT':'en-GB',{timeZone:'UTC'}):''}</p><h3 className="mt-3 text-xl font-bold break-words">{pt?item.title_pt:item.title_en}</h3><p className="mt-2 break-all text-xs text-[#555]">{pt?'Referência':'Reference'}: {item.reference??item.id}</p>{item.scope&&<p className="mt-3 text-sm text-[#555]">{pt?'Âmbito':'Scope'}: {item.scope==='sector'?(pt?'Investigação sectorial':'Sector research'):item.scope==='individual'?(pt?'Instituição individual':'Individual institution'):(pt?'Investigação comparativa':'Comparative research')}</p>}{item.institutions&&<p className="mt-2 whitespace-pre-wrap break-words text-sm text-[#555]">{pt?'Instituições em análise':'Institutions under research'}: {item.institutions}</p>}<p className="mt-4 whitespace-pre-wrap break-words leading-7 text-[#333]">{pt?item.summary_pt:item.summary_en}</p>{item.institutions&&<details className="mt-4 border-t border-[#e4d8bc] pt-3"><summary className="cursor-pointer font-semibold text-emerald-800">{pt?'Resposta institucional':'Institutional response'}</summary>{Array.from(new Set(item.institutions.split('\n').map(n=>n.trim()).filter(Boolean))).map(name=>{const status=responseMap(item.responses)[name]||'not_contacted';const labels:Record<string,string[]>= {not_required:['Contact not required','Contacto não necessário'],not_contacted:['Not contacted','Não contactado'],awaiting:['Awaiting response','A aguardar resposta'],received:['Response received','Resposta recebida'],no_response:['No response received','Sem resposta']};return <p key={name} className="mt-2 text-sm">{name}: {(labels[status]||labels.not_contacted)[pt?1:0]}</p>})}<p className="mt-3 text-xs text-[#555]">{pt?'A AngolaLab mantém a sua independência editorial.':'AngolaLab maintains editorial independence.'}</p></details>}<details className="mt-4 border-t border-[#e4d8bc] pt-3"><summary className="cursor-pointer font-semibold text-emerald-800">{pt?'Fontes e evidências':'Sources and evidence'}</summary><p className="mt-3 whitespace-pre-wrap break-words text-sm text-[#555]">{item.sources}</p></details><Link className="mt-4 inline-block font-semibold text-emerald-800 underline" href={'/'+language+'/aeis/investors?reference='+encodeURIComponent(item.reference??item.id)}>{pt?'Ler investigação detalhada (conta necessária)':'Read detailed research (account required)'}</Link></article>)}</div>}
 </section>
 <h2 className="mt-10 text-xl font-bold">{pt?'Outras áreas de investigação':'Other research streams'}</h2>
 <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{streams.map(([name],i)=>i===index?null:<Link key={slugs[i]} href={'/'+language+'/aeis/'+slugs[i]} className="rounded-lg border border-[#e4d8bc] bg-white p-4 font-semibold hover:border-[#927018]">{name} →</Link>)}</div>
 </div></section></>;
}
