import 'server-only';
import {customerTravelExperience} from '@/lib/travel-experiences';
import TravelExperienceForm from './TravelExperienceForm';
export default async function TravelExperience({id,userId,language,status}:{id:string;userId:string;language:'pt'|'en';status:string}){
 const pt=language==='pt';
 try{const report=await customerTravelExperience(userId,id);const labels:Record<string,string>={'ticket-received':pt?'Recebi o bilhete':'Ticket received','no-ticket':pt?'Não recebi o bilhete':'No ticket received',cancelled:pt?'Cancelei o pedido':'Request cancelled',problem:pt?'Tive um problema':'Problem reported'};
 return <details className="mt-3 rounded border border-[#ded8c5] p-3"><summary className="cursor-pointer font-semibold text-[#76570f]">{pt?'Relato da experiência':'Experience report'}{report?' ✓':''}</summary>{report?<div className="mt-2"><p>{pt?'Relato enviado à equipa AngolaLab.':'Report submitted to AngolaLab staff.'}</p><p className="font-semibold">{labels[report.outcome??'']}</p><p className="whitespace-pre-wrap break-words">{report.feedback}</p><p className="text-xs">{report.created_at} UTC</p></div>:<TravelExperienceForm id={id} language={language} status={status}/>}</details>;
 }catch{return <p>{pt?'Relato temporariamente indisponível.':'Experience reporting temporarily unavailable.'}</p>;}
}
