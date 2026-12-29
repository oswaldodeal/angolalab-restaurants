'use client';
import { useState } from 'react';
import { illustrationImagePath,talentIllustrations,illustrationCategories,illustrationId } from '@/lib/talent-illustrations';
import { attachTalentIllustration } from '@/app/staff/review/talent/actions';

export default function StaffTalentIllustrationForm({id,expected}:{id:string;expected:string}){
 const [selected,setSelected]=useState('');
 const selectedItem=talentIllustrations.find(item=>item.id===selected);
 return <details className="mt-4 rounded-lg border border-[#b18d32] bg-[#fffdf7] p-4">
  <summary className="cursor-pointer font-semibold text-emerald-800">Add AngolaLab AI illustration</summary>
  <form action={attachTalentIllustration} className="mt-4 space-y-3">
   <input type="hidden" name="id" value={id}/><input type="hidden" name="expected" value={expected}/>
   <label className="block text-sm font-semibold">Choose illustration
    <select name="illustration_id" required value={selected} onChange={e=>setSelected(e.target.value)} className="mt-1 block w-full rounded-lg border bg-white p-3 font-normal">
     <option value="">Select an image</option>
     {Object.entries(illustrationCategories).map(([key,label])=><optgroup key={key} label={label.en}>{talentIllustrations.filter(item=>item.category===key).map(item=><option key={item.id} value={item.id}>{item.pt} / {item.en}</option>)}</optgroup>)}
    </select>
   </label>
   {illustrationId(selected)&&<img src={illustrationImagePath(selected)} alt={selectedItem?.en??'Selected illustration'} className="aspect-video w-full rounded-lg object-cover"/>}
   <label className="block text-sm font-semibold">Private image review note<textarea name="note" required minLength={20} maxLength={2000} rows={3} className="mt-1 block w-full rounded-lg border bg-white p-3 font-normal"/></label>
   <label className="flex gap-2 text-sm"><input type="checkbox" name="author_consent" required/> The author has authorised attaching this illustration to the published project.</label>
   <label className="flex gap-2 text-sm"><input type="checkbox" name="ai_confirm" required/> The image is illustrative and does not misrepresent actual work.</label>
   <button disabled={!illustrationId(selected)} className="rounded-lg bg-emerald-800 px-4 py-3 font-semibold text-white disabled:opacity-50">Attach illustration</button>
  </form>
 </details>;
}
