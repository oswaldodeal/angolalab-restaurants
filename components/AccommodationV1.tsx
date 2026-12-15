import Link from 'next/link';

export default function AccommodationV1({language}: {language: 'en' | 'pt'}) {
 const pt = language === 'pt';
 const categories = pt ? ['Hotéis', 'Pensões e casas de hóspedes', 'Bed & Breakfast', 'Resorts', 'Hostels', 'Apartamentos turísticos'] : ['Hotels', 'Guest houses', 'Bed & Breakfast', 'Resorts', 'Hostels', 'Serviced apartments'];
 return <main>
  <section className="lab-dark-section py-10 sm:py-16">
   <div className="page-rail">
    <p className="text-xs font-bold uppercase tracking-widest text-[#f2c94c]">AngolaLab · AEIS</p>
    <h1 className="mt-3 text-3xl font-bold text-white sm:text-5xl">{pt ? 'Alojamentos' : 'Accommodation'}</h1>
    <p className="mt-4 max-w-3xl text-slate-300">{pt ? 'Descubra alojamentos e ligue o seu negócio à comunidade AngolaLab.' : 'Discover accommodation and connect your business to the AngolaLab community.'}</p>
   </div>
  </section>
  <section className="bg-[#f3f2ef] py-10 text-[#252525]">
   <div className="page-rail">
    <h2 className="text-2xl font-bold">{pt ? 'Tipos de alojamento' : 'Accommodation types'}</h2>
    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{categories.map(category => <div key={category} className="rounded-xl border border-[#c9ae72] bg-white p-5 font-semibold">{category}</div>)}</div>
    <div className="mt-8 rounded-xl border border-[#c9ae72] bg-white p-6">
     <h2 className="text-xl font-bold">{pt ? 'Registar alojamento' : 'Register accommodation'}</h2>
     <p className="mt-3 text-[#555]">{pt ? 'O registo de alojamentos está em preparação. Ainda não é possível publicar um perfil.' : 'Accommodation registration is in development. Publishing a profile is not yet available.'}</p>
    </div>
    <Link href={pt ? '/pt' : '/en'} className="mt-6 inline-block font-semibold text-[#725716] hover:underline">{pt ? 'Voltar aos negócios' : 'Back to business directory'}</Link>
   </div>
  </section>
 </main>;
}
