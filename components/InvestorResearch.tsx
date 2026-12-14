import Link from 'next/link';
import {auth} from '@clerk/nextjs/server';
import {accountsConfigured} from '@/lib/account-auth';
import {publications,streams} from '@/lib/aeis-research';
import {notFound} from 'next/navigation';
import AccountUnavailable from './AccountUnavailable';
export default async function InvestorResearch({language,reference}:{language:'en'|'pt';reference?:string}){
const pt=language==='pt', root='/'+language+'/aeis', account=pt?'/pt/conta':'/en/account';
if(!accountsConfigured())return <AccountUnavailable language={language}/>;
const {userId}=await auth();
if(!userId)return <section className="bg-white p-8 text-[#252525]"><div className="page-rail"><h1 className="text-2xl font-bold">{pt?'Conta de Investidor':'Investors Account'}</h1><p className="my-4">{pt?'Inicie sessão com a sua conta AngolaLab para aceder à área de investigação.':'Sign in with your AngolaLab account to access the research workspace.'}</p><Link className="font-semibold text-emerald-800 underline" href={pt?'/pt/entrar':'/en/signin'}>{pt?'Iniciar sessão':'Sign in'}</Link></div></section>;
const items=(await Promise.all(streams.map(s=>publications(s)))).flat();
const item=reference?items.find(x=>(x.reference??x.id)===reference):undefined;
if(reference&&!item)notFound();
return <section className="bg-[#f3f2ef] py-10 text-[#252525]"><div className="page-rail"><h1 className="text-3xl font-bold">{pt?'Conta de Investidor':'Investors Account'}</h1><p className="mt-3">{pt?'Compreender antes de decidir.':'Understand before you decide.'}</p><Link href={account} className="mt-4 block text-emerald-800 underline">{pt?'A minha conta':'My account'}</Link>{item?<article className="mt-6 rounded-xl border border-[#e4d8bc] bg-white p-6"><h2 className="text-xl font-bold">{pt?item.title_pt:item.title_en}</h2><p className="mt-2 text-sm">{item.reference??item.id}</p><p className="mt-4 whitespace-pre-wrap">{pt?item.summary_pt:item.summary_en}</p><p className="mt-5 font-semibold">{pt?'Investigação detalhada ainda não disponível.':'Detailed research is not available yet.'}</p><Link className="mt-4 block text-emerald-800 underline" href={root+'/'+item.stream}>{pt?'Pesquisa gratuita':'Free research'}</Link></article>:<div className="mt-6 space-y-3"><h2 className="text-xl font-bold">{pt?'Publicações de investigação':'Research publications'}</h2>{items.map(x=><Link key={x.id} className="block rounded-xl border border-[#e4d8bc] bg-white p-4" href={root+'/investors?reference='+encodeURIComponent(x.reference??x.id)}><strong>{pt?x.title_pt:x.title_en}</strong><p className="text-sm">{x.reference??x.id}</p></Link>)}<Link href={root} className="block text-emerald-800 underline">{pt?'Áreas de investigação':'Research streams'}</Link></div>}</div></section>;
}