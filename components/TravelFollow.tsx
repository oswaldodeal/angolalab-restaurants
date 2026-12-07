import 'server-only';
import Link from 'next/link';
import {auth} from '@clerk/nextjs/server';
import {accountsConfigured} from '@/lib/account-auth';
import {travelFollowState} from '@/lib/community-follows';
import TravelFollowButton from './TravelFollowButton';
export default async function TravelFollow({id,language}:{id:string;language:'pt'|'en'}){
 const pt=language==='pt';
 try{if(!accountsConfigured())return null;const {userId}=await auth();if(!userId)return <Link className="text-sm font-semibold text-[#76570f] underline" href={pt?'/pt/entrar':'/en/signin'}>{pt?'Inicie sessão para seguir':'Sign in to follow'}</Link>;
 const state=await travelFollowState(userId,id);if(!state)return <p className="text-sm">{pt?'Agência indisponível.':'Agency unavailable.'}</p>;if(String(state.own)==='1')return <p className="text-sm text-[#555]">{pt?'Este é o seu perfil empresarial.':'This is your business profile.'}</p>;
 return <TravelFollowButton id={id} language={language} following={state.following==='1'}/>;
 }catch{return <p className="text-sm">{pt?'Não foi possível carregar a opção de seguir.':'Unable to load follow option.'}</p>;}
}
