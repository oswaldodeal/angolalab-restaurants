import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { accountsConfigured } from '@/lib/account-auth';
import { getProfessionalProfile } from '@/lib/professional-profile';
import { publicTalentProjects,ownerTalentProjects } from '@/lib/talent-projects';
import { talentId,talentPath,talentCollaborationFilter,talentCollaborationFilters,type TalentLanguage } from '@/lib/talent-project-fields';
import { changeTalentProject,changeTalentFolder } from '@/app/talent/actions';
import TalentProjectCard from './TalentProjectCard';
import { galleryPath,illustrationId } from '@/lib/talent-illustrations';
import TalentProjectForm from './TalentProjectForm';
import TalentContactRequest from './TalentContactRequest';
export type TalentQuery={view?:string;project?:string;page?:string;result?:string;collaboration?:string;illustration?:string;contactResult?:string};
const statuses:Record<string,{pt:string;en:string}>={draft:{pt:'Rascunho privado',en:'Private draft'},pending:{pt:'A aguardar análise',en:'Awaiting review'},published:{pt:'Publicado',en:'Published'},declined:{pt:'Não aprovado',en:'Declined'},withdrawn:{pt:'Retirado',en:'Withdrawn'},removed:{pt:'Removido',en:'Removed'}};
export default async function TalentProjectsPage({language,query}:{language:TalentLanguage;query:TalentQuery}){
 const pt=language==='pt',path=talentPath(language),mine=query.view==='mine',configured=accountsConfigured();
 const userId=configured?(await auth()).userId:null;
 const profile=mine&&userId?await getProfessionalProfile(userId).catch(()=>null):null;
 const id=talentId(query.project)?query.project:undefined;
 const page=!id&&typeof query.page==='string'&&/^\d{1,5}$/.test(query.page)?Math.max(1,Number(query.page)):1;
 const filter=!mine&&!id&&talentCollaborationFilter(query.collaboration)?query.collaboration:undefined;
 const otherLanguage=pt?'en':'pt';
 const languageQuery=new URLSearchParams({... (mine?{view:'mine'}:{}),...(id?{project:id}:{}),...(filter?{collaboration:filter}:{}),...(!id&&!mine&&page>1?{page:String(page)}:{})}).toString();
 const paging=(n:number)=>path+'?'+new URLSearchParams({...(filter?{collaboration:filter}:{}),page:String(n)}).toString();
 const rows=configured?(mine?(userId?await ownerTalentProjects(userId).catch(()=>null):[]):await publicTalentProjects(id,page,filter).catch(()=>null)):null;
 const message:Record<string,string>={'folder-activated':pt?'Pasta do projecto activada.':'Project folder activated.','folder-deactivated':pt?'Pasta do projecto desactivada.':'Project folder deactivated.',submitted:pt?'Projecto enviado para análise.':'Project submitted for review.',withdrawn:pt?'Projecto retirado.':'Project withdrawn.',invalid:pt?'Confirma a acção.':'Confirm the action.',stale:pt?'O projecto foi alterado.':'The project has changed.', 'not-eligible':pt?'Projecto ou conta não elegível.':'Project or account not eligible.'};
 return <main className="min-h-[65vh] bg-[#f3f2ef] text-[#222]">
  <section className="lab-dark-section py-10 sm:py-14"><div className="page-rail text-center"><h1 className="text-3xl font-bold text-white sm:text-5xl">{pt?'Talentos e Projectos':'Talent & Projects'}</h1><p className="mx-auto mt-4 max-w-3xl text-slate-200">{pt?'Partilha o que sabes fazer. Descobre projectos e oportunidades de colaboração.':'Share what you can do. Discover projects and collaboration opportunities.'}</p></div></section>
  <section className="page-rail py-8">
   <div className="mb-4 flex justify-end gap-2 text-sm font-semibold" aria-label={pt?'Idioma do projecto':'Project language'}><span className="rounded-lg bg-[#252a32] px-3 py-2 text-white" aria-current="true">{language.toUpperCase()}</span><Link href={talentPath(otherLanguage)+(languageQuery?'?'+languageQuery:'')} className="rounded-lg border border-[#b18d32] bg-white px-3 py-2 text-[#76570f]">{otherLanguage.toUpperCase()}</Link></div>
   <nav className="flex flex-wrap gap-3" aria-label={pt?'Projectos':'Projects'}><Link href={path} aria-current={!mine?'page':undefined} className={'rounded-lg border px-4 py-3 font-semibold '+(!mine?'bg-[#252a32] text-white':'bg-white border-[#ded8c5]')}>{pt?'Explorar projectos':'Explore projects'}</Link><Link href={path+'?view=mine'} aria-current={mine?'page':undefined} className={'rounded-lg border px-4 py-3 font-semibold '+(mine?'bg-[#252a32] text-white':'bg-white border-[#ded8c5]')}>{pt?'Os meus projectos':'My projects'}</Link><Link href={galleryPath(language)} className="rounded-lg border border-[#b18d32] bg-white px-4 py-3 font-semibold text-[#76570f]">{pt?'Galeria AngolaLab IA':'AngolaLab AI Gallery'}</Link><a href={pt?'https://angolalab-63iw-git-feature-global-a84e48-oswaldodeal-s-projects.vercel.app/pt/tech-academy':'https://angolalab-63iw-git-feature-global-a84e48-oswaldodeal-s-projects.vercel.app/en/tech-academy'} className="rounded-lg border border-[#b18d32] bg-white px-4 py-3 font-semibold text-[#76570f] hover:bg-[#fffcf4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018]"><span aria-hidden="true">🎓 </span>AngolaLab Tech Academy</a></nav>
   {!mine&&!id&&<div className="mt-5 rounded-xl border border-[#b18d32] bg-white p-5"><h2 className="text-xl font-semibold">{pt?'Para empresas e instituições':'For businesses and institutions'}</h2><p className="mt-2 text-sm text-[#555]">{pt?'Descobre competências e projectos de pessoas interessadas em trabalhar ou colaborar.':'Discover skills and projects from people interested in employment or collaboration.'}</p><nav aria-label={pt?'Filtrar por colaboração':'Filter by collaboration'} className="mt-4 flex flex-wrap gap-2"><Link href={path} aria-current={!filter?'page':undefined} className={'rounded-lg border px-3 py-2 text-sm font-semibold '+(!filter?'bg-[#252a32] text-white':'border-[#ded8c5]')}>{pt?'Todos':'All'}</Link>{Object.entries(talentCollaborationFilters).map(([key,label])=><Link key={key} href={path+'?collaboration='+key} aria-current={filter===key?'page':undefined} className={'rounded-lg border px-3 py-2 text-sm font-semibold '+(filter===key?'bg-[#252a32] text-white':'border-[#ded8c5]')}>{label[language]}</Link>)}</nav></div>}
   {mine&&!userId&&configured?<p className="mt-5 rounded-xl border bg-white p-5">{pt?'Entra na tua conta AngolaLab para criar o teu portefólio.':'Sign in to your AngolaLab account to create your portfolio.'} <Link className="font-semibold text-emerald-800 underline" href={pt?'/pt/entrar':'/en/signin'}>{pt?'Entrar':'Sign in'}</Link></p>:null}
   {mine&&userId&&!profile&&<p className="mt-5 rounded-xl border bg-white p-5">{pt?'Configura primeiro o teu perfil profissional.':'Set up your professional profile first.'} <Link href={(pt?'/pt/conta':'/en/account')+'#professional-profile'} className="font-semibold text-emerald-800 underline">{pt?'A minha conta':'My account'}</Link></p>}
   {mine&&profile&&<TalentProjectForm key={illustrationId(query.illustration)?query.illustration:'default'} language={language} initialIllustration={illustrationId(query.illustration)?query.illustration:undefined}/>}
   {query.result&&mine&&<p role="status" className="mt-4 font-semibold">{message[query.result]??(pt?'Não foi possível concluir a acção.':'Unable to complete the action.')}</p>}
   {rows===null?<p role="status" className="mt-6">{pt?'Projectos temporariamente indisponíveis.':'Projects temporarily unavailable.'}</p>:rows.length===0?(!mine||userId)&&<p className="mt-6 rounded-xl border bg-white p-5">{pt?(mine?'Ainda não tens projectos.':'Ainda não existem projectos publicados.'):mine?'You have no projects yet.':'No published projects yet.'}</p>:<div className={'mt-6 grid gap-5 '+(id&&!mine?'max-w-3xl':'sm:grid-cols-2 lg:grid-cols-3')}>{rows.slice(0,mine?100:24).map(row=><TalentProjectCard key={row.id} row={row} language={language} share={!mine&&!id} showOriginal={mine}>
    {!mine&&row.collaboration!=='none'&&talentId(row.id)&&(id?<TalentContactRequest language={language} projectId={row.id} userId={userId} result={query.contactResult}/>:<Link href={path+'?project='+row.id+'#contact'} className="mt-3 block rounded-lg border border-[#b18d32] px-3 py-2 text-center text-sm font-semibold text-emerald-800">{pt?'Contactar autor':'Contact author'}</Link>)}
    {mine&&<div className="mt-3 border-t pt-3"><p className="text-sm font-semibold text-[#76570f]">{statuses[row.status??'']?.[language]}</p>
     {row.status==='published'&&<form action={changeTalentFolder} className="mt-3 rounded-lg border border-[#ded8c5] bg-[#f8f7f4] p-3">
      <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="lang" value={language}/>
      <p className="text-sm font-semibold">{pt?'📁 Pasta do projecto':'📁 Project folder'}</p>
      <p className="mt-1 text-xs text-[#555]">{pt?'Activa se tens documentação para este projecto. Apenas a indicação será pública; não são carregados ficheiros.':'Activate if you have documentation for this project. Only the indicator is public; no files are uploaded.'}</p>
      <button name="decision" value={row.folder_active==='1'?'deactivate':'activate'} className="mt-3 rounded-lg border border-[#b18d32] bg-white px-3 py-2 text-sm font-semibold text-[#76570f]">{row.folder_active==='1'?(pt?'Desactivar pasta':'Deactivate folder'):(pt?'Activar pasta':'Activate folder')}</button>
     </form>}
     {['draft','pending','published','declined'].includes(row.status??'')&&<form action={changeTalentProject} className="mt-3 space-y-3">
      <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="expected" value={row.updated_at??''}/><input type="hidden" name="lang" value={language}/>
      <label className="flex gap-2 text-sm"><input type="checkbox" name="confirm" required/>{pt?(row.status==='draft'?'Confirmo a acção; autorizo a publicação do projecto e de uma tradução fiel se enviar para análise.':'Confirmo a retirada deste projecto.'):(row.status==='draft'?'Confirm the action; authorise publication of the project and a faithful translation if submitted.':'Confirm withdrawal of this project.')}</label>
      <div className="flex flex-wrap gap-2">{row.status==='draft'&&<button name="decision" value="submit" className="rounded-lg bg-emerald-800 px-3 py-2 text-sm font-semibold text-white">{pt?'Enviar para análise':'Submit for review'}</button>}<button name="decision" value="withdraw" className="rounded-lg border border-red-700 px-3 py-2 text-sm text-red-700">{pt?'Retirar':'Withdraw'}</button></div>
     </form>}
    </div>}
   </TalentProjectCard>)}</div>}
   {!mine&&!id&&(page>1||Boolean(rows&&rows.length>24))&&<nav className="mt-6 flex gap-4">{page>1&&<Link href={paging(page-1)} className="underline">{pt?'Anterior':'Previous'}</Link>}{rows&&rows.length>24&&<Link href={paging(page+1)} className="underline">{pt?'Seguinte':'Next'}</Link>}</nav>}
   <p className="mt-6 text-sm text-[#555]">{pt?'Os projectos e competências são declarados pelos autores. Uma publicação não certifica qualificações ou resultados.':'Projects and skills are declared by their authors. Publication does not certify qualifications or outcomes.'}</p>
   <Link href={pt?'/pt/profissionais':'/en/professionals'} className="mt-4 inline-block font-semibold text-emerald-800 underline">{pt?'Comunidade':'Community'} →</Link>
  </section>
 </main>;
}
