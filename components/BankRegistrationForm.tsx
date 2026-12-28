'use client';
import {useState} from 'react';
import {bankFields} from '@/lib/bank-institution-policy';
import {COUNTRIES,CITIES} from '@/lib/store';
import {submitBankInstitution} from '@/app/bank-institution/actions';
export default function BankRegistrationForm({language}:{language:'pt'|'en'}){
 const pt=language==='pt',[country,setCountry]=useState(''),[city,setCity]=useState('');
 const field='mt-2 block w-full rounded-lg border border-[#ded8c5] bg-white p-3';
 return <form action={submitBankInstitution} className="mt-6 max-w-2xl space-y-4 rounded-xl border border-[#ded8c5] p-6"><input type="hidden" name="lang" value={language}/>
 <p className="text-sm">{pt?'Registo institucional privado. A equipa verifica a autorização bancária antes de publicar. Não envie documentos de clientes.':'Private institutional registration. Staff check banking authorisation before publication. Do not submit customer documents.'}</p>
 <label className="block font-medium text-sm">{pt?'País':'Country'}<select required name="country" value={country} onChange={e=>{setCountry(e.target.value);setCity('');}} className={field}><option value="">{pt?'Seleccione':'Select'}</option>{COUNTRIES.map(c=><option key={c.id} value={c.id}>{c[language]}</option>)}</select></label>
 <label className="block font-medium text-sm">{pt?'Cidade':'City'}<select required name="city" value={city} onChange={e=>setCity(e.target.value)} className={field}><option value="">{pt?'Seleccione':'Select'}</option>{CITIES.filter(c=>c.country===country).map(c=><option key={c.id} value={c.id}>{c[language]}</option>)}</select></label>
 {bankFields.map(([name,pl,en])=><label key={name} className="block font-medium text-sm">{pt?pl:en}<input required name={name} type={name==='representative_email'?'email':name==='website'||name==='register_url'?'url':'text'} maxLength={250} className={field}/></label>)}
 <label className="flex gap-2 text-sm"><input required name="consent" type="checkbox"/>{pt?'Confirmo que tenho autorização para representar esta instituição e autorizo a análise privada e publicação dos dados institucionais aprovados.':'I confirm I am authorised to represent this institution and consent to private review and publication of approved institutional information.'}</label>
 <button className="rounded-lg bg-emerald-800 px-5 py-3 font-semibold text-white">{pt?'Enviar para análise':'Submit for review'}</button></form>;
}
