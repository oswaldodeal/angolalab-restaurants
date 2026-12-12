import Link from 'next/link';
import { notFound } from 'next/navigation';

export default function AeisStream({language,slug}:{language:'en'|'pt';slug:string}) {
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
 const [title,description]=streams[index];
 const topics=pt ? [['Moedas','Taxas de juro','Economia'],['Contas bancárias','Crédito','Cartões','Investimento'],['Fornecedores','Comércio grossista','Transporte'],['Alojamento','Viagens','Serviços locais'],['Empresas','Oportunidades','Parcerias'],['Inteligência artificial','Sistemas digitais','Educação tecnológica']] : [['Currencies','Interest rates','Economy'],['Bank accounts','Credit','Cards','Investment'],['Suppliers','Wholesale','Transport'],['Accommodation','Travel','Local services'],['Businesses','Opportunities','Partnerships'],['Artificial intelligence','Digital systems','Technology education']];
 return <>
 <section className="lab-dark-section py-10 sm:py-14"><div className="page-rail">
 <Link href={'/'+language+'/aeis'} className="text-sm font-semibold text-[#f2c94c]">← {pt?'Áreas de investigação':'Research streams'}</Link>
 <p className="mt-5 text-xs font-bold uppercase tracking-widest text-[#f2c94c]">AngolaLab · AEIS</p>
 <h1 className="mt-3 text-3xl font-bold text-white sm:text-5xl">{title}</h1>
 <p className="mt-4 max-w-3xl leading-7 text-slate-300">{description}</p>
 <Link href={'/'+(pt?'en':'pt')+'/aeis/'+slug} className="mt-5 inline-block rounded-lg border border-[#d4af37] px-4 py-2 text-[#f2c94c]">{pt?'English':'Português'}</Link>
 </div></section>
 <section className="bg-[#f3f2ef] py-10 text-[#252525]"><div className="page-rail">
 <h2 className="text-xl font-bold">{pt?'Temas de investigação':'Research topics'}</h2>
 <div className="mt-4 flex flex-wrap gap-2">{topics[index].map(topic=><span key={topic} className="rounded-full border border-[#c9ae72] bg-white px-4 py-2 text-sm">{topic}</span>)}</div>
 <section className="mt-8 rounded-xl border border-[#e4d8bc] bg-white p-6"><h2 className="text-2xl font-bold">{pt?'Pesquisa gratuita':'Free research'}</h2><p className="mt-3 leading-7 text-[#555]">{pt?'Ainda não existem publicações nesta área. As pesquisas serão disponibilizadas após revisão editorial.':'No publications in this stream yet. Research will be available after editorial review.'}</p></section>
 <h2 className="mt-10 text-xl font-bold">{pt?'Outras áreas de investigação':'Other research streams'}</h2>
 <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{streams.map(([name],i)=>i===index?null:<Link key={slugs[i]} href={'/'+language+'/aeis/'+slugs[i]} className="rounded-lg border border-[#e4d8bc] bg-white p-4 font-semibold hover:border-[#927018]">{name} →</Link>)}</div>
 </div></section></>;
}
