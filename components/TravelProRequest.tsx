'use client';
import {useActionState} from 'react';
import {useRouter} from 'next/navigation';
import {requestTravelPro} from '@/app/travel-agency/actions';
export default function TravelProRequest({language}:{language:'pt'|'en'}){
 const pt=language==='pt',router=useRouter();const [result,action,pending]=useActionState(async(previous:string|null,form:FormData)=>{const outcome=await requestTravelPro(previous,form);if(outcome==='saved')router.refresh();return outcome;},null);
 return <form action={action} className="mt-3 space-y-2"><button disabled={pending||result==='saved'} className="rounded bg-[#92751d] px-4 py-2 font-semibold text-white">{pt?'Solicitar Pro Verificado':'Request Pro Verified'}</button>{result&&<p role="status">{result==='saved'?(pt?'Pedido enviado para análise.':'Request sent for review.'):(pt?'Não foi possível enviar o pedido.':'Unable to send request.')}</p>}</form>;
}
