import { restaurantIllustrations,restaurantIllustrationPath } from '@/lib/restaurant-illustrations';
import Link from 'next/link';
import AngolaLabIllustrationMark from './AngolaLabIllustrationMark';
import { illustrationImagePath,talentIllustrations,illustrationCategories,illustrationCategory,galleryPath } from '@/lib/talent-illustrations';
import { industryIllustration } from '@/lib/industry-illustrations';
import { industryRegistrationPath } from '@/lib/industry-sectors';
import { talentPath,type TalentLanguage } from '@/lib/talent-project-fields';

export default function AngolaLabImageGallery({language,category,fromMeAcha=false}:{language:TalentLanguage;category?:unknown;fromMeAcha?:boolean}){
 const pt=language==='pt',path=galleryPath(language),selected=category==="restaurant"?"restaurant":illustrationCategory(category)?category:undefined;
 const categoryPath=(key?:string)=>{const query=new URLSearchParams();if(key)query.set('category',key);if(fromMeAcha)query.set('from','meacha');return path+(query.size?'?'+query.toString():'');};
 const items=talentIllustrations.filter(item=>!selected||item.category===selected);
 const button=(active:boolean)=>'rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] '+(active?'border-[#252a32] bg-[#252a32] text-white':'border-[#d5c8a9] bg-white text-[#252a32] hover:border-[#927018]');
 return <div className="min-h-[65vh] bg-[#f3f2ef] text-[#242424]">
  <section className="lab-dark-section py-12 text-center sm:py-16"><div className="page-rail">
    <p className="mb-3 text-lg font-semibold text-[#f2c94c] sm:text-2xl">{pt?'AngolaLab IA':'AngolaLab AI'}</p>
    <h1 className="text-4xl font-bold text-white sm:text-5xl">{pt?'IA Galeria da AngolaLab':'Image Gallery'}</h1>
    <p className="mx-auto mt-4 max-w-2xl text-slate-200">{pt?'Escolhe uma ilustração para apresentar o teu projecto, investigação, ideia ou produto.':'Choose an illustration to present your project, research, idea or product.'}</p>
  </div></section>
  <section className="page-rail py-8 sm:py-10">
    <nav aria-label={pt?'Categorias de imagens':'Image categories'} className="flex flex-wrap gap-2">
      <Link href={categoryPath()} className={button(!selected)} aria-current={!selected?'page':undefined}>{pt?'Todas':'All'}</Link>
      <Link href={categoryPath('restaurant')} className={button(selected==='restaurant')} aria-current={selected==='restaurant'?'page':undefined}>{pt?'Restaurantes · Bebidas e sobremesas':'Restaurants · Drinks and desserts'}</Link>
      {Object.entries(illustrationCategories).map(([key,label])=><Link key={key} href={categoryPath(key)} className={button(selected===key)} aria-current={selected===key?'page':undefined}>{label[language]}</Link>)}
    </nav>
    <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {(!selected||selected==='restaurant')&&restaurantIllustrations.map(item=><article key={item.id} className="overflow-hidden rounded-xl border border-[#ded8c5] bg-white"><div className="relative aspect-square overflow-hidden"><img src={restaurantIllustrationPath(item.id)!} alt={item[language]} loading="lazy" className="h-full w-full object-cover"/><AngolaLabIllustrationMark language={language}/></div><div className="p-4"><h2 className="font-semibold">{item[language]}</h2><p className="text-sm text-[#555]">{pt?'Selecciona esta imagem no editor de ementa.':'Select this image in your menu editor.'}</p><Link href={pt?'/pt/conta':'/en/account'} className="mt-3 inline-block font-semibold text-emerald-800 underline">{pt?'Gerir ementa':'Manage menu'}</Link></div></article>)}
      {items.map(item=>{
        const src=illustrationImagePath(item.id);
        return <article key={item.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#ded8c5] bg-white">
          <div className="relative aspect-video overflow-hidden"><img src={src} width={800} height={450} alt={item[language]} loading="lazy" className="block h-full w-full object-cover scale-[1.1] origin-top"/><AngolaLabIllustrationMark language={language}/></div>
          <div className="flex flex-1 flex-col p-4 sm:p-5">
            <p className="text-xs font-semibold text-[#76570f]">{illustrationCategories[item.category][language]}</p>
            <h2 className="mt-1 text-lg font-semibold">{item[language]}</h2>
            <div className="mt-4 grid gap-2">
              <Link href={talentPath(language)+'?view=mine&illustration='+item.id} className="rounded-lg bg-emerald-800 px-3 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-900">{pt?'Usar no meu projecto':'Use in my project'}</Link>
              {industryIllustration(item.id)&&<Link href={industryRegistrationPath(language)+'#production'} className="rounded-lg border border-[#b18d32] px-3 py-2.5 text-center text-sm font-semibold text-[#76570f]">{pt?'Gerir produtos do produtor':'Manage producer products'}</Link>}
              <a href={src} download={'AngolaLab-IA-'+item.id+'.jpg'} className="rounded-lg border border-[#b18d32] px-3 py-2.5 text-center text-sm font-semibold text-[#76570f] hover:bg-[#fbf7ed]">{pt?'Descarregar imagem':'Download image'}</a>
            </div>
          </div>
        </article>
      })}
    </div>
    <p className="mt-6 rounded-lg border border-[#ded8c5] bg-white p-4 text-sm leading-6 text-[#555]">{pt?'Estas imagens são geradas por IA e não são fotografias de produtos, instalações ou trabalhos reais. Mantém a identificação AngolaLab IA ao utilizá-las.':'These AI-generated illustrations are not photographs of actual products, facilities or work. Keep the AngolaLab AI identification when using them.'}</p>
  </section>
 </div>;
}
