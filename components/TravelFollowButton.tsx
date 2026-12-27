'use client';
import {useActionState,useEffect} from 'react';
import {useRouter} from 'next/navigation';
import {setTravelFollow} from '@/app/travel-agency/follow-actions';
export default function TravelFollowButton({id,language,following}:{id:string;language:'pt'|'en';following:boolean}){
 const pt=language==='pt',router=useRouter();
 const [state,action,pending]=useActionState(setTravelFollow,'');
 useEffect(()=>{if(state==='followed'||state==='unfollowed')router.refresh();},[state,router]);
 const active=state==='followed'?true:state==='unfollowed'?false:following;
 return <form action={action}><input type="hidden" name="id" value={id}/><input type="hidden" name="intent" value={active?'unfollow':'follow'}/><button disabled={pending} className="rounded-lg border border-[#b18d32] px-3 py-2 text-sm font-semibold text-[#76570f] disabled:opacity-50">{active?(pt?'Deixar de seguir':'Unfollow'):(pt?'Seguir na Comunidade':'Follow in Community')}</button>{state==='unavailable'&&<p role="status" className="text-xs">{pt?'Não foi possível actualizar. Verifique a sua conta.':'Unable to update. Check your account.'}</p>}</form>;
}
