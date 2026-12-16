'use client';
import { useActionState, useState } from 'react';
import { submitAccommodationComment } from '@/app/accommodation/comment-actions';
export default function AccommodationCommentForm({id,language}:{id:string;language:'pt'|'en'}) {
  const pt=language==='pt';
  const [body,setBody]=useState('');
  const [consent,setConsent]=useState(false);
  const [result,action,pending]=useActionState(async(previous:string|null,form:FormData)=>{
    const status=await submitAccommodationComment(previous,form);
    if(status==='saved'){setBody('');setConsent(false);}
    return status;
  },null);
  const messages:Record<string,string>={
    saved:pt?'Comentário enviado. Aguarda análise da equipa AngolaLab.':'Comment submitted. Awaiting AngolaLab staff review.',
    invalid:pt?'Escreva entre 20 e 1000 caracteres e confirme o consentimento.':'Write 20–1000 characters and confirm consent.',
    'signed-out':pt?'Entre novamente na sua conta.':'Sign in again.',
    unauthorised:pt?'A sua conta precisa de autorização para comentar.':'Your account needs commenting permission.',
    'not-eligible':pt?'Não foi possível enviar: verifique a autorização, o limite de comentários e se é o proprietário.':'Unable to submit: check your permission, comment limits and whether you own the property.',
    unavailable:pt?'Comentários temporariamente indisponíveis. Tente novamente.':'Comments temporarily unavailable. Try again.'
  };
  return <form action={action} className="mt-5 space-y-3">
    <fieldset disabled={pending} className="space-y-3">
      <input type="hidden" name="accommodationId" value={id}/>
      <label className="block text-sm font-semibold">{pt?'O seu comentário':'Your comment'}<textarea name="body" required minLength={20} maxLength={1000} rows={4} value={body} onChange={e=>setBody(e.target.value)} className="mt-2 block w-full rounded-lg border border-[#ded8c5] p-3 font-normal"/></label>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" checked={consent} onChange={e=>setConsent(e.target.checked)} required className="mt-1"/>{pt?'Confirmo que esta é a minha experiência e autorizo a publicação com o meu nome público, sem contactos ou dados privados.':'This is my own experience and I consent to publication under my public name, without contact or private details.'}</label>
      <p className="text-xs text-[#555]">{pt?'Um comentário por alojamento a cada 24 horas. Até cinco comentários de alojamento por dia.':'One comment per property every 24 hours. Up to five accommodation comments per day.'}</p>
      <button className="rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-900">{pending?(pt?'A enviar…':'Sending…'):(pt?'Enviar para análise':'Submit for review')}</button>
    </fieldset>
    {result&&<p role="status" className={result==='saved'?'text-sm font-semibold text-emerald-800':'text-sm font-semibold text-red-700'}>{messages[result]??messages.unavailable}</p>}
  </form>;
}
