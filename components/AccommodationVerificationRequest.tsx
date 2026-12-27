'use client';
import { useActionState } from 'react';
import { requestAccommodationVerification } from '@/app/accommodation/verification-actions';
export default function AccommodationVerificationRequest({id,address,phone,language}:{id:string;address:string;phone:string;language:'pt'|'en'}){
  const pt=language==='pt';
  const [result,action,pending]=useActionState(requestAccommodationVerification,null);
  return <form action={action} className="mt-4 space-y-3">
    <input type="hidden" name="id" value={id}/>
    <div className="rounded-lg border border-[#ded8c5] bg-white p-3 text-sm"><p className="font-semibold">{pt?'Dados a publicar após aprovação':'Details to be published after approval'}</p><p className="mt-2 break-words">{address}</p><p className="mt-1 break-words">{phone}</p></div>
    <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" required disabled={pending||result==='saved'} className="mt-1"/>{pt?'Confirmo que esta morada e este telefone pertencem ao alojamento e autorizo a sua divulgação pública após aprovação da equipa AngolaLab.':'I confirm this is the property’s business address and telephone and authorise their public display after AngolaLab staff approval.'}</label>
    <button disabled={pending||result==='saved'} className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{pending?(pt?'A enviar…':'Sending…'):(pt?'Solicitar verificação':'Request verification')}</button>
    {result&&<p role="status" className="text-sm">{result==='saved'?(pt?'Pedido enviado para análise.':'Request submitted for review.'):(pt?'Não foi possível enviar. Verifique a autorização e actualize a página.':'Unable to submit. Check your consent and refresh the page.')}</p>}
  </form>;
}
