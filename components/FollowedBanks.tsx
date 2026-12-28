import 'server-only';
import Link from 'next/link';
import {followedBanks} from '@/lib/bank-follows';
import BankFollowButton from './BankFollowButton';
import {CITIES,COUNTRIES} from '@/lib/store';
export default async function FollowedBanks({userId,language,open=false}:{userId:string;language:'pt'|'en';open?:boolean}){
 const pt=language==='pt',base=pt?'/pt/bancos':'/en/banks';
 try{
  const rows=await followedBanks(userId);
  return <details open={open} className="mt-5 rounded-xl border border-[#ded8c5] bg-white p-4 text-[#222]"><summary className="cursor-pointer font-semibold text-[#92751d]">{pt?'Bancos que sigo':'Banks I follow'} ({rows.length})</summary><p className="mt-2 text-sm">{pt?'A sua lista é privada. Pode deixar de seguir a qualquer momento.':'Your list is private. You can unfollow at any time.'}</p>
  {!rows.length&&<p className="mt-3 text-sm">{pt?'Ainda não segue bancos.':'You do not follow any banks yet.'}</p>}{rows.map(row=><div key={row.id} className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t pt-3"><div>{row.active==='1'?<><Link href={base+'/'+row.id} className="font-semibold text-emerald-800 underline">{row.legal_name}</Link><p className="text-sm">{CITIES.find(c=>c.id===row.city)?.[language]}, {COUNTRIES.find(c=>c.id===row.country)?.[language]}</p></>:<p className="text-sm">{pt?'Banco indisponível':'Bank unavailable'}</p>}</div>{row.id&&<BankFollowButton id={row.id} language={language} following removalOnly/>}</div>)}
  <Link href={base} className="mt-4 inline-block text-sm font-semibold text-emerald-800 underline">{pt?'Explorar bancos':'Explore banks'}</Link>{!open&&<Link href={'/findme?lang='+language+'&category=banking'} className="ml-4 inline-block text-sm font-semibold text-emerald-800 underline">{pt?'Ver ofertas no MeAcha':'See offers in FindMe'}</Link>}</details>;
 }catch{return <p className="mt-3 text-sm">{pt?'Lista temporariamente indisponível.':'Following list temporarily unavailable.'}</p>;}
}
