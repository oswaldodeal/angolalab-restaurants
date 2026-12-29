import Link from 'next/link';
import TalentProjectCard from './TalentProjectCard';
import { publicCollaborationMatches } from '@/lib/talent-projects';
import { collaborationSectors } from '@/lib/collaboration-matching';
import { talentPath,type TalentLanguage } from '@/lib/talent-project-fields';
import { accountsConfigured } from '@/lib/account-auth';

export default async function CollaborationMatches({language,postId}:{language:TalentLanguage;postId:unknown}){
 const pt=language==='pt';
 let failed=false;
 const result=accountsConfigured()?await publicCollaborationMatches(postId).catch(()=>{failed=true;return null;}):null;
 return <div className="min-h-screen bg-[#f3f2ef] text-[#242424]">
  <div className="page-rail py-12">
  <Link href={'/findme?lang='+language} className="font-semibold text-emerald-800 underline">← {pt?'MeAcha':'FindMe'}</Link>
  <section id="findme-results" className="mt-6 scroll-mt-28 space-y-5">
   <h1 className="text-3xl font-bold">{pt?'Possíveis correspondências · Colaboração':'Potential matches · Collaboration'}</h1>
   {failed?<p role="status">{pt?'Não foi possível consultar os projectos. Tenta novamente.':'Could not load projects. Please try again.'}</p>:!result?<p>{pt?'Este pedido não está disponível para correspondências.':'This request is not available for matching.'}</p>:<>
    <div className="rounded-xl border border-[#ded8c5] bg-white p-5 space-y-2">
     <p className="text-sm font-semibold text-[#76570f]">{pt?'Pedido da comunidade':'Community request'}</p>
     <h2 className="text-xl font-semibold break-words">{result.title}</h2>
     <p>{collaborationSectors[result.request.sector][language]} · {result.request.place??(pt?'Localidade não indicada':'No location specified')}</p>
     <Link href={(pt?'/pt/profissionais':'/en/professionals')+'?post='+encodeURIComponent(String(postId))+'#post-'+encodeURIComponent(String(postId))} className="text-sm font-semibold text-emerald-800 underline">{pt?'Ver pedido original':'View original request'} →</Link>
    </div>
    <p className="text-sm leading-6 text-[#555]">{pt?'Sugestões baseadas no sector e, quando indicada, na localidade mencionada nos textos de projectos publicados e abertos a colaboração. Sem localidade indicada, não aplicamos um filtro geográfico. A localização não é verificada e nenhuma sugestão garante uma colaboração. Os projectos do autor do pedido são excluídos.':'Suggestions are based on sector and, when specified, place mentions in published projects open to collaboration. If no place is specified, no geographical filter is applied. Location is not verified and no suggestion guarantees collaboration. Projects by the request author are excluded.'}</p>
    {result.rows.length?<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{result.rows.map(row=><TalentProjectCard key={row.id} row={row} language={language} share/>)}</div>:<p className="rounded-xl border border-[#ded8c5] bg-white p-5">{pt?'Ainda não encontrámos correspondências de outros autores no conjunto consultado.':'No matches from other authors were found in the projects checked.'}</p>}
    {result.limited&&<p className="text-sm text-[#555]">{pt?'Piloto: consulta até 200 projectos elegíveis recentes e apresenta até 24 resultados.':'Pilot: checks up to 200 recent eligible projects and displays up to 24 results.'}</p>}
   </>}
   <Link href={talentPath(language)+'?collaboration=open'} className="inline-block rounded-lg border border-[#b18d32] bg-white px-4 py-2 font-semibold text-[#76570f] hover:bg-[#fbf7ed]">{pt?'Explorar todos os projectos abertos a colaboração':'Explore all projects open to collaboration'} →</Link>
  </section>
  </div>
 </div>;
}
