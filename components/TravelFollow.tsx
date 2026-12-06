import 'server-only';
import Link from 'next/link';
import {auth} from '@clerk/nextjs/server';
import {accountsConfigured} from '@/lib/account-auth';
import {travelFollowState} from '@/lib/community-follows';
import TravelFollowButton from './TravelFollowButton';
export default async function TravelFollow({id,language}:{id:string;language:'pt'|'en'}){
 const pt=language==='pt';
 try{if(!accountsConfigured())return null;const {userId}=await auth();if(!userId)return <Link className="text-sm font-semibold text-[#76570f] underline" href={pt?'/pt/entrar':'/en/signin'}>{pt?'Inicie sessão para seguir':'Sign in to follow'}</Link>;
 const state=await travelFollowState(userId,id);if(!state||state.own==='1')return null;
 return <TravelFollowButton id={id} language={language} following={state.following==='1'}/>;
 }catch{return null;}
}
