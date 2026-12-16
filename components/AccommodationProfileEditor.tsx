'use client';
import { useActionState, useState, useRef } from 'react';
import { saveAccommodationProfile } from '@/app/accommodation/profile-actions';
const input='mt-2 block w-full rounded-lg border border-[#d9d5c9] bg-white px-3 py-3 font-normal text-[#222] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b38b23]';
type Row=Record<string,string|null>;
export default function AccommodationProfileEditor({row,language}:{row:Row;language:'pt'|'en'}) {
  const pt=language==='pt';
  const [description,setDescription]=useState(row.description??'');
  const [rooms,setRooms]=useState(row.rooms_services??'');
  const [hours,setHours]=useState(row.check_in_out??'');
  const [consent,setConsent]=useState(false);
  const formRef=useRef<HTMLFormElement>(null);
  const [result,action,pending]=useActionState(async(previous:string|null,form:FormData)=>{
    const status=await saveAccommodationProfile(previous,form);
    if(status==='saved'){setConsent(false);formRef.current?.reset();}
    return status;
  },null);
  const messages:Record<string,string>={
    saved:pt?'Perfil guardado. As alterações estão disponíveis no perfil público.':'Profile saved. Updates are available on the public profile.',
    invalid:pt?'Verifique os limites dos campos e confirme a publicação.':'Check the field limits and confirm publication.',
    'invalid-image':pt?'Imagem inválida, superior a 250 KB ou seleccionada para carregar e eliminar ao mesmo tempo.':'Invalid image, over 250 KB, or selected for upload and removal at the same time.',
    'sign-in':pt?'Entre novamente com uma conta com contacto verificado.':'Sign in again with a verified account contact.',
    'not-eligible':pt?'Não tem autorização para alterar este alojamento.':'You are not authorised to change this property.',
    unavailable:pt?'Não foi possível guardar. Tente novamente.':'Unable to save. Please try again.'
  };
  return <form ref={formRef} action={action} className="space-y-6">
    <fieldset disabled={pending} className="space-y-6">
      <input type="hidden" name="id" value={row.id??''}/>
      <section className="rounded-xl border border-[#ded8c5] bg-white p-5 sm:p-7">
        <h2 className="text-lg font-semibold text-[#92751d]">{pt?'01 · Sobre o alojamento':'01 · About the accommodation'}</h2>
        <label className="mt-4 block text-sm font-semibold">{pt?'Descrição':'Description'}<textarea name="description" maxLength={1200} rows={5} className={input} value={description} onChange={e=>setDescription(e.target.value)}/></label>
        <p className="mt-2 text-xs text-[#555]">{description.length}/1200</p>
      </section>
      <section className="rounded-xl border border-[#ded8c5] bg-white p-5 sm:p-7">
        <h2 className="text-lg font-semibold text-[#92751d]">{pt?'02 · Quartos e serviços':'02 · Rooms and services'}</h2>
        <label className="mt-4 block text-sm font-semibold">{pt?'Tipos de quartos, comodidades e serviços':'Room types, amenities and services'}<textarea name="rooms_services" maxLength={2000} rows={6} className={input} value={rooms} onChange={e=>setRooms(e.target.value)}/></label>
        <p className="mt-2 text-xs text-[#555]">{rooms.length}/2000</p>
        <label className="mt-4 block text-sm font-semibold">{pt?'Horário de check-in e check-out':'Check-in and check-out times'}<input name="check_in_out" maxLength={250} className={input} value={hours} onChange={e=>setHours(e.target.value)}/></label>
      </section>
      <section className="rounded-xl border border-[#ded8c5] bg-white p-5 sm:p-7">
        <h2 className="text-lg font-semibold text-[#92751d]">{pt?'Fotografias do perfil':'Profile images'}</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">{(['logo','cover'] as const).map(field=><div key={field} className="min-w-0 rounded-lg border border-[#ded8c5] p-4">
          <label className="block text-sm font-semibold">{field==='logo'?(pt?'Logótipo':'Logo'):(pt?'Fotografia de capa':'Cover photograph')}<input type="file" name={field} accept="image/jpeg,image/png,image/webp" className="mt-3 block max-w-full text-sm"/></label>
          {row[field+'_image']&&<><img src={row[field+'_image']!} alt="" className={'mt-3 h-28 w-full rounded-lg bg-[#f3f2ef] '+(field==='logo'?'object-contain':'object-cover')}/><label className="mt-3 block text-sm"><input type="checkbox" name={'remove_'+field}/> {pt?'Eliminar imagem':'Remove image'}</label></>}
          <p className="mt-2 text-xs text-[#555]">JPEG, PNG, WebP · 250 KB max.</p>
        </div>)}</div>
      </section>
      <div className="rounded-xl border border-[#ded8c5] bg-[#fffdf8] p-5">
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" checked={consent} onChange={e=>setConsent(e.target.checked)} required className="mt-1"/>{pt?'Confirmo que as informações e imagens são do alojamento, estão autorizadas para publicação e não contêm contactos privados, morada completa ou dados de hóspedes.':'I confirm the information and images relate to this property, are authorised for publication, and contain no private contacts, full address or guest data.'}</label>
        <button type="submit" className="mt-4 rounded-lg bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900 disabled:opacity-60">{pending?(pt?'A guardar…':'Saving…'):(pt?'Guardar perfil':'Save profile')}</button>
      </div>
    </fieldset>
    {result&&<p role="status" className={result==='saved'?'font-semibold text-emerald-800':'font-semibold text-red-700'}>{messages[result]??messages.unavailable}</p>}
  </form>;
}
