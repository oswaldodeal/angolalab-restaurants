'use client';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { submitAccommodation } from '@/app/accommodation/actions';
import { accommodationTypes } from '@/lib/accommodation-types';
import { COUNTRIES, CITIES } from '@/lib/store';

const inputClass = 'mt-1 block w-full rounded-lg border border-[#d9d5c9] bg-white px-4 py-3 text-[#222] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b38b23]';
type Language = 'pt' | 'en';
type Row = Record<string, string | null>;

export default function AccommodationRegistration({language, rows, loadFailed}: {language: Language; rows: Row[]; loadFailed: boolean}) {
  const pt = language === 'pt';
  const [result, action, pending] = useActionState(submitAccommodation, null);
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [type, setType] = useState('');
  const [details, setDetails] = useState<Record<string,string>>({});
  const [consent, setConsent] = useState(false);
  const phoneExample = country === 'AO' ? '+244 …' : country === 'PT' ? '+351 …' : country === 'GB' ? '+44 …' : '+';
  const fields = [
    ['accommodationName','Nome do alojamento','Accommodation name','text'],
    ['ownerName','Nome do responsável','Owner / manager name','text'],
    ['address','Morada','Address','text'],
    ['phone','Telefone do alojamento','Accommodation phone','tel'],
    ['email','Email do alojamento','Accommodation email','email'],
  ];
  const field = ([name, labelPt, labelEn, type]: string[]) => (
    <label key={name} className="block text-sm font-medium">{pt ? labelPt : labelEn}
      <input required name={name} type={type} maxLength={250} className={inputClass} value={details[name]??''} onChange={event=>setDetails(previous=>({...previous,[name]:event.target.value}))} aria-invalid={result==='invalid-'+name} placeholder={name==='phone'?phoneExample:undefined}/>
      {name==='phone'&&<span className="mt-1 block text-xs font-normal text-[#555]">{pt?'Número local ou internacional (com +).':'Local or international number (with +).'}</span>}
    </label>
  );
  const messages: Record<string,string> = {
    saved: pt ? 'Registo guardado. Aguarda análise da equipa AngolaLab.' : 'Registration saved. Awaiting AngolaLab staff review.',
    'invalid-accommodationName': pt ? 'Introduza o nome do alojamento.' : 'Enter the accommodation name.',
    'invalid-accommodationType': pt ? 'Seleccione o tipo de alojamento.' : 'Select the accommodation type.',
    'invalid-ownerName': pt ? 'Introduza o nome do responsável.' : 'Enter the owner or manager name.',
    'invalid-country': pt ? 'Seleccione o país.' : 'Select the country.',
    'invalid-city': pt ? 'Seleccione uma cidade válida para o país.' : 'Select a city in the selected country.',
    'invalid-address': pt ? 'Introduza uma morada válida.' : 'Enter a valid address.',
    'invalid-phone': pt ? 'Verifique o telefone do alojamento. Use um número local ou internacional com +.' : 'Check the accommodation phone. Use a local or international number with +.',
    'invalid-email': pt ? 'Introduza um email válido.' : 'Enter a valid email.',
    'invalid-consent': pt ? 'Confirme a autorização para registar o alojamento.' : 'Confirm your permission to register the property.',
    invalid: pt ? 'Verifique os dados, o indicativo do telefone e o consentimento.' : 'Check your details, phone country code and consent.',
    'sign-in': pt ? 'Entre com uma conta AngolaLab com contacto verificado.' : 'Sign in with an AngolaLab account with a verified contact.',
    'not-eligible': pt ? 'Já existe um registo deste alojamento na sua conta ou a conta não está elegível.' : 'This property is already registered on your account or the account is not eligible.',
    unavailable: pt ? 'Não foi possível guardar. Tente novamente mais tarde.' : 'Unable to save. Please try again later.',
  };
  return <div className="min-h-screen bg-white text-[#222]"><section className="page-rail py-10 md:py-14">
    <Link href={pt?'/pt/alojamentos':'/en/accommodation'} className="font-semibold text-emerald-800 hover:underline">{pt?'← Voltar aos alojamentos':'← Back to accommodation'}</Link>
    <h1 className="mt-5 text-3xl font-semibold">{pt?'Registar alojamento':'Register accommodation'}</h1>
    <p className="mt-3 max-w-2xl text-[#555]">{pt?'Registo Basic. Os dados ficam privados até à análise da equipa AngolaLab. Cada alojamento terá uma identidade própria.':'Basic registration. Details remain private until AngolaLab staff review. Each property has its own identity.'}</p>
    <section className="mt-7 max-w-3xl rounded-2xl border border-[#ded8c5] p-5 sm:p-7">
      <h2 className="mb-4 text-lg font-semibold text-[#987515]">{pt?'Os meus alojamentos':'My accommodation'}</h2>
      {loadFailed ? <p role="status">{pt?'Não foi possível carregar os registos.':'Unable to load registrations.'}</p> : rows.length===0 ? <p className="text-sm text-[#555]">{pt?'Ainda não tem alojamentos registados.':'You have no registered properties yet.'}</p> : <ul className="divide-y divide-[#ded8c5]">{rows.map(row=><li key={row.id} className="py-3"><p className="font-semibold">{row.accommodation_name}</p><p className="text-sm text-[#555]">{CITIES.find(item=>item.id===row.city)?.[language]??row.city} · {COUNTRIES.find(item=>item.id===row.country)?.[language]??row.country} · {accommodationTypes.find(item=>item.id===row.accommodation_type)?.[language]}</p><p className="mt-1 text-sm text-[#75570d]">{row.status==='pending'?(pt?'Aguarda análise da equipa AngolaLab':'Awaiting AngolaLab staff review'):row.verified_at&&row.pro_at?(pt?'Pro Verificado':'Pro Verified'):row.verified_at&&row.pro_requested_at?(pt?'Pedido Pro a aguardar análise':'Pro request awaiting review'):row.verified_at?(pt?'Perfil verificado':'Verified profile'):row.verification_requested_at?(pt?'Verificação a aguardar análise':'Verification awaiting review'):(pt?'Perfil Básico publicado':'Basic profile published')}</p>{row.status==='basic'&&<div className="mt-3 flex flex-wrap items-center gap-4"><Link href={(pt?'/pt/alojamentos/':'/en/accommodation/')+row.id+(pt?'/gerir':'/manage')} className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900">{pt?'Gerir alojamento':'Manage accommodation'}</Link><Link href={(pt?'/pt/alojamentos/':'/en/accommodation/')+row.id} className="text-sm font-semibold text-emerald-800 underline">{pt?'Ver perfil':'View profile'} →</Link></div>}</li>)}</ul>}
    </section>
    <form action={action} className="mt-6 max-w-3xl rounded-2xl border border-[#ded8c5] bg-white p-5 sm:p-7">
      <fieldset disabled={pending || result==='saved'} className="space-y-4">
        <legend className="mb-4 text-lg font-semibold text-[#987515]">{pt?'Dados do alojamento':'Accommodation details'}</legend>
        {field(fields[0])}
        <label className="block text-sm font-medium">{pt?'Tipo de alojamento':'Accommodation type'}
          <select required name="accommodationType" value={type} onChange={event=>setType(event.target.value)} aria-invalid={result==='invalid-accommodationType'} className={inputClass}><option value="" disabled>{pt?'Seleccionar tipo':'Select type'}</option>{accommodationTypes.map(item=><option key={item.id} value={item.id}>{item[language]}</option>)}</select>
        </label>
        {field(fields[1])}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">{pt?'País':'Country'}<select required name="country" aria-invalid={result==='invalid-country'} value={country} onChange={e=>{setCountry(e.target.value);setCity('');}} className={inputClass}><option value="">{pt?'Seleccionar país':'Select country'}</option>{COUNTRIES.map(item=><option key={item.id} value={item.id}>{item[language]}</option>)}</select></label>
          <label className="block text-sm font-medium">{pt?'Cidade':'City'}<select required name="city" aria-invalid={result==='invalid-city'} value={city} onChange={e=>setCity(e.target.value)} disabled={!country} className={inputClass}><option value="">{pt?'Seleccionar cidade':'Select city'}</option>{CITIES.filter(item=>item.country===country).map(item=><option key={item.id} value={item.id}>{item[language]}</option>)}</select></label>
        </div>
        {fields.slice(2).map(field)}
        <label className="flex items-start gap-2 text-sm"><input required name="consent" type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)} className="mt-1"/> {pt?'Confirmo que tenho autorização para registar este alojamento e autorizo a análise privada dos dados pela equipa AngolaLab.':'I confirm I am authorised to register this property and consent to private review by AngolaLab staff.'}</label>
        <button type="submit" className="rounded-lg bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900 disabled:opacity-60">{pending?(pt?'A guardar…':'Saving…'):(pt?'Enviar para análise':'Submit for review')}</button>
      </fieldset>
      {result && <p role="status" className="mt-4 text-sm font-semibold">{messages[result]??messages.unavailable}</p>}
      {result==='saved'&&<button type="button" onClick={()=>window.location.reload()} className="mt-4 font-semibold text-emerald-800 underline">{pt?'Registar outro alojamento':'Register another property'} →</button>}
    </form>
    <Link href={pt?'/pt/conta':'/en/account'} className="mt-5 inline-block text-sm font-semibold text-[#75570d] underline">{pt?'A minha conta':'My account'}</Link>
  </section></div>;
}
