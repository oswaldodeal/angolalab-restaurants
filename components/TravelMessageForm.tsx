'use client';
import {useActionState,useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import {sendTravelMessage} from '@/app/travel-agency/message-actions';
export default function TravelMessageForm({id,language}:{id:string;language:'pt'|'en'}){
 const pt=language==='pt',router=useRouter(),form=useRef<HTMLFormElement>(null);
 const [body,setBody]=useState('');
 const [state,action,pending]=useActionState(async(previous:string,data:FormData)=>{const result=await sendTravelMessage(previous,data);if(result==='sent'){setBody('');router.refresh();}return result;},'');
 return <form ref={form} action={action} className="mt-3 space-y-2"><input type="hidden" name="id" value={id}/><label className="block text-sm">{pt?'Escreva uma mensagem privada':'Write a private message'}<textarea name="body" required maxLength={500} value={body} onChange={e=>setBody(e.target.value)} className="mt-1 block w-full rounded border p-2" rows={3}/></label><p className="text-xs text-[#555]">{body.length}/500 · {pt?'Não envie dados bancários ou documentos pessoais.':'Do not send bank details or personal documents.'}</p><button disabled={pending||!body.trim()} className="rounded bg-[#76570f] px-3 py-2 font-semibold text-white disabled:opacity-50">{pt?'Enviar mensagem':'Send message'}</button>{state&&<p role="status">{state==='sent'?(pt?'Mensagem enviada.':'Message sent.'):(pt?'Não foi possível enviar. Verifique o pedido e tente novamente mais tarde.':'Unable to send. Check the request and try again later.')}</p>}</form>;
}
