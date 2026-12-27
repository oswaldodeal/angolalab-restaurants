import Link from 'next/link';

export default function InternationalBusinessV1({ language }: { language: 'en' | 'pt' }) {
  const pt = language === 'pt';
  const home = '/' + language;
  const sections = [
    {
      href: home + '/aeis?from=international-business#research-streams',
      title: pt ? 'Conhecer o mercado angolano' : 'Understand the Angolan market',
      description: pt ? 'Explore a investigação económica, empresarial e tecnológica para compreender o mercado e identificar oportunidades.' : 'Explore economic, business and technology research to understand the market and identify opportunities.',
      action: pt ? 'Explorar investigação' : 'Explore research',
    },
    {
      href: home + '?from=international-business#aeis-business',
      title: pt ? 'Explorar sectores empresariais' : 'Explore business sectors',
      description: pt ? 'Descubra empresas em Angola e consulte as categorias adequadas à sua actividade, incluindo as opções de registo disponíveis.' : 'Discover businesses in Angola and explore categories relevant to your activity, including available registration options.',
      action: pt ? 'Explorar negócios' : 'Explore businesses',
    },
    {
      href: pt ? '/pt/profissionais?from=international-business' : '/en/professionals?from=international-business',
      title: pt ? 'Estabelecer ligações empresariais' : 'Connect with businesses',
      description: pt ? 'Partilhe ideias e explore possibilidades de colaboração com empresas e profissionais na Comunidade da AngolaLab.' : 'Share ideas and explore collaboration with businesses and professionals in AngolaLab Community.',
      action: pt ? 'Explorar comunidade' : 'Explore community',
    },
    {
      href: '/findme?lang=' + language + '&from=international-business',
      title: pt ? 'Descobrir oportunidades com o MeAcha' : 'Discover opportunities with FindMe',
      description: pt ? 'Conheça os produtos, serviços e ofertas disponíveis e descubra como as empresas apresentam a sua actividade aos consumidores.' : 'Explore available products, services and offers, and see how businesses present their activity to consumers.',
      action: pt ? 'Explorar MeAcha' : 'Explore FindMe',
    },
  ];

  return (
    <div className="min-h-screen bg-[#f3f2ef] text-[#222222]">
      <section className="lab-dark-section py-10 sm:py-16">
        <div className="page-rail">
          <h1 className="text-3xl font-bold leading-tight text-white sm:text-5xl">{pt ? 'Negócios Internacionais' : 'International Business'}</h1>
          <h2 className="mt-4 max-w-3xl text-xl font-semibold text-[#f2c94c] sm:text-3xl">{pt ? 'A sua porta de entrada para o mercado angolano.' : 'Your gateway to the Angolan market.'}</h2>
          <p className="mt-4 max-w-3xl leading-7 text-slate-200">{pt ? 'Utilize a AngolaLab para explorar o mercado angolano, conhecer potenciais clientes e parceiros empresariais e descobrir oportunidades para apresentar os seus produtos e serviços.' : 'Use AngolaLab to explore the Angolan market, connect with potential customers and business partners, and discover opportunities to present your products and services.'}</p>
        </div>
      </section>
      <section className="page-rail py-10 md:py-14" aria-labelledby="international-participation-title">
        <h2 id="international-participation-title" className="text-2xl font-bold">{pt ? 'Participar no mercado angolano' : 'Participate in the Angolan market'}</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {sections.map(item => (
            <Link key={item.href} href={item.href} className="group flex min-h-44 flex-col justify-between gap-4 rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] sm:p-6">
              <div>
                <h3 className="text-lg font-bold">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#555]">{item.description}</p>
              </div>
              <span className="text-sm font-semibold text-emerald-700">{item.action} →</span>
            </Link>
          ))}
        </div>
        <Link href={'/findme/opportunities?lang='+language+'&from=international'} className="mt-5 flex flex-col gap-2 rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] sm:flex-row sm:items-center sm:justify-between"><span className="font-semibold">{pt?'MeAcha Plus · Inteligência de procura':'MeAcha Plus · Demand Intelligence'}</span><span className="text-sm font-semibold text-emerald-700">{pt?'Possíveis oportunidades de negócio em Angola':'Potential business opportunities in Angola'} →</span></Link>
        <section className="mt-8 rounded-xl border border-[#c9ae72] bg-white p-5 sm:p-7" aria-labelledby="international-registration-title">
          <h2 id="international-registration-title" className="text-xl font-bold">{pt ? 'Como aderir à AngolaLab' : 'How to join AngolaLab'}</h2>
          <p className="mt-3 max-w-3xl leading-7 text-[#555]">{pt ? 'Crie uma conta AngolaLab, seleccione a categoria da sua empresa e consulte as opções de registo. Utilize o país e a cidade reais da sua empresa. O registo de novos sectores e a publicação de produtos de fornecedores internacionais continuam em desenvolvimento.' : 'Create an AngolaLab account, choose your business category and check the available registration options. Use your company’s actual country and city. Registration for new sectors and product publishing for overseas suppliers are still in development.'}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={pt ? '/pt/registar?from=international-business' : '/en/signup?from=international-business'} className="rounded-lg bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018]">{pt ? 'Criar conta' : 'Create account'}</Link>
            <Link href={home + '?from=international-business#user-guide'} className="rounded-lg border border-[#b18a23] px-5 py-3 text-sm font-semibold text-[#75570d] hover:bg-[#fff6df] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018]">{pt ? 'Como utilizar o AngolaLab' : 'How to use AngolaLab'} →</Link>
          </div>
          <p className="mt-5 text-sm leading-6 text-[#555]">{pt ? 'A AngolaLab facilita a descoberta e a ligação. A participação na plataforma não garante vendas, parcerias ou autorização para exercer actividade comercial em Angola.' : 'AngolaLab supports discovery and connection. Participation in the platform does not guarantee sales, partnerships or permission to conduct business in Angola.'}</p>
        </section>
      </section>
    </div>
  );
}
