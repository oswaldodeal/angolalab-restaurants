'use client';
import {useActionState,useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import {changeRelationship} from '@/app/community-relationship-actions';
export default function CommunityRelationshipForm({target,actors,language}:{target:string;actors:{route:string;name:string;following:boolean;back:boolean}[];language:'pt'|'en'}){
 const pt=language==='pt',router=useRouter();const [selected,setSelected]=useState(actors[0]?.route??'');const actor=actors.find(a=>a.route===selected);
 const [state,action,pending]=useActionState(changeRelationship,'');useEffect(()=>{if(state==='saved')router.refresh();},[state,router]);
 if(!actor)return null;
 return <form action={action} className="mt-4 space-y-2"><input type="hidden" name="target" value={target}/><input type="hidden" name="intent" value={actor.following?'unfollow':'follow'}/><label className="block text-sm">{pt?'Interagir como':'Interact as'}<select name="source" value={selected} onChange={e=>setSelected(e.target.value)} className="ml-2 rounded border p-2">{actors.map(a=><option key={a.route} value={a.route}>{a.name}</option>)}</select></label><button disabled={pending} className="rounded border border-[#b18d32] px-3 py-2 font-semibold text-[#76570f]">{actor.following?(pt?'Deixar de seguir':'Unfollow'):actor.back?(pt?'Seguir de volta':'Follow back'):(pt?'Seguir na Comunidade':'Follow in Community')}</button>{actor.following&&actor.back&&<p className="text-sm text-emerald-800">{pt?'Seguem-se mutuamente':'Mutual following'}</p>}{state==='error'&&<p role="status">{pt?'Não foi possível actualizar.':'Unable to update.'}</p>}</form>;
}
