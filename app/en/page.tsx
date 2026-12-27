import Link from 'next/link';
import HomePromotions from '@/components/HomePromotions';
import HomeUserGuide from '@/components/HomeUserGuide';

export default function EcosystemHomePage() {
 return (<>
  <section className="lab-dark-section w-full py-10 sm:py-20">
   <div className="page-rail">
    <p className="mb-4 hidden text-xs font-bold uppercase tracking-[0.18em] text-[#f2c94c] sm:block">AngolaLab · Research · Intelligence · Business · Technology · Tourism</p>
    <h1 className="max-w-4xl text-3xl font-bold leading-tight text-white sm:text-5xl">Discover businesses. Connect people.</h1>
    <p className="mt-6 hidden max-w-3xl text-lg leading-8 text-slate-300 sm:block">AngolaLab helps businesses become visible, professionals share skills and people build digital projects. Research and education support this mission.</p>
    <div className="mt-6 grid grid-cols-2 gap-2 sm:mt-8 sm:gap-3">
     <a href="#aeis-business" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#d4af37] px-3 py-3 text-center text-sm font-semibold leading-5 text-[#f2c94c] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c94c] sm:px-4">Business</a>
     <a href="/en/aeis#research-streams" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#d4af37] px-3 py-3 text-center text-sm font-semibold leading-5 text-[#f2c94c] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2c94c] sm:px-4">Research</a>
    </div></div>
  </section>
  <section id="business-directory" aria-labelledby="aeis-business" className="scroll-mt-24 bg-[#f3f2ef] py-14 text-[#252525] sm:py-16">
   <div className="page-rail">
    <HomePromotions language="en" />
    <h2 id="aeis-business" className="scroll-mt-24 text-2xl font-bold">Business</h2><p className="mt-2 text-[#555]">Explore business categories and discover local services.</p>
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
     <Link href="/en/restaurants" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Restaurants</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explore listings →</span></Link>
     <Link href="/en/accommodation" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Hotels</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explore accommodation →</span></Link>
     <Link href="/en/property" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Property</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explore properties →</span></Link>
     <Link href="/en/car-rental" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Car Rental</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explore rental companies →</span></Link>
     <Link href="/en/wholesale" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Wholesale</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explore suppliers →</span></Link>
     <Link href="/en/universities" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Universities</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explore universities →</span></Link>
     <Link href="/en/banks" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Banks</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explore banks →</span></Link>
     <Link href="/en/car-dealers" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Car Dealers</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explore car dealers →</span></Link>
     <Link href="/en/education" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018]"><span className="text-lg font-bold">Education</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explore Education →</span></Link>
     <a href="/en/travelling" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018]"><span className="text-lg font-bold">Travelling</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explore offers →</span></a>
     <Link href="/en/businesses" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Business</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explore other businesses →</span></Link>
     <Link href="/en/health-beauty" className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4]"><span className="text-lg font-bold">Health &amp; Beauty</span><span className="mt-3 text-sm font-semibold text-emerald-700">Explore services →</span></Link>
    </div>
    <p className="mt-5 text-sm leading-6 text-[#70695b]">Registration for the new business categories is in development.</p>
    <Link href="/en/industry-connection" className="mt-5 flex flex-col gap-3 rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] sm:flex-row sm:items-center sm:justify-between"><div><span className="font-semibold">Industry Connection</span><p className="mt-1 text-sm text-[#555]">Agriculture, fisheries, poultry and livestock.</p></div><span className="text-sm font-semibold text-emerald-700">Explore production sectors →</span></Link>
    <Link href="/findme/opportunities?lang=en&amp;from=national" className="mt-5 flex flex-col gap-2 rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] sm:flex-row sm:items-center sm:justify-between"><span className="font-semibold">MeAcha Plus · Demand Intelligence</span><span className="text-sm font-semibold text-emerald-700">Potential business opportunities →</span></Link>
    <a href="https://angolalab-63iw-git-feature-global-a84e48-oswaldodeal-s-projects.vercel.app/en/tech-academy" className="mt-5 flex flex-col gap-2 rounded-xl border border-[#c9ae72] bg-white p-5 transition-colors hover:border-[#927018] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] sm:flex-row sm:items-center sm:justify-between"><span className="flex flex-col gap-2"><span className="font-semibold">Tech Academy</span><span className="text-sm font-bold tracking-wide text-[#927018]">ANGOLALAB RESEARCH &amp; EDUCATION</span></span><span className="text-sm font-semibold text-emerald-700">Explore Tech Academy</span></a>
    <HomeUserGuide language="en" />
   </div>
  </section>
 </>);
}
