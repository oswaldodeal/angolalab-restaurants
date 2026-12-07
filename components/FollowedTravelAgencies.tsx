import 'server-only';
import Link from 'next/link';
import {followedTravelAgencies} from '@/lib/community-follows';
import TravelFollowButton from './TravelFollowButton';
export default async function FollowedTravelAgencies({userId,language}:{userId:string;language:'pt'|'en'}){
 const pt=language==='pt';
 try{const rows=await followedTravelAgencies(userId);return <details className="mt-5 rounded-xl border border-[#ded8c5] bg-white p-4 text-[#222]"><summary className="cursor-pointer font-semibold text-[#92751d]">{pt?'Agências que sigo':'Agencies I follow'} ({rows.length})</summary><p className="mt-2 text-sm">{pt?'A sua lista é privada. Consulte as ofertas actuais nos perfis.':'Your list is private. Browse current offers on agency profiles.'}</p>{!rows.length&&<p className="mt-2 text-sm">{pt?'Ainda não segue agências.':'You do not follow any agencies yet.'}</p>}{rows.map(a=><div key={a.id} className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3"><div><Link className="font-semibold text-emerald-800 underline" href={(pt?'/pt/viagens/':'/en/travelling/')+a.id}>{a.agency_name}</Link><p className="text-sm">{a.city}, {a.country}</p></div>{a.id&&<TravelFollowButton id={a.id} language={language} following/>}</div>)}</details>;}catch{return <p>{pt?'Lista temporariamente indisponível.':'Following list temporarily unavailable.'}</p>;}
}
