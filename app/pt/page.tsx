import Link from 'next/link';
import HomeDigitalCards from '@/components/HomeDigitalCards';
import HomeTourismCard from '@/components/HomeTourismCard';

export default function EcosystemHomePage() {
 return (<>
  <section className="lab-dark-section w-full py-10 sm:py-20">
   <div className="page-rail">
    <p className="mb-4 hidden text-xs font-bold uppercase tracking-[0.18em] text-[#f2c94c] sm:block">AngolaLab · Investigação · Inteligência · Negócios · Tecnologia · Turismo</p>
    <h1 className="max-w-4xl text-3xl font-bold leading-tight text-white sm:text-5xl">Descubra negócios. Conecte pessoas.</h1>
    <p className="mt-6 hidden max-w-3xl text-lg leading-8 text-slate-300 sm:block">A AngolaLab ajuda negócios a ganhar visibilidade, profissionais a apresentar competências e pessoas a desenvolver projectos digitais. A investigação e a educação sustentam esta missão.</p>
    <div className="mt-6 grid grid-cols-2 gap-2 sm:mt-8 sm:gap-3 md:grid-cols-3 xl:grid-cols-5">
     <a href="#business-directory" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#d4af37] bg-[#d4af37] px-3 py-3 text-center text-sm font-semibold leading-5 text-[#171717] hover:bg-[#f2c94c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c94c] sm:px-4">Inteligência Económica</a>
     <a href="#connections" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#d4af37] px-3 py-3 text-center text-sm font-semibold leading-5 text-[#f2c94c] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c94c] sm:px-4">Conexões Digitais</a>
     <a href="#tourism" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#d4af37] px-3 py-3 text-center text-sm font-semibold leading-5 text-[#f2c94c] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c94c] sm:px-4">Inteligência Turística</a>
     <a href="#website-design" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#d4af37] px-3 py-3 text-center text-sm font-semibold leading-5 text-[#f2c94c] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c94c] sm:px-4">Criação e Manutenção de Websites</a>
     <a href="#business-connection" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#d4af37] px-3 py-3 text-center text-sm font-semibold leading-5 text-[#f2c94c] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c94c] sm:px-4 col-span-2 md:col-span-1">Contacto de Negócios</a>
    </div></div>
  </section>
  <section id="business-directory" aria-labelledby="business-directory-title" className="scroll-mt-24 bg-[#f3f2ef] py-14 text-[#252525] sm:py-16">
   <div className="page-rail">
    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#927018]">AngolaLab · AEIS</p>
    <h2 id="business-directory-title" className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">AngolaLab Inteligência Económica</h2>
    <p className="mt-4 max-w-3xl leading-7 text-[#555]">Os negócios geram perguntas. A investigação desenvolve conhecimento. A tecnologia conecta pessoas.</p>
    <div className="mt-6 grid gap-3 sm:grid-cols-2"><a href="#aeis-business" className="rounded-xl border border-[#c9ae72] bg-white p-5 hover:border-[#927018]"><span className="text-xl font-bold">Negócios</span><p className="mt-2 text-sm text-[#555]">Descobrir empresas e serviços.</p></a><a href="/pt/aeis#research-streams" className="rounded-xl border border-[#c9ae72] bg-white p-5 hover:border-[#927018]"><span className="text-xl font-bold">Investigação</span><p className="mt-2 text-sm text-[#555]">Compreender os sistemas económicos.</p></a></div>
        <h3 id="aeis-business" className="scroll-mt-24 mt-10 text-2xl font-bold">Negócios</h3><p className="mt-2 text-[#555]">Explore categorias empresariais e descubra serviços locais.</p>
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
     <Link href="/pt/restaurantes" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Restaurantes</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar registos →</span></Link>
     <Link href="/pt/alojamentos" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Hotéis</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar alojamentos →</span></Link>
     <Link href="/pt/imoveis" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Imóveis</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar imóveis →</span></Link>
     <Link href="/pt/aluguer-de-viaturas" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Aluguer de Viaturas</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar empresas →</span></Link>
     <Link href="/pt/comercio-grossista" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Comércio Grossista</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar fornecedores →</span></Link>
     <Link href="/pt/universidades" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Universidades</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar universidades →</span></Link>
     <Link href="/pt/bancos" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Bancos</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar bancos →</span></Link>
     <Link href="/pt/concessionarios-automoveis" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Concessionários Automóveis</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar concessionários →</span></Link>
     <a href="https://angolalab-63iw-git-feature-home-a-f0a44a-oswaldodeal-s-projects.vercel.app/home" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018]"><span className="text-lg font-bold">Educação</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar AEIS ↗</span></a>
     <a href="/pt/viagens" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018]"><span className="text-lg font-bold">Viagens</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar ofertas →</span></a>
     <Link href="/pt/negocios" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Negócios</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar outros negócios →</span></Link>
     <Link href="/pt/saude-beleza" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Saúde e Beleza</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explorar serviços →</span></Link>
    </div>
    <p className="mt-5 text-sm leading-6 text-[#70695b]">O registo das novas categorias empresariais está em preparação.</p>
   </div>
  </section>
  <a id="business-connection" href="/business-connection/index.html?lang=pt" className="scroll-mt-24 block border-b-4 border-[#e4bd62] bg-[#181817] py-10 text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#e4bd62] sm:py-16">
   <div className="page-rail">
    <p className="text-sm font-bold uppercase tracking-widest text-[#e4bd62]">Contacto de Negócios</p>
    <h2 className="mt-4 max-w-4xl text-3xl font-bold leading-tight sm:text-6xl">Ligamos a sua empresa a fornecedores e parceiros internacionais.</h2>
    <p className="mt-4">Um serviço gratuito de ligação para empresas angolanas verificadas.</p>
    <span className="mt-6 inline-block rounded-lg bg-[#e4bd62] px-5 py-3 font-bold text-[#181817]">Explorar Contacto de Negócios →</span>
   </div>
  </a>
  <div id="connections" className="scroll-mt-24"><HomeDigitalCards language="pt" /></div>
  <section className="bg-[#f3f2ef] pb-14 text-[#252525]" aria-labelledby="fpp-home-title">
   <div className="page-rail rounded-3xl border border-[#e4d8bc] bg-white p-6 shadow-sm sm:p-9">
    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#927018]">AngolaLab · Conexões Profissionais</p>
    <h2 id="fpp-home-title" className="mt-3 text-3xl font-bold">Competências que atravessam fronteiras.</h2>
    <p className="mt-4 max-w-3xl leading-7 text-[#555]">Partilha ideias de negócio, faz perguntas, apresenta os teus projetos e publica avisos na Comunidade da AngolaLab.</p>
    <div className="mt-6 flex flex-wrap gap-3">
     <Link href="/pt/profissionais" className="rounded-lg bg-[#252a32] px-5 py-3 font-semibold text-white hover:bg-[#424850]">Comunidade da AngolaLab →</Link>
     <Link href="/pt/profissionais/diretorio" className="rounded-lg border border-[#bca36b] px-5 py-3 font-semibold text-[#725716] hover:bg-[#fbf6e9]">Ver diretório de pessoas →</Link>
    </div>
   </div>
  </section>
  <HomeTourismCard language="pt" />
  <section id="website-design" aria-labelledby="website-design-heading" className="scroll-mt-24 bg-[#f3f2ef] pb-14 text-[#252525] sm:pb-20">
   <div className="page-rail rounded-3xl border border-[#e4d8bc] bg-white p-6 shadow-sm sm:p-9">
    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#927018]">AngolaLab · Serviços Digitais</p>
    <h2 id="website-design-heading" className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">Criação e Manutenção de Websites</h2>
    <p className="mt-4 max-w-3xl leading-7 text-[#555]">Criamos e mantemos websites para ajudar empresas a estabelecer a sua presença online e a crescer. Um novo website, melhorias ou apoio contínuo — fale connosco sobre o seu projecto.</p>
    <a href="https://angolalab-web-design.oswaldodeal.chatgpt.site/" className="mt-6 inline-flex max-w-full items-center justify-center rounded-lg bg-[#252a32] px-5 py-3 text-center text-sm font-semibold text-white hover:bg-[#424850] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018]">Explorar Criação de Websites ↗</a>
   </div>
  </section>
 </>);
}