import Link from 'next/link';

export default function HomeUserGuide({ language }: { language: 'en' | 'pt' }) {
  const pt = language === 'pt';
  const community = pt ? '/pt/profissionais' : '/en/professionals';
  const signup = pt ? '/pt/registar' : '/en/signup';
  const findMe = '/findme?lang=' + language;
  const sections = [
    {
      title: pt ? 'Negócios Internacionais' : 'International Business',
      description: pt
        ? 'Explore as categorias empresariais e descubra empresas em diferentes países. A participação e o registo de novos sectores serão disponibilizados à medida que o directório se desenvolve.'
        : 'Explore business categories and discover companies across countries. Participation and registration for new sectors will become available as the directory develops.',
      links: [{ href: '#aeis-business', label: pt ? 'Explorar negócios' : 'Explore businesses' }, { href: community, label: pt ? 'Explorar comunidade' : 'Explore community' }],
    },
    {
      title: pt ? 'Negócios Nacionais' : 'National Business',
      description: pt
        ? 'Crie uma conta AngolaLab, encontre a categoria da sua empresa e consulte as opções de registo disponíveis. Utilize a comunidade para partilhar ideias e colaborar com outras empresas e profissionais.'
        : 'Create an AngolaLab account, find your business category and check the available registration options. Use the community to share ideas and collaborate with other businesses and professionals.',
      links: [{ href: signup, label: pt ? 'Criar conta' : 'Create account' }, { href: '#aeis-business', label: pt ? 'Explorar categorias' : 'Explore categories' }],
    },
    {
      title: pt ? 'Oportunidades para Consumidores' : 'Consumer Opportunities',
      description: pt
        ? 'Explore o MeAcha para descobrir negócios e ofertas disponíveis. Utilize a comunidade para procurar produtos a preços acessíveis, partilhar ideias e colaborar com profissionais e estudantes.'
        : 'Explore FindMe to discover businesses and available offers. Use the community to look for affordable products, share ideas and collaborate with professionals and students.',
      links: [{ href: findMe, label: pt ? 'Explorar MeAcha' : 'Explore FindMe' }, { href: community, label: pt ? 'Explorar comunidade' : 'Explore community' }],
    },
  ];

  return (
    <section id="user-guide" aria-labelledby="user-guide-title" className="mt-8 scroll-mt-24 rounded-xl bg-[#22262d] p-5 text-white sm:mt-10 sm:p-8">
      <h2 id="user-guide-title" className="text-2xl font-bold text-[#f2c94c]">{pt ? 'Como utilizar o AngolaLab' : 'How to use AngolaLab'}</h2>
      <div className="mt-5 grid gap-3">
        {sections.map(({ title, description, links }) => (
          <details key={title} className="group rounded-lg border border-[#b99b51]">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-4 py-3 font-semibold text-[#f2c94c] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c94c] [&::-webkit-details-marker]:hidden">
              <span>{title}</span>
              <span aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180">▾</span>
            </summary>
            <div className="border-t border-[#b99b51]/50 px-4 pb-5 pt-4">
              <p className="max-w-3xl text-sm leading-6 text-slate-200 sm:text-base">{description}</p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
                {links.map(({ href, label }) => (
                  <Link key={href} href={href} className="rounded-sm text-sm font-semibold text-[#f2c94c] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c94c]">{label} →</Link>
                ))}
              </div>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
