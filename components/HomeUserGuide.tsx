import Link from 'next/link';

type Step = { title: string; detail: string };
type Topic = { question: string; answer: string };
type Guide = {
  title: string;
  intro: string;
  journey: string;
  steps: Step[];
  topics: Topic[];
  example: string;
  exercise: string;
  links: { href: string; label: string }[];
};

export default function HomeUserGuide({ language }: { language: 'en' | 'pt' }) {
  const pt = language === 'pt';
  const community = pt ? '/pt/profissionais' : '/en/professionals';
  const signup = pt ? '/pt/registar' : '/en/signup';
  const account = pt ? '/pt/conta' : '/en/account';
  const findMe = '/findme?lang=' + language;
  const restaurants = pt ? '/pt/restaurantes' : '/en/restaurants';
  const accommodation = pt ? '/pt/alojamentos' : '/en/accommodation';
  const travel = pt ? '/pt/viagens' : '/en/travelling';
  const research = '/' + language + '/aeis#research-streams';
  const sections: Guide[] = [
    {
      title: pt ? 'Negócios Internacionais' : 'International Business',
      intro: pt
        ? 'Utilize a AngolaLab para explorar o mercado angolano, estabelecer ligações empresariais e apresentar os seus produtos e serviços a potenciais clientes quando as funcionalidades estiverem disponíveis.'
        : 'Use AngolaLab to explore the Angolan market, connect with businesses and present your products and services to potential customers where the features are available.',
      journey: pt ? 'Como participar no mercado angolano' : 'How to participate in the Angolan market',
      steps: [
        { title: pt ? 'Escolher categoria' : 'Choose a category', detail: pt ? 'Explore a Investigação e seleccione o sector da sua empresa.' : 'Explore Research and select your company’s sector.' },
        { title: pt ? 'Consultar localização' : 'Check location', detail: pt ? 'Indique o país e a cidade reais da sua empresa, quando disponíveis.' : 'Use your company’s actual country and city, where available.' },
        { title: pt ? 'Consultar registo' : 'Check registration', detail: pt ? 'Crie uma conta e envie os dados se o registo estiver aberto à sua empresa.' : 'Create an account and submit details if registration is open to your business.' },
        { title: pt ? 'Aguardar análise' : 'Await review', detail: pt ? 'Após a aprovação, consulte as opções de gestão disponíveis para o seu perfil.' : 'After approval, check the management options available for your profile.' },
      ],
      topics: [
        { question: pt ? 'Como encontro parceiros comerciais?' : 'How do I find business partners?', answer: pt ? 'Explore os directórios em Angola por cidade e sector. Consulte os perfis publicados e utilize os contactos públicos disponíveis. Na Comunidade, pode apresentar ideias e procurar colaboração.' : 'Explore directories in Angola by city and sector. Read published profiles and use available public contacts. In Community, you can introduce ideas and seek collaboration.' },
        { question: pt ? 'Posso apresentar produtos de uma empresa estrangeira?' : 'Can I present products from an overseas company?', answer: pt ? 'A publicação depende da categoria, do perfil e das funcionalidades disponíveis. O comércio grossista e outros novos sectores ainda estão em preparação; não utilize uma categoria diferente para contornar essa limitação.' : 'Publishing depends on the category, profile and available features. Wholesale and other new sectors are still in development; do not use an unrelated category to bypass that limitation.' },
        { question: pt ? 'Como utilizo a investigação?' : 'How do I use research?', answer: pt ? 'Consulte a área de Investigação para compreender o mercado angolano e identificar perguntas úteis. Confirme os dados, condições comerciais e requisitos aplicáveis directamente com os potenciais parceiros.' : 'Visit Research to understand the Angolan market and identify useful questions. Confirm business details, commercial terms and applicable requirements directly with potential partners.' },
      ],
      example: pt ? 'Um grossista estrangeiro interessado em fornecer produtos a empresas angolanas pode explorar a investigação e identificar potenciais parceiros. A publicação de produtos ficará disponível quando o registo e o catálogo do sector forem implementados.' : 'An overseas wholesaler interested in supplying Angolan businesses can explore research and identify potential partners. Product publishing will become available when registration and the sector catalogue have been implemented.',
      exercise: pt ? 'Seleccione um sector em Angola. Identifique duas informações que precisaria de confirmar antes de estabelecer uma parceria comercial.' : 'Choose a sector in Angola. Identify two pieces of information you would need to confirm before establishing a business partnership.',
      links: [{ href: pt ? '/pt/negocios-internacionais' : '/en/international-business', label: pt ? 'Negócios Internacionais' : 'International Business' }, { href: '#aeis-business', label: pt ? 'Explorar negócios' : 'Explore businesses' }, { href: community, label: pt ? 'Explorar comunidade' : 'Explore community' }, { href: research, label: pt ? 'Explorar investigação' : 'Explore research' }],
    },
    {
      title: pt ? 'Negócios Nacionais' : 'National Business',
      intro: pt ? 'Crie uma presença digital para a sua empresa em Angola e mantenha as informações que apresenta aos clientes actualizadas.' : 'Build a digital presence for your business in Angola and keep the information you present to customers up to date.',
      journey: pt ? 'Da conta ao perfil empresarial' : 'From account to business profile',
      steps: [
        { title: pt ? 'Criar conta' : 'Create an account', detail: pt ? 'Crie a sua conta AngolaLab ou inicie sessão.' : 'Create your AngolaLab account or sign in.' },
        { title: pt ? 'Escolher sector' : 'Choose your sector', detail: pt ? 'Abra a categoria correcta e consulte o registo.' : 'Open the correct category and check registration.' },
        { title: pt ? 'Enviar pedido' : 'Submit a request', detail: pt ? 'Preencha os dados solicitados e confirme que tem autorização.' : 'Complete the requested details and confirm you are authorised.' },
        { title: pt ? 'Gerir perfil' : 'Manage the profile', detail: pt ? 'Aguarde a análise; após aprovação, actualize os campos disponíveis.' : 'Await review; after approval, update the available fields.' },
      ],
      topics: [
        { question: pt ? 'Que empresas podem registar-se?' : 'Which businesses can register?', answer: pt ? 'Restaurantes, alojamentos e agências de viagens têm opções de registo no projecto-piloto. Consulte a categoria antes de iniciar. Se aparecer Directório em preparação, o registo desse sector ainda não está aberto.' : 'Restaurants, accommodation providers and travel agencies have registration options in the pilot. Check the category before starting. If it says Directory in development, registration for that sector is not open yet.' },
        { question: pt ? 'Como funcionam os perfis Básico, Verificado e Pro Verificado?' : 'How do Basic, Verified and Pro Verified profiles work?', answer: pt ? 'Nos sectores que disponibilizam estes níveis, o perfil Básico permite apresentar informações da empresa após análise; os níveis Verificado e Pro Verificado têm requisitos e funcionalidades adicionais. Consulte as opções da sua categoria. A verificação não é automática e não garante a qualidade dos serviços.' : 'Where these tiers are available, Basic provides a reviewed business listing; Verified and Pro Verified have additional requirements and features. Check your category’s options. Verification is not automatic and does not guarantee service quality.' },
        { question: pt ? 'Como posso apresentar produtos e ofertas?' : 'How can I present products and offers?', answer: pt ? 'Utilize as ferramentas disponíveis no seu perfil. Por exemplo, um restaurante pode manter o menu actualizado, enquanto uma agência elegível pode enviar ofertas de viagens para análise. Confirme preços, condições e disponibilidade antes de publicar. Os resultados de investigação são independentes dos serviços comerciais.' : 'Use the tools available in your profile. For example, a restaurant can keep its menu updated, while an eligible agency can submit travel offers for review. Confirm prices, conditions and availability before publishing. Research findings remain independent of commercial services.' },
      ],
      example: pt ? 'Um proprietário de restaurante em Luanda pode pedir registo, aguardar a análise e, quando o perfil estiver aprovado, actualizar o horário e os itens do menu através das opções disponíveis na sua conta.' : 'A restaurant owner in Luanda can request registration, await review and, once the profile is approved, update opening hours and menu items through the available account options.',
      exercise: pt ? 'Prepare o nome, a categoria, a localização, o horário e uma descrição clara da sua empresa. Confirme os dados antes de enviar um pedido.' : 'Prepare your business name, category, location, opening hours and a clear description. Check the details before submitting a request.',
      links: [{ href: signup, label: pt ? 'Criar conta' : 'Create account' }, { href: account, label: pt ? 'A minha conta' : 'My account' }, { href: restaurants, label: pt ? 'Restaurantes' : 'Restaurants' }, { href: accommodation, label: pt ? 'Alojamentos' : 'Accommodation' }, { href: travel, label: pt ? 'Viagens' : 'Travelling' }],
    },
    {
      title: pt ? 'Oportunidades para Consumidores' : 'Consumer Opportunities',
      intro: pt ? 'Descubra negócios, compare informações disponíveis e utilize a Comunidade para procurar oportunidades com o suporte do MeAcha.' : 'Discover businesses, compare available information and use Community to look for opportunities with support from FindMe.',
      journey: pt ? 'Como tomar uma decisão informada' : 'How to make an informed decision',
      steps: [
        { title: pt ? 'Descobrir' : 'Discover', detail: pt ? 'Abra Negócios ou MeAcha e procure o serviço.' : 'Open Business or FindMe and look for the service.' },
        { title: pt ? 'Comparar' : 'Compare', detail: pt ? 'Leia perfis, preços, datas e condições disponíveis.' : 'Read available profiles, prices, dates and conditions.' },
        { title: pt ? 'Confirmar' : 'Confirm', detail: pt ? 'Verifique os detalhes directamente com a empresa.' : 'Confirm the details directly with the business.' },
        { title: pt ? 'Partilhar' : 'Share', detail: pt ? 'Partilhe a sua experiência onde os comentários estejam disponíveis.' : 'Share your experience where comments are available.' },
      ],
      topics: [
        { question: pt ? 'Como encontro produtos a preços acessíveis?' : 'How do I find affordable products?', answer: pt ? 'Explore o MeAcha e os directórios relevantes. Compare os preços publicados e as condições. Uma oferta de viagem pode expirar ou deixar de estar disponível; confirme sempre o preço e a disponibilidade com a agência.' : 'Explore FindMe and relevant directories. Compare published prices and terms. A travel offer may expire or become unavailable; always confirm the price and availability with the agency.' },
        { question: pt ? 'Como procuro oportunidades na Comunidade?' : 'How do I look for opportunities in Community?', answer: pt ? 'Crie uma conta, configure o perfil de participação em A minha conta e abra a Comunidade. Crie uma publicação com um título claro, a categoria e a sua necessidade. Quando disponíveis, consulte as possíveis correspondências do MeAcha. Uma correspondência não garante uma oferta ou resposta.' : 'Create an account, set up your participation profile in My account and open Community. Create a post with a clear title, category and what you need. Where available, check possible FindMe matches. A match does not guarantee an offer or reply.' },
        { question: pt ? 'Como posso partilhar uma experiência?' : 'How can I share an experience?', answer: pt ? 'Nos perfis que permitem comentários, inicie sessão e siga as instruções de publicação. Descreva apenas a sua experiência real, sem dados pessoais de outras pessoas. Os comentários podem passar por análise antes da publicação. Combine compras, reservas e pagamentos directamente com o prestador.' : 'On profiles that support comments, sign in and follow the posting instructions. Describe your real experience without sharing other people’s personal information. Comments may be reviewed before publication. Arrange purchases, bookings and payments directly with the provider.' },
      ],
      example: pt ? 'Imagine que procura uma refeição a preço acessível em Luanda para o fim de semana. Consulte os restaurantes, publique uma pergunta na Comunidade e explore as possíveis correspondências do MeAcha, se existirem.' : 'Imagine you are looking for an affordable meal in Luanda this weekend. Browse restaurants, post a question in Community and explore possible FindMe matches if they are available.',
      exercise: pt ? 'Escolha uma necessidade real. Consulte dois perfis e escreva três perguntas que faria antes de comprar ou reservar.' : 'Choose a real need. Read two profiles and write three questions you would ask before buying or booking.',
      links: [{ href: findMe, label: pt ? 'Explorar MeAcha' : 'Explore FindMe' }, { href: community, label: pt ? 'Explorar comunidade' : 'Explore community' }, { href: '#aeis-business', label: pt ? 'Explorar negócios' : 'Explore businesses' }],
    },
  ];

  return (
    <section id="user-guide" aria-labelledby="user-guide-title" className="mt-8 scroll-mt-24 rounded-xl bg-[#22262d] p-5 text-white sm:mt-10 sm:p-8">
      <h2 id="user-guide-title" className="text-2xl font-bold text-[#f2c94c]">{pt ? 'Como utilizar o AngolaLab' : 'How to use AngolaLab'}</h2>
      <div className="mt-5 grid gap-3">
        {sections.map(section => (
          <details key={section.title} className="group rounded-lg border border-[#b99b51]">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-4 py-3 font-semibold text-[#f2c94c] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c94c] [&::-webkit-details-marker]:hidden">
              <span>{section.title}</span>
              <span aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180">▾</span>
            </summary>
            <div className="border-t border-[#b99b51]/50 px-4 pb-6 pt-5 sm:px-6">
              <p className="max-w-3xl text-sm leading-6 text-slate-200 sm:text-base">{section.intro}</p>
              <h3 className="mt-6 text-lg font-semibold text-[#f2c94c]">{section.journey}</h3>
              <ol className="mt-4 grid gap-6 lg:grid-cols-4" aria-label={section.journey}>
                {section.steps.map((step, index) => (
                  <li key={step.title} className="relative min-w-0 rounded-lg border border-[#b99b51] bg-[#2d323b] p-4">
                    <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#f2c94c] text-sm font-bold text-[#171717]">{index + 1}</span>
                    <h4 className="font-semibold text-white">{step.title}</h4>
                    <p className="mt-2 text-sm leading-6 text-slate-200">{step.detail}</p>
                    {index < section.steps.length - 1 && (
                      <span aria-hidden="true" className="pointer-events-none absolute -bottom-6 left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center text-xl text-[#f2c94c] lg:-right-6 lg:bottom-auto lg:left-auto lg:top-1/2 lg:translate-x-0 lg:-translate-y-1/2">
                        <span className="lg:hidden">↓</span><span className="hidden lg:inline">→</span>
                      </span>
                    )}
                  </li>
                ))}
              </ol>
              <div className="mt-7 divide-y divide-[#b99b51]/30">
                {section.topics.map(topic => (
                  <div key={topic.question} className="py-4 first:pt-0">
                    <h3 className="font-semibold text-[#f2c94c]">{topic.question}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-200 sm:text-base">{topic.answer}</p>
                  </div>
                ))}
              </div>
              <div className="mt-2 rounded-lg border border-[#b99b51] bg-[#2d323b] p-4">
                <h3 className="font-semibold text-[#f2c94c]">{pt ? 'Exemplo prático' : 'Practical example'}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-200">{section.example}</p>
                <h3 className="mt-4 font-semibold text-[#f2c94c]">{pt ? 'Experimente' : 'Try it yourself'}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-200">{section.exercise}</p>
              </div>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
                {section.links.map(({ href, label }) => (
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
