'use client';
import { useActionState } from 'react';
import { requestTravelVerification } from '@/app/travel-agency/actions';
export default function TravelVerificationRequest({language}:{language:'pt'|'en'}){
 const pt=language==='pt';const [result,action,pending]=useActionState(requestTravelVerification,null);
 return <form action={action} className="mt-3"><button disabled={pending||result==='saved'} className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white disabled:opacity-60">{pt?'Solicitar verificação':'Request verification'}</button>{result&&<p role="status" className="mt-2 text-sm">{result==='saved'?(pt?'Pedido enviado para análise da equipa AngolaLab.':'Request submitted for AngolaLab staff review.'):(pt?'Não foi possível enviar. Actualize a página e verifique a sua conta.':'Unable to submit. Refresh the page and check your account.')}</p>}</form>;
}
