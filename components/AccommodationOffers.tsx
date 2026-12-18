import 'server-only';
import { ownerAccommodationOffers,publicAccommodationOffers } from '@/lib/accommodation-offers';
import { OfferSubmission,WithdrawOffer } from './AccommodationOfferForms';

const format=(price:string|null,currency:string|null,pt:boolean)=>new Intl.NumberFormat(pt?'pt-PT':'en-GB',{style:'currency',currency:currency??'AOA'}).format(Number(price)/100);
export async function OwnerAccommodationOffers({id,userId,language,canSubmit}:{id:string;userId:string;language:'pt'|'en';canSubmit:boolean}){
 const pt=language==='pt';let rows;
 try{rows=await ownerAccommodationOffers(id,userId);}catch{return <section className="rounded-xl border p-6">{pt?'Ofertas temporariamente indisponíveis.':'Offers temporarily unavailable.'}</section>}
 const states:Record<string,string>={pending:pt?'Em análise':'Pending review',approved:pt?'Publicada':'Published',rejected:pt?'Rejeitada':'Rejected',revoked:pt?'Revogada':'Revoked',withdrawn:pt?'Retirada':'Withdrawn',expired:pt?'Expirada':'Expired',inactive:pt?'Inactiva':'Inactive'};
 return <section className="rounded-xl border border-[#ded8c5] bg-white p-6"><h2 className="text-xl font-semibold">{pt?'Ofertas de alojamento':'Accommodation offers'}</h2><p className="mt-2 text-sm text-[#555]">{pt?'Ofertas publicadas após análise. A validade termina automaticamente.':'Offers are published after review and expire automatically.'}</p>{canSubmit?<OfferSubmission id={id} pt={pt}/>:<p className="mt-3 text-sm">{pt?'Requer Pro Verificado.':'Requires Pro Verified.'}</p>}
 <div className="mt-4 space-y-3">{rows.map(o=><article key={o.id} className="rounded-lg border p-4"><p className="text-sm font-semibold text-emerald-800">{states[o.lifecycle_status??'']??o.status}</p><h3 className="font-semibold">{o.title}</h3><p>{format(o.price_minor,o.currency,pt)} / {pt?'noite':'night'}</p><p className="text-sm">{pt?'Válida até':'Valid until'}: {o.expiry_date}</p><p className="whitespace-pre-line break-words text-sm">{o.conditions}</p>{o.review_note&&<p className="mt-2 text-sm">{pt?'Nota da equipa':'Staff note'}: {o.review_note}</p>}{o.id&&!o.withdrawn_at&&['pending','approved'].includes(o.status??'')&&<WithdrawOffer id={o.id} property={id} pt={pt}/>}</article>)}</div></section>;
}
export async function PublicAccommodationOffers({id,language}:{id:string;language:'pt'|'en'}){
 const pt=language==='pt';let rows;try{rows=await publicAccommodationOffers(id);}catch{return <section className="rounded-xl border bg-white p-6">{pt?'Ofertas temporariamente indisponíveis.':'Offers temporarily unavailable.'}</section>}
 if(!rows.length)return null;
 return <section className="rounded-xl border border-[#ded8c5] bg-white p-6"><h2 className="text-xl font-semibold">{pt?'Ofertas de alojamento':'Accommodation offers'}</h2><p className="mt-2 text-sm text-[#555]">{pt?'Confirme a disponibilidade directamente com o alojamento.':'Confirm availability directly with the property.'}</p><div className="mt-4 space-y-3">{rows.map(o=><article id={'offer-'+o.id} key={o.id} className="scroll-mt-32 rounded-lg border p-4"><h3 className="font-semibold">{o.title}</h3><p className="font-semibold text-emerald-800">{format(o.price_minor,o.currency,pt)} / {pt?'noite':'night'}</p><p className="text-sm">{pt?'Válida até':'Valid until'}: {o.expiry_date}</p><p className="mt-2 whitespace-pre-line break-words text-sm">{o.conditions}</p></article>)}</div></section>;
}
