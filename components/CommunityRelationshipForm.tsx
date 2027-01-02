'use client';
import {useActionState,useEffect} from 'react';
import {useRouter} from 'next/navigation';
import {changeRelationship} from '@/app/community-relationship-actions';
export default function CommunityRelationshipForm({target,actor,language}:{target:string;actor:{route:string;name:string;following:boolean;back:boolean};language:'pt'|'en'}){
 const pt=language==='pt',router=useRouter();
 const [state,action,pending]=useActionState(changeRelationship,'');useEffect(()=>{if(state==='saved')router.refresh();},[state,router]);
 if(!actor)return null;
 return <form action={action} className="mt-4 space-y-2"><input type="hidden" name="target" value={target}/><input type="hidden" name="intent" value={actor.following?'unfollow':'follow'}/><input type="hidden" name="source" value={actor.route}/><p className="text-sm text-[#555]">{pt?'Perfil activo':'Active profile'}: <strong>{actor.name}</strong></p><button disabled={pending} className="rounded border border-[#b18d32] px-3 py-2 font-semibold text-[#76570f]">{actor.following?(pt?'Deixar de seguir':'Unfollow'):actor.back?(pt?'Seguir de volta':'Follow back'):(pt?'Seguir na Comunidade':'Follow in Community')}</button>{actor.following&&actor.back&&<p className="text-sm text-emerald-800">{pt?'Seguem-se mutuamente':'Mutual following'}</p>}{state==='error'&&<p role="status">{pt?'Não foi possível actualizar.':'Unable to update.'}</p>}</form>;
}
