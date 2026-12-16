'use client';
import {useActionState,useEffect} from 'react';
import {useRouter} from 'next/navigation';
import {cancelTravelOrder} from '@/app/travel-agency/order-actions';
export default function TravelOrderCancellation({id,language}:{id:string;language:'pt'|'en'}){
 const pt=language==='pt',router=useRouter();
 const [state,action,pending]=useActionState(cancelTravelOrder,'');
 useEffect(()=>{if(state==='saved')router.refresh();},[state,router]);
 return <details className="mt-3 rounded border border-[#ded8c5] p-3"><summary className="cursor-pointer font-semibold text-red-800">{pt?'Cancelar pedido':'Cancel request'}</summary><form action={action} className="mt-2 space-y-2"><input type="hidden" name="id" value={id}/><p>{pt?'Cancela apenas o pedido no AngolaLab. Para bilhetes emitidos ou reembolsos, contacte directamente a agência.':'Cancels only the AngolaLab request. For issued tickets or refunds, contact the agency directly.'}</p><label className="block">{pt?'Motivo (opcional)':'Reason (optional)'}<textarea name="note" maxLength={300} rows={2} className="block w-full rounded border p-2"/></label><label className="flex items-start gap-2"><input type="checkbox" name="confirm" required className="mt-1"/>{pt?'Confirmo que pretendo cancelar este pedido.':'I confirm that I want to cancel this request.'}</label><button disabled={pending||state==='saved'} className="rounded bg-red-800 px-3 py-2 font-semibold text-white disabled:opacity-50">{pt?'Confirmar cancelamento':'Confirm cancellation'}</button>{state&&<p role="status">{state==='saved'?(pt?'Pedido cancelado.':'Request cancelled.'):(pt?'Não foi possível cancelar. Actualize a página e tente novamente.':'Unable to cancel. Refresh and try again.')}</p>}</form></details>;
}
