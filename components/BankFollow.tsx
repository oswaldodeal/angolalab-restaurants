import 'server-only';
import Link from 'next/link';
import {auth} from '@clerk/nextjs/server';
import {accountsConfigured} from '@/lib/account-auth';
import {bankFollowState} from '@/lib/bank-follows';
import BankFollowButton from './BankFollowButton';
export default async function BankFollow({id,language}:{id:string;language:'pt'|'en'}){
 const pt=language==='pt';
 try{
  if(!accountsConfigured())return null;
  const {userId}=await auth();
  if(!userId)return <div><Link href={(pt?'/pt/entrar':'/en/signin')+'?bankReturn='+encodeURIComponent(id)} className="inline-block rounded-lg border border-[#b18d32] px-4 py-2 text-sm font-semibold text-[#76570f]">{pt?'Inicie sessão para seguir':'Sign in to follow'}</Link><p className="mt-2 text-sm text-[#555]">{pt?'Receba apenas as ofertas publicadas dos bancos que escolher seguir no MeAcha.':'See published offers from the banks you choose to follow in FindMe.'}</p></div>;
  const state=await bankFollowState(userId,id);if(!state||state.own==='1')return null;
  return <div><BankFollowButton id={id} language={language} following={state.following==='1'}/><p className="mt-2 text-sm text-[#555]">{pt?'A sua lista é privada. Consulte as ofertas dos bancos que segue no MeAcha.':'Your list is private. See offers from the banks you follow in FindMe.'}</p><Link className="mt-2 inline-block text-sm font-semibold text-emerald-800 underline" href={'/findme?lang='+language+'&category=banking'}>{pt?'Bancos que sigo':'Banks I follow'}</Link></div>;
 }catch{return <p className="text-sm">{pt?'Seguimento temporariamente indisponível.':'Following temporarily unavailable.'}</p>;}
}
