'use client';
import { useActionState } from 'react';
import { submitAccommodationOffer,withdrawAccommodationOffer } from '@/app/accommodation/offer-actions';

const field='mt-1 block w-full rounded-lg border border-[#ded8c5] bg-white p-2.5';
const button='rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white disabled:opacity-50';
function Feedback({state,pt}:{state:string;pt:boolean}){
 const messages:Record<string,string>={saved:pt?'Oferta enviada para análise.':'Offer submitted for review.',withdrawn:pt?'Oferta retirada.':'Offer withdrawn.',invalid:pt?'Verifique o preço, a validade, as condições e o consentimento.':'Check price, expiry, conditions and confirmation.',denied:pt?'Ação não autorizada ou oferta já alterada.':'Action not authorised or offer already changed.',unavailable:pt?'Temporariamente indisponível.':'Temporarily unavailable.'};
 return state?<p role="status" className={['saved','withdrawn'].includes(state)?'text-emerald-800':'text-red-700'}>{messages[state]}</p>:null;
}
export function OfferSubmission({id,pt}:{id:string;pt:boolean}){
 const [state,action,pending]=useActionState(submitAccommodationOffer,'');
 return <form action={action} className="mt-4 space-y-4"><input type="hidden" name="property" value={id}/>
 <label className="block">{pt?'Título da oferta':'Offer title'}<input name="title" className={field} required minLength={3} maxLength={100}/></label>
 <div className="grid grid-cols-2 gap-3"><label>{pt?'Preço por noite':'Price per night'}<input name="price" inputMode="decimal" className={field} required placeholder="25000"/></label><label>{pt?'Moeda':'Currency'}<select name="currency" className={field}>{['AOA','GBP','EUR','USD'].map(c=><option key={c}>{c}</option>)}</select></label></div>
 <label className="block">{pt?'Válida até (inclusive)':'Valid until (inclusive)'}<input name="expiry" type="date" required className={field}/></label>
 <label className="block">{pt?'Condições e disponibilidade':'Conditions and availability'}<textarea name="conditions" required minLength={10} maxLength={1000} rows={3} className={field}/></label>
 <label className="flex gap-2 text-sm"><input name="confirm" type="checkbox" required className="mt-1 self-start"/>{pt?'Confirmo que as informações são verdadeiras e autorizo a análise e publicação.':'I confirm the offer is genuine and consent to review and publication.'}</label>
 <button disabled={pending} className={button}>{pt?'Enviar para análise':'Submit for review'}</button><Feedback state={state} pt={pt}/></form>
}
export function WithdrawOffer({id,property,pt}:{id:string;property:string;pt:boolean}){
 const [state,action,pending]=useActionState(withdrawAccommodationOffer,'');
 return <form action={action} className="mt-3"><input type="hidden" name="id" value={id}/><input type="hidden" name="property" value={property}/><button disabled={pending} className="text-sm text-red-700 underline">{pt?'Retirar oferta':'Withdraw offer'}</button><Feedback state={state} pt={pt}/></form>
}
