'use client';
import {useActionState,useState} from 'react';
import {sendAccommodationRecruitmentMessage} from '@/app/accommodation/recruitment-actions';
export default function AccommodationRecruitmentMessageForm({propertyId,candidate,language}:{propertyId:string;candidate:string;language:'pt'|'en'}){
 const pt=language==='pt';const [body,setBody]=useState('');
 const [result,action,pending]=useActionState(async(previous:string|null,form:FormData)=>{const status=await sendAccommodationRecruitmentMessage(previous,form);if(status==='saved')setBody('');return status;},null);
 return <form action={action} className="mt-3 space-y-2"><input type="hidden" name="property" value={propertyId}/><input type="hidden" name="candidate" value={candidate}/><label className="block text-sm font-medium">{pt?'Mensagem':'Message'}<textarea required maxLength={2000} name="body" rows={3} value={body} onChange={e=>setBody(e.target.value)} disabled={pending} className="mt-2 w-full rounded border p-2"/></label><button disabled={pending} className="rounded bg-[#20252d] px-4 py-2 font-semibold text-white">{pending?(pt?'A enviar…':'Sending…'):(pt?'Enviar mensagem':'Send message')}</button>{result&&<p role="status" className="text-sm">{result==='saved'?(pt?'Mensagem enviada.':'Message sent.'):(pt?'Não foi possível enviar. Verifique a sua conta e a disponibilidade da conversa.':'Unable to send. Check your account and whether the conversation is available.')}</p>}</form>;
}
