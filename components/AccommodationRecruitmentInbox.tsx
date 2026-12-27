import 'server-only';
import {accommodationRecruitmentInbox} from '@/lib/accommodation-recruitment';
import AccommodationRecruitmentMessageForm from './AccommodationRecruitmentMessageForm';
export default async function AccommodationRecruitmentInbox({language,propertyId,employer=false}:{language:'pt'|'en';propertyId?:string;employer?:boolean}){
 const pt=language==='pt';
 try{
 const data=await accommodationRecruitmentInbox(propertyId,employer);if(!data)return null;
 const {userId}=data;
 const target=employer?undefined:data.target;
 const messages=data.messages.filter(m=>employer ? m.owner_id===userId && m.property_id===propertyId : m.candidate_id===userId);
 const groups=new Map<string,typeof messages>();
 for(const m of messages){const key=JSON.stringify([m.property_id,m.candidate_id,m.owner_id]);const list=groups.get(key)??[];list.push(m);groups.set(key,list);}
 const form=(id:string,candidate:string)=><AccommodationRecruitmentMessageForm propertyId={id} candidate={candidate} language={language}/>;
 return <section id={employer?`accommodation-recruitment-${propertyId}`:"accommodation-recruitment"} className="mt-5 rounded-xl border border-[#ded8c5] bg-white p-4 text-[#222]"><h2 className="font-semibold text-[#92751d]">{pt?'Contactos de recrutamento · Alojamentos':'Recruitment enquiries · Accommodation'}</h2><p className="mt-2 text-sm">{pt?'Conversa privada. Não constitui confirmação de emprego. Não envie documentos pessoais.':'Private conversation. Not confirmation of employment. Do not send personal documents.'}</p>
 {target?.id&&!messages.some(m=>m.property_id===target.id&&m.candidate_id===userId)&&<div className="mt-3 rounded border p-3"><h3 className="font-semibold">{target.name}</h3>{form(target.id,userId)}</div>}
 {Array.from(groups.entries()).map(([key,list])=>{const m=list[0];const employer=m.owner_id===userId;return <details key={key} open={m.property_id===propertyId} className="mt-3 rounded border p-3"><summary className="cursor-pointer font-semibold text-[#76570f]">{m.name} · {employer?(pt?'Candidato':'Candidate'):(pt?'Os meus contactos de emprego':'My job enquiries')} · {pt?'Mensagens privadas':'Private messages'} ({list.length})</summary><div className="mt-2 max-h-72 space-y-2 overflow-y-auto">{list.map(x=><div key={x.id} className="rounded border p-2"><p className="text-xs font-semibold">{x.sender_role==='candidate'?(pt?'Candidato':'Candidate'):(pt?'Empresa':'Employer')} · {x.created_at} UTC</p><p className="whitespace-pre-wrap break-words">{x.body}</p></div>)}</div>{m.can_reply==='1'&&m.property_id&&m.candidate_id?form(m.property_id,m.candidate_id):<p className="mt-2 text-sm">{pt?'Conversa encerrada.':'Conversation closed.'}</p>}</details>})}
 {!target&&propertyId&&!employer&&!messages.some(m=>m.property_id===propertyId)&&<p className="mt-2 text-sm">{pt?'Este alojamento não está disponível para novos contactos de recrutamento.':'This property is not available for new recruitment enquiries.'}</p>}{!target&&!messages.length&&(!propertyId||employer)&&<p className="mt-2 text-sm">{pt?'Sem mensagens.':'No messages yet.'}</p>}</section>;
 }catch{return <p id={employer?`accommodation-recruitment-${propertyId}`:"accommodation-recruitment"} className="text-sm">{pt?'Contactos temporariamente indisponíveis.':'Recruitment enquiries temporarily unavailable.'}</p>}
}
