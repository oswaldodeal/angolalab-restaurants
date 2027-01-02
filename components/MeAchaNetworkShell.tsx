import {meachaAccountPath} from '@/lib/meacha-account-paths';
import Link from 'next/link';
import {ClerkProvider,SignOutButton} from '@clerk/nextjs';
import {enGB,ptPT} from '@clerk/localizations';
import {talentPath} from '@/lib/talent-project-fields';
import {industryPath} from '@/lib/industry-sectors';
import type {MeAchaIdentity,MeAchaBusinessChoice} from '@/lib/meacha-identity-policy';
import MeAchaProfileSelector from '@/components/MeAchaProfileSelector';

export type MeAchaGroup='discover'|'talent'|'industry'|'community';
export function MeAchaNetworks({language,active}:{language:'pt'|'en';active:MeAchaGroup}){
 const pt=language==='pt';
 const networks=[['discover',pt?'Descubra no MeAcha':'Discover on FindMe'],['talent',pt?'Talentos e Projectos':'Talent & Projects'],['industry',pt?'Ligação Industrial':'Industry Connection'],['community',pt?'Comunidade da AngolaLab':'AngolaLab Community']];
 return <nav aria-label={pt?'Redes MeAcha':'FindMe networks'} className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
  {networks.map(([id,label])=><Link key={id} href={id==='community'?(pt?'/pt/profissionais':'/en/professionals'):'/findme?'+new URLSearchParams({lang:language,...(id==='discover'?{}:{category:id})})} aria-current={active===id?'page':undefined} className={'rounded-xl border px-4 py-3 text-sm font-semibold '+(active===id?'border-[#b18d32] bg-[#fffdf8] text-[#76570f]':'border-[#b18d32] bg-white text-emerald-800 hover:bg-[#fbf7ed]')}>{label}</Link>)}
 </nav>;
}
export function MeAchaAccountPanel({language,identity,profile,group,followingHref}:{language:'pt'|'en';identity:MeAchaIdentity;profile?:{personal:MeAchaIdentity;businesses:MeAchaBusinessChoice[]|null;activeKey:string}|null;group:MeAchaGroup;followingHref?:string}){
 const pt=language==='pt', identityName=identity.name,identityPhoto=identity.photo,identityIsBusiness=identity.business;
 const accountPath=meachaAccountPath(language);
 const profilePath=meachaAccountPath(language,'profile');
 const community=[pt?'/pt/profissionais':'/en/professionals',pt?'A minha comunidade':'My community'];
 const producers=['/findme?'+new URLSearchParams({lang:language,category:'industry',following:'1'})+'#findme-results',pt?'Todos os produtos dos produtores que sigo':'All products from producers I follow'];
 const links=group==='community'?[[pt?'/pt/profissionais/diretorio':'/en/professionals/directory',pt?'Diretório de pessoas':'People directory'],[(pt?'/pt/profissionais':'/en/professionals')+'#community-following',pt?'Pessoas e negócios que sigo':'People and businesses I follow'],['#community-posts',pt?'Publicações':'Posts']]:group==='talent'?[[talentPath(language)+'?view=mine',pt?'Os meus projectos':'My projects'],[pt?'/pt/conta/colaboracoes':'/en/account/collaborations',pt?'Pedidos de colaboração':'Collaboration requests'],community]:group==='industry'?[producers,[industryPath(language),pt?'Explorar sectores e produtores':'Explore sectors and producers'],community]:[[followingHref||'/findme?lang='+language+'&following=1',pt?'Negócios que sigo':'Businesses I follow'],producers,['/findme?lang='+language+'&category=banking',pt?'Bancos que sigo':'Banks I follow'],community];
 return <section id="meacha-account" aria-label={pt?'O seu espaço MeAcha':'Your FindMe space'} className="mt-6 rounded-xl border border-[#ded8c5] bg-white p-4 sm:p-5">
          <details className="group/account">
          <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 [&::-webkit-details-marker]:hidden">
            {identityPhoto?<img src={identityPhoto} alt="" className={identityIsBusiness?"size-12 shrink-0 rounded-full bg-white object-contain":"size-12 shrink-0 rounded-full object-cover"}/>:<span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#252a32] text-lg font-semibold text-[#D2AC37]">{identityName?identityName.slice(0,1).toUpperCase():<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-6"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg>}</span>}
            <div className="min-w-0 flex-1"><h2 className="break-words text-lg font-semibold">{identityName?(pt?'Olá, ':'Hello, ')+identityName:(pt?'A sua conta AngolaLab':'Your AngolaLab account')}</h2><p className="text-sm text-[#555]">{identityIsBusiness?(pt?'Perfil empresarial activo':'Active business profile'):(pt?'Perfil pessoal activo':'Active personal profile')}</p></div>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5 shrink-0 text-[#76570f] transition-transform group-open/account:rotate-180"><path d="m6 9 6 6 6-6"/></svg>
          </summary>
          <div className="mt-3 grid max-w-sm gap-1 rounded-lg border border-[#ded8c5] bg-[#fffdf8] p-2">
            <Link href={profilePath} className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-[#f2eee3]">{pt?'Ver o meu perfil':'View my profile'}</Link>
            <Link href={accountPath} className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-[#f2eee3]">{pt?'Gerir a minha conta':'Manage my account'}</Link>
            {profile&&(profile.businesses===null||profile.businesses.length>0)&&<details className="rounded-md px-3 py-2">
              <summary className="cursor-pointer text-sm font-semibold text-emerald-800">{pt?'Alternar perfil':'Switch profile'}</summary>
              <MeAchaProfileSelector language={language} identity={identity} {...profile} compact/>
            </details>}
            <ClerkProvider localization={pt ? ptPT : enGB}><SignOutButton redirectUrl={'/findme?lang='+language}><button type="button" className="flex items-center gap-2 rounded-md border-t border-[#ded8c5] px-3 py-2 text-left text-sm font-semibold text-[#9b3030] hover:bg-[#fff0ed]"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-5"><path d="M10 17l5-5-5-5M15 12H3M14 3h6a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-6"/></svg>{pt?'Terminar sessão':'Sign out'}</button></SignOutButton></ClerkProvider>
          </div>
          </details>
          <nav className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label={pt?'O meu espaço':'My space'}>
            {links.map(([href,label])=><Link key={href+'-'+label} className="rounded-lg border border-[#ded8c5] p-3 text-sm font-semibold hover:border-[#b18d32] focus-visible:ring-2 focus-visible:ring-[#b18d32]" href={href}>{label}</Link>)}
          </nav>
        </section>;
}
