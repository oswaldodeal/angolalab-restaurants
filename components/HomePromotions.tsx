import Link from 'next/link';

export default function HomePromotions({ language }: { language: 'en' | 'pt' }) {
  const pt = language === 'pt';
  return (
    <aside aria-label={pt ? 'Destaques da AngolaLab' : 'AngolaLab highlights'} className="mb-10 grid gap-4 sm:grid-cols-2 sm:gap-5 sm:mb-12">
      <Link href="#aeis-business" className="group flex min-h-48 flex-col items-start justify-between gap-4 rounded-xl border border-[#c9ae72] bg-[#22262d] p-5 text-white transition-colors hover:border-[#f2c94c] hover:bg-[#2d323b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] sm:p-7">
        <div>
          <h2 className="text-xl font-bold leading-tight text-[#f2c94c] sm:text-2xl">{pt ? 'Ligue a sua empresa aos clientes.' : 'Connect your business with customers.'}</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-200 sm:text-base">{pt ? 'Utilize a AngolaLab para dar visibilidade à sua empresa, aos seus produtos e serviços.' : 'Use AngolaLab to make your business, products and services more visible.'}</p>
        </div>
        <span className="text-sm font-semibold text-[#f2c94c] group-hover:underline">{pt ? 'Explorar negócios' : 'Explore businesses'} →</span>
      </Link>
      <Link href={pt ? '/pt/profissionais' : '/en/professionals'} className="group flex min-h-48 flex-col items-start justify-between gap-4 rounded-xl border border-[#c9ae72] bg-[#22262d] p-5 text-white transition-colors hover:border-[#f2c94c] hover:bg-[#2d323b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] sm:p-7">
        <div>
          <h2 className="text-xl font-bold leading-tight text-[#f2c94c] sm:text-2xl">{pt ? 'Descubra oportunidades na nossa comunidade.' : 'Discover opportunities in our community.'}</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-200 sm:text-base">{pt ? 'Procure produtos a preços acessíveis, partilhe ideias e colabore com profissionais e estudantes com o suporte do MeAcha.' : 'Find affordable products, share ideas and collaborate with professionals and students with support from FindMe.'}</p>
        </div>
        <span className="text-sm font-semibold text-[#f2c94c] group-hover:underline">{pt ? 'Explorar comunidade' : 'Explore community'} →</span>
      </Link>
    </aside>
  );
}
