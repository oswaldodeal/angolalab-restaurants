'use client';
import {useActionState} from 'react';
import {submitTravelOrder} from '@/app/travel-agency/order-actions';
import Link from 'next/link';
export default function TravelOrderForm({offerId,language}:{offerId:string;language:'pt'|'en'}){
 const pt=language==='pt';const [result,action,pending]=useActionState(submitTravelOrder,'');
 const account=pt?'/pt/conta':'/en/account';
 if(result==='submitted')return <div className="mt-4 text-sm" role="status"><p>{pt?'Pedido enviado. Aguarda confirmação da agência.':'Request sent. Awaiting agency confirmation.'}</p><Link href={account} className="font-semibold text-emerald-800 underline">{pt?'Os meus pedidos':'My orders'}</Link></div>;
 return <details className="mt-4 border-t pt-3"><summary className="cursor-pointer font-semibold text-emerald-800">{pt?'Fazer pedido':'Place order'}</summary><form action={action} className="mt-3 space-y-3 text-sm"><input type="hidden" name="offerId" value={offerId}/><label className="block">{pt?'Número de passageiros':'Number of passengers'}<input className="ml-2 w-20 rounded border p-2" type="number" name="passengers" min={1} max={10} defaultValue={1} required/></label><label className="block"><input type="checkbox" name="confirm" required/> {pt?'Compreendo que este pedido não é uma reserva confirmada. O pagamento é directamente à agência.':'I understand this is not a confirmed booking. Payment is directly to the agency.'}</label><button disabled={pending} className="rounded bg-[#252a32] px-3 py-2 font-semibold text-white disabled:opacity-50">{pt?'Enviar pedido':'Send request'}</button>{result&&<p role="status">{result==='signed-out'||result==='verification-required'?<Link href={account} className="underline">{pt?'Entra e verifica a tua conta AngolaLab.':'Sign in and verify your AngolaLab account.'}</Link>:pt?'Não foi possível enviar. Verifica a disponibilidade e os pedidos existentes.':'Unable to send. Check availability and existing requests.'}</p>}</form></details>;
}
