'use client';
import { useActionState,useState } from 'react';
import { saveTalentTranslation } from '@/app/staff/review/talent/actions';
type Props={id:string;expected:string;version:string;sourceLanguage:string|null;declaredSourceLanguage:string|null;title:string;description:string;translatedTitle:string;translatedDescription:string;reviewedAt:string|null};
export default function StaffTalentTranslationForm({id,expected,version,sourceLanguage,declaredSourceLanguage,title,description,translatedTitle,translatedDescription,reviewedAt}:Props){
 const [result,action,pending]=useActionState(saveTalentTranslation,'');
 const [source,setSource]=useState(sourceLanguage??'');
 const target=source==='pt'?'English · Inglês':source==='en'?'Português · Portuguese':'';
 const saved=result==='translation-saved';
 return <details className="mt-4 rounded-lg border border-[#b18d32] bg-[#f8f7f4] p-3">
  <summary className="cursor-pointer font-semibold text-[#76570f]">PT / EN · Translation review {reviewedAt?'✓':''}</summary>
  <p className="mt-2 text-sm text-[#555]">{reviewedAt?'Reviewed translation published.':'No reviewed translation yet.'} Preserve the author’s meaning, names, claims and project status.</p>
  <div lang={source||undefined} className="mt-3 rounded-lg border bg-white p-3 text-sm">
   <h3 className="font-semibold">Original text · Texto original</h3><p className="mt-2 font-semibold">{title}</p><p className="mt-2 whitespace-pre-wrap break-words">{description}</p>
  </div>
  <form action={action} className="mt-3 space-y-3 text-sm">
   <input type="hidden" name="id" value={id}/><input type="hidden" name="expected" value={expected}/><input type="hidden" name="version" value={version}/>
   <fieldset disabled={pending||saved} className="space-y-3">
    <label className="block font-semibold">Original language<select required disabled={Boolean(declaredSourceLanguage)} name="original_language" value={source} onChange={e=>setSource(e.target.value)} className="mt-1 block w-full rounded-lg border bg-white p-3 font-normal"><option value="">Choose the original language</option><option value="pt">Português</option><option value="en">English</option></select>{declaredSourceLanguage&&<input type="hidden" name="original_language" value={declaredSourceLanguage}/>}</label>
    <label className="block font-semibold">Translated title {target&&'· '+target}<input lang={source==='pt'?'en':source==='en'?'pt':undefined} name="translated_title" defaultValue={translatedTitle} minLength={3} maxLength={180} required className="mt-1 block w-full rounded-lg border bg-white p-3 font-normal"/></label>
    <label className="block font-semibold">Translated description {target&&'· '+target}<textarea lang={source==='pt'?'en':source==='en'?'pt':undefined} name="translated_description" defaultValue={translatedDescription} minLength={10} maxLength={6000} required rows={6} className="mt-1 block w-full rounded-lg border bg-white p-3 font-normal"/></label>
    <label className="flex items-start gap-2"><input type="checkbox" name="permission" required className="mt-1"/> Author permission to publish this translation confirmed.</label>
    <label className="flex items-start gap-2"><input type="checkbox" name="reviewed" required className="mt-1"/> I checked that the translation faithfully preserves the original without adding claims or qualifications.</label>
    <button disabled={pending||!source} className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white">{pending?'Saving…':'Publish reviewed translation'}</button>
   </fieldset>
   {result&&<p role="status" className={saved?'text-emerald-800':'text-red-700'}>{saved?'Translation published. Original project preserved.':result==='stale'?'Project or translation changed, or the original language differs from the author’s declaration. Refresh and review again.':result==='invalid-translation'?'Check both translated fields and confirm permission and review.':'Unable to save translation.'}</p>}
   {saved&&<button type="button" onClick={()=>window.location.reload()} className="font-semibold text-emerald-800 underline">Refresh review</button>}
  </form>
 </details>;
}
