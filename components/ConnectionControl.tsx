'use client';
import {useActionState,useEffect} from 'react';
import {useRouter} from 'next/navigation';
import {changeConnection} from '@/app/community-connection-actions';
export default function ConnectionControl({source,target,status,language}:{source:string;target:string;status:string;language:'pt'|'en'}){
 const pt=language==='pt',router=useRouter();const [state,action,pending]=useActionState(changeConnection,'');
 useEffect(()=>{if(state==='saved')router.refresh();},[state,router]);
 const options=status==='none'?[['request',pt?'Conectar':'Connect']]:status==='incoming'?[['accept',pt?'Aceitar':'Accept'],['decline',pt?'Recusar':'Decline']]:status==='outgoing'?[['cancel',pt?'Cancelar pedido':'Cancel request']]:status==='accepted'?[['remove',pt?'Remover conexão':'Remove connection']]:[];
 return <form action={action} className="mt-2 space-y-2"><input type="hidden" name="source" value={source}/><input type="hidden" name="target" value={target}/>{status!=='none'&&<p className="text-sm">{status==='incoming'?(pt?'Pedido recebido':'Request received'):status==='outgoing'?(pt?'A aguardar aceitação':'Awaiting acceptance'):status==='accepted'?(pt?'Conexão aceite':'Connected'):(pt?'Pedido encerrado':'Request closed')}</p>}<div className="flex flex-wrap gap-2">{options.map(([intent,label])=><button key={intent} name="intent" value={intent} disabled={pending} className="rounded border border-[#b18d32] px-3 py-2 text-sm font-semibold text-[#76570f]">{label}</button>)}</div>{state==='error'&&<p role="status">{pt?'Não foi possível actualizar.':'Unable to update.'}</p>}</form>;
}
