import Link from 'next/link';

export default function NationalBusinessV1({language}:{language:'en'|'pt'}){
 const pt=language==='pt', home='/'+language, from='?from=national-business';
 const sections=[
  {href:home+from+'#aeis-business',title:pt?'Apresentar a sua empresa':'Present your business',description:pt?'Escolha a categoria da sua empresa, consulte as opções de registo disponíveis e apresente os seus produtos ou serviços aos consumidores.':'Choose your business category, check available registration options and present your products or services to customers.',action:pt?'Explorar negócios':'Explore businesses'},
  {href:home+'/aeis'+from+'#research-streams',title:pt?'Compreender o mercado nacional':'Understand the national market',description:pt?'Explore a investigação económica, empresarial e tecnológica da AngolaLab para compreender o mercado e desenvolver o seu negócio.':'Explore AngolaLab economic, business and technology research to understand the market and develop your business.',action:pt?'Explorar investigação':'Explore research'},
  {href:(pt?'/pt/profissionais':'/en/professionals')+from,title:pt?'Colaborar com empresas e profissionais':'Collaborate with businesses and professionals',description:pt?'Partilhe ideias, encontre potenciais parceiros e explore oportunidades de colaboração na Comunidade da AngolaLab.':'Share ideas, meet potential partners and explore collaboration opportunities in AngolaLab Community.',action:pt?'Explorar comunidade':'Explore community'},
  {href:'/findme?lang='+language+'&from=national-business',title:pt?'Conectar com consumidores através do MeAcha':'Connect with customers through FindMe',description:pt?'Descubra como os consumidores encontram produtos e serviços e como os perfis Pro Verificados podem ganhar visibilidade nas funcionalidades disponíveis.':'Discover how customers find products and services and how Pro Verified profiles can gain visibility through available features.',action:pt?'Explorar MeAcha':'Explore FindMe'},
 ];
 return <div className="min-h-screen bg-[#f3f2ef] text-[#222222]">
  <section className="lab-dark-section py-10 sm:py-16"><div className="page-rail">
   <h1 className="text-3xl font-bold leading-tight text-white sm:text-5xl">{pt?'Negócios Nacionais':'National Business'}</h1>
   <h2 className="mt-4 max-w-3xl text-xl font-semibold text-[#f2c94c] sm:text-3xl">{pt?'Desenvolva o seu negócio em Angola.':'Grow your business in Angola.'}</h2>
   <p className="mt-4 max-w-3xl leading-7 text-slate-200">{pt?'Utilize a AngolaLab para dar visibilidade à sua empresa em Angola, conectar-se com consumidores e parceiros e compreender melhor o mercado nacional.':'Use AngolaLab to give your business in Angola visibility, connect with customers and partners, and better understand the national market.'}</p>
  </div></section>
  <section className="page-rail py-10 md:py-14" aria-labelledby="national-participation-title">
    <h2 id="national-participation-title" className="text-2xl font-bold">{pt?'Participar no mercado nacional':'Participate in the national market'}</h2>
    <div className="mt-5 grid gap-4 sm:grid-cols-2">{sections.map(item=><Link key={item.href} href={item.href} className="group flex min-h-44 flex-col justify-between gap-4 rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] sm:p-6"><div><h3 className="text-lg font-bold">{item.title}</h3><p className="mt-3 text-sm leading-6 text-[#555]">{item.description}</p></div><span className="text-sm font-semibold text-emerald-700">{item.action} →</span></Link>)}</div>
    <section className="mt-8 rounded-xl border border-[#c9ae72] bg-white p-5 sm:p-7" aria-labelledby="national-registration-title">
      <h2 id="national-registration-title" className="text-xl font-bold">{pt?'Como aderir à AngolaLab':'How to join AngolaLab'}</h2>
      <p className="mt-3 max-w-3xl leading-7 text-[#555]">{pt?'Crie uma conta AngolaLab, seleccione a categoria do seu negócio e utilize Angola e a cidade real onde opera. Consulte as opções de registo e os requisitos de cada perfil. Algumas categorias ainda estão em desenvolvimento.':'Create an AngolaLab account, select your business category and use Angola and the actual city where your business operates. Check available registration options and each profile’s requirements. Some categories are still in development.'}</p>
      <div className="mt-5 flex flex-wrap gap-3"><Link href={(pt?'/pt/registar':'/en/signup')+from} className="rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018]">{pt?'Criar conta':'Create account'}</Link><Link href={home+from+'#user-guide'} className="rounded-lg border border-[#b18a23] px-5 py-3 text-sm font-semibold text-[#75570d] hover:bg-[#fff6df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018]">{pt?'Como utilizar o AngolaLab':'How to use AngolaLab'} →</Link></div>
      <p className="mt-5 text-sm leading-6 text-[#555]">{pt?'A AngolaLab facilita a descoberta e a ligação. A participação não garante vendas, parcerias ou resultados comerciais.':'AngolaLab supports discovery and connection. Participation does not guarantee sales, partnerships or commercial results.'}</p>
    </section>
  </section>
 </div>;
}
