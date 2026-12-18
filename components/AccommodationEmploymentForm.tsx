'use client';
import { useActionState, useState } from 'react';
import { saveAccommodationEmployment } from '@/app/accommodation/pro-actions';
export default function AccommodationEmploymentForm({id,language,status}:{id:string;language:'pt'|'en';status:string}) {
 const pt=language==='pt';
 const [value,setValue]=useState(status);
 const [result,action,pending]=useActionState(saveAccommodationEmployment,'');
 return <form action={action} className="mt-4 rounded-lg border border-[#ded8c5] p-4 space-y-3">
 <input type="hidden" name="id" value={id}/>
 <label className="block font-bold">{pt?'Estado de recrutamento':'Employment status'}
 <select name="status" value={value} onChange={e=>setValue(e.target.value)} disabled={pending} className="mt-2 block w-full rounded border p-2 font-normal">
 <option value="hidden">{pt?'Não mostrar':'Hide notice'}</option>
 <option value="hiring">{pt?'Vagas de emprego disponíveis':'Job opportunities available'}</option>
 <option value="not_hiring">{pt?'Sem vagas de momento':'No vacancies at the moment'}</option>
 </select></label>
 <button disabled={pending} className="rounded bg-[#252a32] px-4 py-2 font-semibold text-white">{pending?(pt?'A guardar…':'Saving…'):(pt?'Guardar':'Save')}</button>
 <p role="status" className="text-sm">{result==='saved'?(pt?'Guardado.':'Saved.'):result?(pt?'Não foi possível guardar.':'Unable to save.'):null}</p>
 </form>;
}
