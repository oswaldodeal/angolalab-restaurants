import Link from 'next/link';

export default function AeisFoundation({ language }: { language: 'en' | 'pt' }) {
 const pt = language === 'pt';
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
 return <>
 <section className="lab-dark-section py-12 sm:py-20">
 <div className="page-rail">
 <p className="text-xs font-bold uppercase tracking-widest text-[#f2c94c]">AngolaLab · AEIS</p>
 <h1 className="mt-4 text-3xl font-bold text-white sm:text-5xl">{pt ? 'AngolaLab Inteligência Económica' : 'AngolaLab Economic Intelligence'}</h1>
 <h2 className="mt-5 text-xl font-semibold text-[#f2c94c]">{pt ? 'Compreender antes de decidir.' : 'Understand before you decide.'}</h2>
 <p className="mt-4 max-w-3xl leading-7 text-slate-300">{pt ? 'Investigamos sistemas económicos, empresariais e tecnológicos para tornar o conhecimento acessível. Partilhamos conhecimento, explicamos os sistemas e cada pessoa toma as suas próprias decisões.' : 'We research economic, business and technology systems to make knowledge accessible. We share knowledge, explain systems and leave decisions to each individual.'}</p>
 </div></section>
 <section className="bg-[#f3f2ef] py-12 text-[#252525]"><div className="page-rail">
 <h2 id="research-streams" className="scroll-mt-24 text-2xl font-bold sm:text-3xl">{pt ? 'Áreas de investigação' : 'Research streams'}</h2>
 <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{streams.map(([title,description],index) => <Link href={'/'+language+'/aeis/'+['markets','banking','logistics','tourism','business','technology'][index]} key={title} className="rounded-xl border border-[#e4d8bc] bg-white p-6 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-[#927018]"><h3 className="text-lg font-bold">{title}</h3><p className="mt-3 leading-7 text-[#555]">{description}</p><span className="mt-4 block text-sm font-semibold text-emerald-700">{pt?'Explorar pesquisa':'Explore research'} →</span></Link>)}</div>
 <Link id="meacha-plus" href={'/findme/opportunities?lang='+language+'&from=research'} className="mt-6 block scroll-mt-24 rounded-xl border border-[#c9ae72] bg-white p-6 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018]"><h2 className="text-xl font-bold">MeAcha Plus</h2><p className="mt-2 font-semibold text-[#725716]">{pt?'Inteligência de procura':'Demand Intelligence'}</p><p className="mt-3 leading-7 text-[#555]">{pt?'Descubra possíveis oportunidades de negócio através dos interesses agregados dos consumidores.':'Discover potential business opportunities through aggregated customer interests.'}</p><span className="mt-4 block text-sm font-semibold text-emerald-700">{pt?'Explorar inteligência de procura':'Explore demand intelligence'} →</span></Link>
 <section className="mt-10 rounded-xl border border-[#e4d8bc] bg-white p-6"><h2 className="text-xl font-bold">{pt ? 'Pesquisa gratuita' : 'Free research'}</h2><p className="mt-3 text-[#555]">{pt ? 'As publicações serão disponibilizadas após a revisão editorial. Ainda não existem publicações nesta página.' : 'Publications will be available after editorial review. No publications are available on this page yet.'}</p></section>
 <p className="mt-8 font-semibold text-[#725716]">{pt ? 'Observar. Conectar. Aprender. Melhorar.' : 'Observe. Connect. Learn. Improve.'}</p>
 </div></section></>;
}
