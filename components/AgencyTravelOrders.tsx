import 'server-only';
import TravelMessages from './TravelMessages';
import {agencyTravelOrders} from '@/lib/travel-orders';
import {destinationCatalogue} from '@/lib/destination-images';
import TravelOrderDecision from './TravelOrderDecision';
export default async function AgencyTravelOrders({userId,language}:{userId:string;language:'pt'|'en'}){
 const pt=language==='pt';
 try{const orders=await agencyTravelOrders(userId),destinations=await destinationCatalogue();const name=(id:string|null)=>destinations.find(d=>d.id===id)?.[language]??id;
 return <section className="mt-5 rounded-xl border border-[#ded8c5] bg-white p-4 text-[#222]"><h3 className="font-semibold text-[#92751d]">{pt?'Pedidos recebidos':'Received travel requests'}</h3>{!orders.length&&<p className="mt-2 text-sm">{pt?'Sem pedidos recebidos.':'No requests received.'}</p>}{orders.map(o=><article key={o.id} className="mt-3 rounded border p-3 text-sm"><h4 className="font-semibold">{name(o.origin_id)} → {name(o.destination_id)}</h4><p>{o.departure_date} · {o.passengers} {pt?'passageiros':'passengers'}</p><p>{pt?'Preço por pessoa':'Fare per person'}: {new Intl.NumberFormat(pt?'pt-PT':'en-GB',{style:'currency',currency:o.currency??'AOA'}).format(Number(o.fare_minor)/100)}</p><p className="break-all">{pt?'Referência':'Reference'}: {o.id}</p><p className="font-semibold">{o.status==='cancelled'?(pt?'Cancelado pelo cliente':'Cancelled by customer'):o.status==='pending'?(pt?'A aguardar confirmação':'Awaiting confirmation'):o.status==='accepted'?(pt?'Aceite':'Accepted'):(pt?'Recusado':'Declined')}</p>{o.status==='cancelled'&&<p className="mt-2 break-words">{pt?'Cancelamento':'Cancellation'}: {o.cancelled_at} UTC {o.cancellation_note}</p>}{o.decision_note&&<p className="break-words">{o.decision_note}</p>}{o.status==='pending'&&o.id&&<TravelOrderDecision id={o.id} language={language}/>}{o.id&&<TravelMessages id={o.id} userId={userId} role="agency" language={language} active={o.status==='pending'||o.status==='accepted'}/>}</article>)}</section>;
 }catch{return <p>{pt?'Pedidos temporariamente indisponíveis.':'Requests temporarily unavailable.'}</p>;}
}
