import Link from 'next/link';
import { redirect } from 'next/navigation';
import { staffAuthorized } from '@/lib/staff-auth';
import { accountsConfigured } from '@/lib/account-auth';
import { staffTalentProjects } from '@/lib/talent-projects';
import StaffTalentTranslationForm from '@/components/StaffTalentTranslationForm';
import StaffTalentIllustrationForm from '@/components/StaffTalentIllustrationForm';
import TalentProjectCard from '@/components/TalentProjectCard';
import { reviewTalentProject } from './actions';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{page?:string;result?:string}>}){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const query=await searchParams,page=/^\d{1,5}$/.test(query.page??'')?Math.max(1,Number(query.page)):1;
 const rows=accountsConfigured()?await staffTalentProjects(page).catch(()=>null):null;
 return <main className="min-h-screen bg-[#f3f2ef] text-[#222]"><section className="page-rail py-10">
 <h1 className="text-3xl font-bold">Talent & Projects · Review</h1><p className="mt-3 text-sm text-[#555]">Review submitted content and image permissions, not the merit or educational qualifications of a person. Private drafts are not shown. AI illustrations must not be presented as evidence of completed work.</p>
 {query.result&&<p role="status" className="mt-4 font-semibold">{query.result==='image-attached'?'Illustration attached. Project remains published.':query.result==='invalid-image'?'Select an illustration and confirm author permission and illustrative use.':query.result==='saved'?'Decision saved.':query.result==='stale'?'Record changed or confirmation missing.':'Unable to save decision.'}</p>}
 {rows===null?<p role="alert" className="mt-6">Unable to load projects.</p>:rows.length===0?<p className="mt-6">No submitted projects.</p>:<div className="mt-6 grid gap-5 sm:grid-cols-2">{rows.slice(0,24).map(row=><TalentProjectCard key={row.id} row={row} language="en" staffPreview>
  <p className="font-semibold text-[#76570f]">{row.status}</p>
  {row.review_note&&<p className="text-sm">Previous review: {row.review_note}</p>}
  {row.status==='published'&&<StaffTalentTranslationForm id={row.id??''} expected={row.updated_at??''} version={row.translation_version??''} sourceLanguage={row.source_language} declaredSourceLanguage={row.declared_source_language} title={row.title??''} description={row.description??''} translatedTitle={row.translated_title??''} translatedDescription={row.translated_description??''} reviewedAt={row.translation_reviewed_at}/>}
  {row.status==='published'&&row.image_source==='none'&&<StaffTalentIllustrationForm id={row.id??''} expected={row.updated_at??''}/>}
  {(row.status==='pending'||row.status==='published')&&<form action={reviewTalentProject} className="mt-3 space-y-3 border-t pt-3">
   <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="expected" value={row.updated_at??''}/>
   <label className="block text-sm font-semibold">Private review note<textarea name="note" required minLength={20} maxLength={2000} rows={3} className="mt-1 block w-full rounded-lg border p-3 font-normal"/></label>
   {row.status==='pending'?<><label className="flex gap-2 text-sm"><input type="checkbox" name="confirm"/> Consent, suitable content and image publication permission checked.</label>{row.image_source==='angolalab-ai'&&<label className="flex gap-2 text-sm"><input type="checkbox" name="ai_confirm"/> Confirmed the illustration was supplied by AngolaLab and does not misrepresent actual work.</label>}<div className="flex flex-wrap gap-3"><button name="decision" value="approve" className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white">Publish project</button><button name="decision" value="decline" className="rounded-lg border border-red-700 px-4 py-2 text-red-700">Decline</button></div></>:<button name="decision" value="remove" className="rounded-lg border border-red-700 px-4 py-2 text-red-700">Remove from public catalogue</button>}
  </form>}
 </TalentProjectCard>)}</div>}
 {(page>1||Boolean(rows&&rows.length>24))&&<nav className="mt-5 flex gap-4">{page>1&&<Link href={'?page='+(page-1)} className="underline">Previous</Link>}{rows&&rows.length>24&&<Link href={'?page='+(page+1)} className="underline">Next</Link>}</nav>}
 <Link href="/staff/review" className="mt-6 inline-block font-semibold text-emerald-800 underline">Staff Review</Link>
 </section></main>;
}
