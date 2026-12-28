import 'server-only';
import Link from 'next/link';
import BankServiceCards from './BankServiceCards';
import {followedBankOffers} from '@/lib/bank-follows';
import FollowedBanks from './FollowedBanks';
export default async function FollowedBankFeed({language,userId,city,manage=false}:{language:'pt'|'en';userId?:string;city?:{id:string;country:string};manage?:boolean}){
 const pt=language==='pt';
 if(!userId)return <section id="findme-results" className="mt-8 scroll-mt-28 rounded-xl border border-[#ded8c5] bg-white p-5"><h2 className="text-2xl font-semibold">{pt?'Serviços bancários':'Banking services'}</h2><p className="mt-3 text-sm">{pt?'Siga voluntariamente os bancos que lhe interessam para consultar as suas ofertas aprovadas no MeAcha.':'Choose which banks to follow to see their approved offers in FindMe.'}</p><div className="mt-4 flex flex-wrap gap-4"><Link className="font-semibold text-emerald-800 underline" href={pt?'/pt/bancos':'/en/banks'}>{pt?'Explorar bancos':'Explore banks'}</Link><Link className="font-semibold text-emerald-800 underline" href={(pt?'/pt/entrar':'/en/signin')+'?findmeReturn='+encodeURIComponent('category=banking')}>{pt?'Iniciar sessão':'Sign in'}</Link></div></section>;
 let rows:Record<string,string|null>[]=[];let unavailable=false;try{rows=await followedBankOffers(userId,city);}catch{unavailable=true;}
 return <section id={manage?"findme-results":undefined} className={manage?'mt-8 scroll-mt-28 rounded-xl border border-[#ded8c5] bg-white p-5 sm:p-7':'rounded-xl border border-[#ded8c5] bg-white p-5'}>{manage?<FollowedBanks userId={userId} language={language} open/>:null}<BankServiceCards language={language} rows={rows} unavailable={unavailable} feed/><Link href={manage?(pt?'/pt/bancos':'/en/banks'):'/findme?lang='+language+'&category=banking'} className="mt-4 inline-block text-sm font-semibold text-emerald-800 underline">{manage?(pt?'Explorar bancos':'Explore banks'):(pt?'Gerir bancos que sigo':'Manage followed banks')}</Link></section>;
}
