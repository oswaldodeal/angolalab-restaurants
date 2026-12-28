'use client';
import {useActionState,useEffect} from 'react';
import {useRouter} from 'next/navigation';
import {setBankFollow} from '@/app/bank-institution/follow-actions';
export default function BankFollowButton({id,language,following,removalOnly=false}:{id:string;language:'pt'|'en';following:boolean;removalOnly?:boolean}){
 const pt=language==='pt',router=useRouter();
 const [state,action,pending]=useActionState(setBankFollow,'');
 useEffect(()=>{if(state==='followed'||state==='unfollowed')router.refresh();},[state,router]);
 const active=state==='followed'?true:state==='unfollowed'?false:following;
 if(removalOnly&&!active)return null;
 return <form action={action}><input type="hidden" name="id" value={id}/><input type="hidden" name="intent" value={active?'unfollow':'follow'}/><button disabled={pending} className="rounded-lg border border-[#b18d32] px-4 py-2 text-sm font-semibold text-[#76570f] hover:bg-[#fbf7ed] disabled:opacity-50">{active?(pt?'Deixar de seguir':'Unfollow'):(pt?'Seguir banco':'Follow bank')}</button>{state==='unavailable'&&<p role="status" className="mt-1 text-xs">{pt?'Não foi possível actualizar. Verifique a sua conta.':'Unable to update. Check your account.'}</p>}</form>;
}
