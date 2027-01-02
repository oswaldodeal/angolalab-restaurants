import Link from 'next/link';
import TalentProjectCard from '@/components/TalentProjectCard';
import {publicOrganisationTalentProjects} from '@/lib/talent-projects';
import {talentPath,talentId,type TalentLanguage} from '@/lib/talent-project-fields';

export default async function IndustryOrganisationProjects({language}:{language:TalentLanguage}){
 const pt=language==='pt',path=talentPath(language);
 const rows=await publicOrganisationTalentProjects().catch(()=>null);
 return <section className="mt-8 space-y-4" aria-labelledby="organisation-projects">
  <div className="flex flex-wrap items-center justify-between gap-3">
   <h2 id="organisation-projects" className="text-xl font-semibold">{pt?'Projectos empresariais':'Business projects'}</h2>
   <Link href={path+'?view=mine'} className="rounded-lg border border-[#b18d32] bg-white px-4 py-2 text-sm font-semibold text-emerald-800">{pt?'Gerir os meus projectos':'Manage my projects'} →</Link>
  </div>
  <p className="text-sm text-[#555]">{pt?'Projectos publicados por empresas Pro Verificadas que podem procurar profissionais ou colaboradores.':'Projects published by Pro Verified businesses that may be seeking staff or collaborators.'}</p>
  {rows===null?<p role="status" className="text-sm">{pt?'Projectos empresariais temporariamente indisponíveis.':'Business projects temporarily unavailable.'}</p>:rows.length===0?<p className="text-sm">{pt?'Ainda não existem projectos empresariais publicados.':'No business projects published yet.'}</p>:<div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">{rows.filter(row=>talentId(row.id)&&row.status==='published'&&row.organisation_name).map(row=><TalentProjectCard key={row.id} row={row} language={language} compact>{row.collaboration!=='none'&&<Link href={path+'?project='+row.id+'#contact'} className="flex min-h-10 items-center justify-center rounded-lg border border-[#b18d32] px-2 py-2 text-center text-sm font-semibold text-emerald-800">{pt?'Contactar organização':'Contact organisation'}</Link>}</TalentProjectCard>)}</div>}
 </section>;
}
