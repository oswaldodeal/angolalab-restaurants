'use client';
import type { AccommodationCommentIdentity } from '@/lib/accommodation-comments';
import { useActionState, useState } from 'react';
import { submitAccommodationComment, editAccommodationComment } from '@/app/accommodation/comment-actions';
export default function AccommodationCommentForm({id,language,identities,edit}:{id:string;language:'pt'|'en';identities:AccommodationCommentIdentity[];edit?:{id:string;body:string;status:string;version:string;identity:string}}) {
  const pt=language==='pt';
  const [identity,setIdentity]=useState(identities.some(i=>i.key===edit?.identity)?edit!.identity:'personal');
  const [body,setBody]=useState(edit?.body??'');
  const [consent,setConsent]=useState(false);
  const [result,action,pending]=useActionState(async(previous:string|null,form:FormData)=>{
    const status=await (edit?editAccommodationComment(previous,form):submitAccommodationComment(previous,form));
    if(status==='saved'){if(!edit)setBody('');setConsent(false);}
    return status;
  },null);
  const messages:Record<string,string>={
    saved:edit?(pt?'Alteração enviada. Aguarda nova análise da equipa AngolaLab.':'Changes submitted. Awaiting AngolaLab staff review again.'):(pt?'Comentário enviado. Aguarda análise da equipa AngolaLab.':'Comment submitted. Awaiting AngolaLab staff review.'),
    'property-limit':pt?'Já enviou um comentário para este alojamento nas últimas 24 horas. Pode editar o comentário existente.':'You already submitted a comment for this property within 24 hours. You can edit your existing comment.',
    'daily-limit':pt?'Atingiu o limite de cinco novos comentários de alojamento nas últimas 24 horas.':'You have reached the limit of five new accommodation comments in the past 24 hours.',
    'edit-stale':pt?'O comentário foi alterado, não tem autorização ou o texto e a identidade não mudaram. Actualize a página e tente novamente.':'This comment changed, you are not authorised, or the text and identity are unchanged. Refresh and try again.',
    'identity-unavailable':pt?'Esta identidade já não está autorizada. Seleccione outra.':'This identity is no longer authorised. Select another.',
    invalid:pt?'Escreva entre 20 e 1000 caracteres e confirme o consentimento.':'Write 20–1000 characters and confirm consent.',
    'signed-out':pt?'Entre novamente na sua conta.':'Sign in again.',
    unauthorised:pt?'A sua conta precisa de autorização para comentar.':'Your account needs commenting permission.',
    'not-eligible':pt?'Não foi possível enviar: verifique a autorização, o limite de comentários e se é o proprietário.':'Unable to submit: check your permission, comment limits and whether you own the property.',
    unavailable:pt?'Comentários temporariamente indisponíveis. Tente novamente.':'Comments temporarily unavailable. Try again.'
  };
  return <form action={action} className="mt-5 space-y-3">
    <fieldset disabled={pending} className="space-y-3">
      <input type="hidden" name="accommodationId" value={id}/>
      {edit&&<><input type="hidden" name="commentId" value={edit.id}/><input type="hidden" name="expected" value={edit.status}/><input type="hidden" name="version" value={edit.version}/></>}
      <label className="block text-sm font-semibold">{pt?'Comentar como':'Comment as'}<select name="identity" value={identity} onChange={e=>{setIdentity(e.target.value);setConsent(false);}} className="mt-2 block w-full rounded-lg border border-[#ded8c5] bg-white p-3 font-normal">{identities.map(i=><option key={i.key} value={i.key}>{i.name} · {i.key==='personal'?(pt?'Conta pessoal':'Personal account'):(pt?'Empresa verificada':'Verified business')}</option>)}</select></label>
      <label className="block text-sm font-semibold">{edit?(pt?'Editar comentário':'Edit comment'):(pt?'O seu comentário':'Your comment')}<textarea name="body" required minLength={20} maxLength={1000} rows={4} value={body} onChange={e=>setBody(e.target.value)} className="mt-2 block w-full rounded-lg border border-[#ded8c5] p-3 font-normal"/></label>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" checked={consent} onChange={e=>setConsent(e.target.checked)} required className="mt-1"/>{pt?'Confirmo que esta é a minha experiência e autorizo a publicação com a identidade seleccionada, sem contactos ou dados privados.':'This is my own experience and I consent to publication under the selected identity, without contact or private details.'}</label>
      <p className="text-xs text-[#555]">{edit?(pt?'A alteração ficará privada até nova aprovação. O comentário mantém a data original.':'Your edited comment stays private until approved again. Its original date is retained.'):(pt?'Um novo comentário por alojamento a cada 24 horas. Até cinco novos comentários de alojamento por dia.':'One new comment per property every 24 hours. Up to five new accommodation comments per day.')}</p>
      <button className="rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-900">{pending?(pt?'A enviar…':'Sending…'):edit?(pt?'Guardar e enviar para análise':'Save and submit for review'):(pt?'Enviar para análise':'Submit for review')}</button>
    </fieldset>
    {result&&<p role="status" className={result==='saved'?'text-sm font-semibold text-emerald-800':'text-sm font-semibold text-red-700'}>{messages[result]??messages.unavailable}</p>}
  </form>;
}
