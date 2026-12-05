import 'server-only';
import {customerTravelOrders} from '@/lib/travel-orders';
import {destinationCatalogue} from '@/lib/destination-images';
export default async function CustomerTravelOrders({userId,language}:{userId:string;language:'pt'|'en'}){
 const pt=language==='pt';
 try{const orders=await customerTravelOrders(userId);const destinations=await destinationCatalogue();const name=(id:string|null)=>destinations.find(d=>d.id===id)?.[language]??id;
 return <section className="mt-5 rounded-xl border border-[#ded8c5] bg-white p-4 text-[#222]"><h2 className="font-semibold text-[#92751d]">{pt?'Os meus pedidos de viagem':'My travel requests'}</h2>{!orders.length&&<p className="mt-2 text-sm">{pt?'Sem pedidos.':'No requests yet.'}</p>}{orders.map(o=><article key={o.id} className="mt-3 rounded border p-3 text-sm"><h3 className="font-semibold">{name(o.origin_id)} → {name(o.destination_id)}</h3><p>{o.agency_name} · {o.departure_date}</p><p>{pt?'Passageiros':'Passengers'}: {o.passengers}</p><p>{pt?'Preço anunciado por pessoa':'Advertised fare per person'}: {new Intl.NumberFormat(pt?'pt-PT':'en-GB',{style:'currency',currency:o.currency??'AOA'}).format(Number(o.fare_minor)/100)}</p><p>{pt?'Referência':'Reference'}: {o.id}</p><p className="font-semibold">{o.status==='pending'?(pt?'A aguardar confirmação':'Awaiting confirmation'):o.status}</p></article>)}</section>;
 }catch{return <p>{pt?'Pedidos de viagem temporariamente indisponíveis.':'Travel requests temporarily unavailable.'}</p>;}
}
