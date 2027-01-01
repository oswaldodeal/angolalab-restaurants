import Link from 'next/link';
import TalentProjectCard from './TalentProjectCard';
import {talentId,talentPath,type TalentLanguage} from '@/lib/talent-project-fields';
import type {TalentRow} from '@/lib/talent-projects';

export default function FindMeTalentDiscovery({language,rows,page,city}:{language:TalentLanguage;rows:TalentRow[]|null;page:number;city?:string}){
 const pt=language==='pt';
 const path=talentPath(language);
 const browse=(n=1)=>'/findme?'+new URLSearchParams({lang:language,category:'talent',...(city?{city}:{}),...(n>1?{talentPage:String(n)}:{})}).toString()+'#findme-results';
 const published=rows?.filter(row=>row.status==='published'&&talentId(row.id))??[];
 return <section aria-label={pt?'Talentos e Projectos':'Talent & Projects'} className="space-y-4">
  {city&&<p className="text-sm text-[#555]">{pt?'Os projectos não são filtrados por cidade; são apresentados de todas as localizações.':'Projects are not filtered by city; all locations are included.'}</p>}
  <nav className="flex flex-wrap gap-3" aria-label={pt?'Projectos':'Projects'}><Link href={path+'?collaboration=open'} className="inline-block rounded-lg border border-[#b18d32] bg-white px-4 py-2 text-sm font-semibold text-emerald-800">{pt?'Explorar oportunidades de colaboração':'Explore collaboration opportunities'} →</Link><Link href={path+'?collaboration=available'} className="inline-block rounded-lg border border-[#b18d32] bg-white px-4 py-2 text-sm font-semibold text-emerald-800">{pt?'Disponíveis para trabalho':'Available for work'} →</Link><Link href={path+'?view=mine'} className="inline-block rounded-lg border border-[#b18d32] bg-white px-4 py-2 text-sm font-semibold text-emerald-800">{pt?'Os meus projectos':'My projects'} →</Link></nav>
        <nav aria-label={pt?'Recursos de aprendizagem':'Learning resources'} className="grid grid-cols-2 gap-2 sm:gap-3">
          <Link href={(pt?'/pt/ia/galeria':'/en/ai/gallery')+'?from=meacha'} className="flex min-h-11 min-w-0 items-center justify-between gap-2 rounded-lg border border-[#b18d32] bg-white px-3 py-2.5 text-sm font-semibold leading-snug text-[#76570f] hover:bg-[#fbf7ed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] sm:px-4"><span className="min-w-0 break-words">{pt?'IA Galeria da AngolaLab':'AngolaLab AI Gallery'}</span><span aria-hidden="true" className="shrink-0">→</span></Link>
          <a href={'https://angolalab-63iw-git-feature-global-a84e48-oswaldodeal-s-projects.vercel.app/'+language+'/tech-academy?from=meacha'} className="flex min-h-11 min-w-0 items-center justify-between gap-2 rounded-lg border border-[#b18d32] bg-white px-3 py-2.5 text-sm font-semibold leading-snug text-[#76570f] hover:bg-[#fbf7ed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] sm:px-4"><span className="min-w-0 break-words">Tech Academy</span><span aria-hidden="true" className="shrink-0">→</span></a>
        </nav>
  {rows===null?<p role="status" className="text-sm text-[#555]">{pt?'Projectos temporariamente indisponíveis.':'Projects temporarily unavailable.'}</p>:!published.length?<p className="text-[#555]">{pt?'Ainda não existem projectos publicados nesta página.':'No published projects on this page.'}</p>:<div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
   {published.slice(0,24).map(row=><TalentProjectCard key={row.id} row={row} language={language} compact>
    {row.collaboration!=='none'&&<Link href={path+'?project='+row.id+'#contact'} className="flex min-h-10 items-center justify-center rounded-lg border border-[#b18d32] px-2 py-2 text-center text-sm font-semibold leading-tight text-emerald-800 hover:bg-[#fbf7ed]">{pt?'Contactar autor':'Contact author'}</Link>}
   </TalentProjectCard>)}
  </div>}
  {rows!==null&&(page>1||rows.length>24)&&<nav aria-label={pt?'Paginação dos projectos':'Project pages'} className="flex flex-wrap items-center gap-3">
   {page>1&&<Link href={browse(page-1)} className="rounded-lg border px-3 py-2 text-sm font-semibold">{pt?'Anterior':'Previous'}</Link>}
   <span className="text-sm">{pt?'Página':'Page'} {page}</span>
   {rows.length>24&&page<99999&&<Link href={browse(page+1)} className="rounded-lg border px-3 py-2 text-sm font-semibold">{pt?'Seguinte':'Next'}</Link>}
  </nav>}
  <p className="text-xs leading-5 text-[#555]">{pt?'Competências e resultados declarados pelos autores. A publicação não certifica qualificações.':'Skills and outcomes are declared by authors. Publication does not certify qualifications.'}</p>
 </section>;
}
