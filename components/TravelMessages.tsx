import 'server-only';
import {travelMessages} from '@/lib/travel-messages';
import TravelMessageForm from './TravelMessageForm';
export default async function TravelMessages({id,userId,role,language,active}:{id:string;userId:string;role:'customer'|'agency';language:'pt'|'en';active:boolean}){
 const pt=language==='pt';
 try{const messages=await travelMessages(userId,id,role);
 return <details className="mt-3 rounded border border-[#ded8c5] p-3"><summary className="cursor-pointer font-semibold text-[#76570f]">{pt?'Mensagens privadas':'Private messages'} ({messages.length}{messages.length===100?'+':''})</summary><p className="mt-2 text-xs text-[#555]">{pt?'Conversa privada associada a este pedido. Não é uma confirmação de pagamento ou emissão de bilhete.':'Private conversation for this request. Not confirmation of payment or ticket issuance.'}</p><div className="mt-2 max-h-72 space-y-2 overflow-y-auto">{messages.map(m=><div key={m.id} className={'rounded p-2 '+(m.sender_role===role?'bg-[#f4f0e4]':'border')}><p className="text-xs font-semibold">{m.sender_role==='customer'?(pt?'Cliente':'Customer'):(pt?'Agência':'Agency')} · {m.created_at} UTC</p><p className="whitespace-pre-wrap break-words">{m.body}</p></div>)}</div>{active&&<TravelMessageForm id={id} language={language}/>}</details>;
 }catch{return <p className="mt-2 text-sm">{pt?'Mensagens temporariamente indisponíveis.':'Messages temporarily unavailable.'}</p>;}
}
