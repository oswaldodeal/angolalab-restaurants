'use client';
import {useActionState,useEffect} from 'react';
import {useRouter} from 'next/navigation';
import {changeRelationship} from '@/app/community-relationship-actions';
export default function DirectoryFollowButton({source,target,following,back,language}:{source:string;target:string;following:boolean;back:boolean;language:'pt'|'en'}){
 const pt=language==='pt',router=useRouter();
 const [state,action,pending]=useActionState(changeRelationship,'');
 useEffect(()=>{if(state==='saved')router.refresh();},[state,router]);
 return <form action={action} className="mt-auto pt-4"><input type="hidden" name="source" value={source}/><input type="hidden" name="target" value={target}/><input type="hidden" name="intent" value={following?'unfollow':'follow'}/><button type="submit" disabled={pending} aria-pressed={following} className="w-full rounded-lg border border-[#b18d32] px-3 py-2 text-sm font-semibold text-[#76570f] hover:bg-[#fbf7ed] disabled:opacity-50">{pending?(pt?'A actualizar…':'Updating…'):following?(pt?'A seguir · Deixar de seguir':'Following · Unfollow'):back?(pt?'Seguir de volta':'Follow back'):(pt?'Seguir':'Follow')}</button>{state==='error'&&<p role="status" className="mt-1 text-sm">{pt?'Não foi possível actualizar.':'Unable to update.'}</p>}</form>;
}
