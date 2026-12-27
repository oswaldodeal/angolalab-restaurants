import 'server-only';
import {travelRecruitmentInbox} from '@/lib/travel-recruitment';
import {sendTravelRecruitmentMessage} from '@/app/travel-agency/recruitment-actions';
export default async function TravelRecruitmentInbox({language,agencyId,employer=false}:{language:'pt'|'en';agencyId?:string;employer?:boolean}){
 const pt=language==='pt';
 try{
 const data=await travelRecruitmentInbox(agencyId,employer);if(!data)return null;
 const {userId}=data;
 const target=employer?undefined:data.target;
 const messages=data.messages.filter(m=>employer ? m.owner_id===userId && m.agency_id===agencyId : m.candidate_id===userId);
 const groups=new Map<string,typeof messages>();
 for(const m of messages){const key=JSON.stringify([m.agency_id,m.candidate_id,m.owner_id]);const list=groups.get(key)??[];list.push(m);groups.set(key,list);}
 const form=(id:string,candidate:string)=><form action={sendTravelRecruitmentMessage} className="mt-3 space-y-2"><input type="hidden" name="agency" value={id}/><input type="hidden" name="candidate" value={candidate}/><textarea required maxLength={2000} name="body" rows={3} className="w-full rounded border p-2" placeholder={pt?'Escrever mensagem...':'Write a message...'}/><button className="rounded bg-[#20252d] px-4 py-2 font-semibold text-white">{pt?'Enviar mensagem':'Send message'}</button></form>;
 return <section id={employer?`travel-recruitment-${agencyId}`:"travel-recruitment"} className="mt-5 rounded-xl border border-[#ded8c5] bg-white p-4 text-[#222]"><h2 className="font-semibold text-[#92751d]">{pt?'Contactos de recrutamento · Viagens':'Recruitment enquiries · Travel'}</h2><p className="mt-2 text-sm">{pt?'Conversa privada. Não constitui confirmação de emprego. Não envie documentos pessoais.':'Private conversation. Not confirmation of employment. Do not send personal documents.'}</p>
 {target?.id&&!messages.some(m=>m.agency_id===target.id&&m.candidate_id===userId)&&<div className="mt-3 rounded border p-3"><h3 className="font-semibold">{target.name}</h3>{form(target.id,userId)}</div>}
 {Array.from(groups.entries()).map(([key,list])=>{const m=list[0];const employer=m.owner_id===userId;return <details key={key} open={m.agency_id===agencyId} className="mt-3 rounded border p-3"><summary className="cursor-pointer font-semibold text-[#76570f]">{m.name} · {employer?(pt?'Candidato':'Candidate'):(pt?'Os meus contactos de emprego':'My job enquiries')} · {pt?'Mensagens privadas':'Private messages'} ({list.length})</summary><div className="mt-2 max-h-72 space-y-2 overflow-y-auto">{list.map(x=><div key={x.id} className="rounded border p-2"><p className="text-xs font-semibold">{x.sender_role==='candidate'?(pt?'Candidato':'Candidate'):(pt?'Empresa':'Employer')} · {x.created_at} UTC</p><p className="whitespace-pre-wrap break-words">{x.body}</p></div>)}</div>{m.agency_id&&m.candidate_id&&form(m.agency_id,m.candidate_id)}</details>})}
 {!target&&!messages.length&&<p className="mt-2 text-sm">{pt?'Sem mensagens.':'No messages yet.'}</p>}</section>;
 }catch{return <p id={employer?`travel-recruitment-${agencyId}`:"travel-recruitment"} className="text-sm">{pt?'Contactos temporariamente indisponíveis.':'Recruitment enquiries temporarily unavailable.'}</p>}
}
