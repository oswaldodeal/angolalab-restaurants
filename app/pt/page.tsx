import Link from 'next/link';
import HomePromotions from '@/components/HomePromotions';
import HomeUserGuide from '@/components/HomeUserGuide';

export default function EcosystemHomePage() {
 return (<>
  <section className="lab-dark-section w-full py-10 sm:py-20">
   <div className="page-rail">
    <p className="mb-4 hidden text-xs font-bold uppercase tracking-[0.18em] text-[#f2c94c] sm:block">AngolaLab · Investigação · Inteligência · Negócios · Tecnologia · Turismo</p>
    <h1 className="max-w-4xl text-3xl font-bold leading-tight text-white sm:text-5xl">Descobre negócios. Conecta pessoas.</h1>
    <p className="mt-6 hidden max-w-3xl text-lg leading-8 text-slate-300 sm:block">A AngolaLab ajuda negócios a ganhar visibilidade, profissionais a apresentar competências e pessoas a desenvolver projectos digitais. A investigação e a educação sustentam esta missão.</p>
    <div className="mt-6 grid grid-cols-2 gap-2 sm:mt-8 sm:gap-3">
     <a href="#aeis-business" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#d4af37] px-3 py-3 text-center text-sm font-semibold leading-5 text-[#f2c94c] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c94c] sm:px-4">Negócios</a>
     <a href="/pt/aeis#research-streams" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#d4af37] px-3 py-3 text-center text-sm font-semibold leading-5 text-[#f2c94c] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c94c] sm:px-4">Investigação</a>
    </div></div>
  </section>
  <section id="business-directory" aria-labelledby="aeis-business" className="scroll-mt-24 bg-[#f3f2ef] py-14 text-[#252525] sm:py-16">
   <div className="page-rail">
    <HomePromotions language="pt" />
    <h2 id="aeis-business" className="scroll-mt-24 text-2xl font-bold">Negócios</h2><p className="mt-2 text-[#555]">Explore categorias empresariais e descubra serviços locais.</p>
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
     <Link href="/pt/restaurantes" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Restaurantes</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar registos →</span></Link>
     <Link href="/pt/alojamentos" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Hotéis</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar alojamentos →</span></Link>
     <Link href="/pt/imoveis" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Imóveis</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar imóveis →</span></Link>
     <Link href="/pt/aluguer-de-viaturas" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Aluguer de Viaturas</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar empresas →</span></Link>
     <Link href="/pt/comercio-grossista" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Comércio Grossista</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar fornecedores →</span></Link>
     <Link href="/pt/universidades" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Universidades</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar universidades →</span></Link>
     <Link href="/pt/bancos" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Bancos</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar bancos →</span></Link>
     <Link href="/pt/concessionarios-automoveis" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Concessionários Automóveis</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar concessionários →</span></Link>
     <Link href="/pt/educacao" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018]"><span className="text-lg font-bold">Educação</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar educação →</span></Link>
     <a href="/pt/viagens" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018]"><span className="text-lg font-bold">Viagens</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar ofertas →</span></a>
     <Link href="/pt/negocios" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Negócios</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar outros negócios →</span></Link>
     <Link href="/pt/saude-beleza" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Saúde e Beleza</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar serviços →</span></Link>
    </div>
    <p className="mt-5 text-sm leading-6 text-[#70695b]">O registo das novas categorias empresariais está em preparação.</p>
    <Link href="/pt/industria" className="mt-5 flex flex-col gap-3 rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] sm:flex-row sm:items-center sm:justify-between"><div><span className="font-semibold">Ligação Industrial</span><p className="mt-1 text-sm text-[#555]">Agricultura, pescas, avicultura e pecuária.</p></div><span className="text-sm font-semibold text-emerald-700">Explorar sectores de produção →</span></Link>
    <Link href="/findme/opportunities?lang=pt&amp;from=national" className="mt-5 flex flex-col gap-2 rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] sm:flex-row sm:items-center sm:justify-between"><span className="font-semibold">MeAcha Plus · Inteligência de procura</span><span className="text-sm font-semibold text-emerald-700">Possíveis oportunidades de negócio →</span></Link>
    <a href="https://angolalab-63iw-git-feature-global-a84e48-oswaldodeal-s-projects.vercel.app/pt/tech-academy" className="mt-5 flex flex-col gap-2 rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] sm:flex-row sm:items-center sm:justify-between"><span className="flex flex-col gap-2"><span className="font-semibold">Tech Academy</span><span className="text-sm font-bold tracking-wide text-[#927018]">ANGOLALAB · INVESTIGAÇÃO E EDUCAÇÃO</span></span><span className="text-sm font-semibold text-emerald-700">Explorar Tech Academy</span></a>
    <HomeUserGuide language="pt" />
   </div>
  </section>
 </>);
}
