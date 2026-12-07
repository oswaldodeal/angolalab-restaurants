'use client';
import {useActionState,useEffect} from 'react';
import {useRouter} from 'next/navigation';
import {setTravelCommunity} from '@/app/travel-agency/community-actions';
export default function TravelCommunityPublication({id,language,published}:{id:string;language:'pt'|'en';published:boolean}){
 const pt=language==='pt',router=useRouter();
 const [state,action,pending]=useActionState(setTravelCommunity,'');
 useEffect(()=>{if(state==='published'||state==='withdrawn')router.refresh();},[state,router]);
 const active=state==='published'||(state!=='withdrawn'&&published);
 return <details className="mt-3 rounded border border-[#ded8c5] p-3"><summary className="cursor-pointer font-semibold text-emerald-800">{pt?'Perfil empresarial na Comunidade':'Community business profile'}</summary><p className="mt-2 text-sm">{active?(pt?'Publicado na Comunidade.':'Published in Community.'):(pt?'Ainda não publicado na Comunidade.':'Not yet published in Community.')}</p><form action={action} className="mt-2 space-y-2"><input type="hidden" name="id" value={id}/><input type="hidden" name="intent" value={active?'withdraw':'publish'}/>{!active&&<label className="flex gap-2 text-sm"><input type="checkbox" name="confirm" required/>{pt?'Autorizo a publicação do nome, logótipo, descrição, localização e nível de verificação da agência no diretório público.':'I authorise publication of the agency name, logo, description, location and verification tier in the public directory.'}</label>}<button disabled={pending} className="rounded border border-[#b18d32] px-3 py-2 font-semibold text-[#76570f]">{active?(pt?'Retirar da Comunidade':'Withdraw from Community'):(pt?'Publicar na Comunidade':'Publish in Community')}</button>{state==='error'&&<p role="status">{pt?'Não foi possível actualizar.':'Unable to update.'}</p>}</form></details>;
}
