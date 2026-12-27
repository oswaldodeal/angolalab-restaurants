import Link from 'next/link';
import { redirect } from 'next/navigation';
import { staffAuthorized } from '@/lib/staff-auth';
import { staffAccommodationComments } from '@/lib/accommodation-comments';
import { moderateAccommodationComment } from './actions';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{result?:string}>}){
  if(!await staffAuthorized())redirect('/staff/review/login');
  const {result}=await searchParams;
  let rows;
  try{rows=await staffAccommodationComments();}catch{return <div className="page-rail py-12"><Link href="/staff/review/accommodation">← Accommodation review</Link><p>Unable to load accommodation comments.</p></div>;}
  return <div className="min-h-screen bg-[#f3f2ef] text-[#222]"><section className="page-rail py-12">
    <Link href="/staff/review/accommodation" className="font-semibold text-emerald-800">← Accommodation review</Link>
    <h1 className="mt-4 text-3xl font-semibold">Accommodation comments</h1>
    <p className="mt-3 text-sm">Review visitor experiences for private details, abuse and relevance before publication. Approval does not establish factual accuracy or an independent research outcome.</p>
    {result&&<p role="status" className="mt-4 rounded-lg bg-white p-4">{result==='saved'?'Comment review saved.':result==='stale'?'Comment changed or no longer eligible.':result==='invalid'?'Enter a valid review note and decision.':'Unable to save review.'}</p>}
    {rows.length===0&&<p className="mt-5">No accommodation comments submitted.</p>}
    {rows.map(row=><article key={row.id} className="mt-4 rounded-xl border border-[#ded8c5] bg-white p-5">
      <h2 className="font-semibold">{row.accommodation_name}</h2><p className="mt-1 text-sm">{row.public_name} · {row.author_identity==='personal'?'Personal account':'Business account'} · {row.status} · {row.created_at}{row.edited_at&&(' · Edited '+row.edited_at)}</p><p className="mt-3 whitespace-pre-line break-words">{row.body}</p>
      {row.review_note&&<p className="mt-3 break-words text-sm text-[#555]">Private review note: {row.review_note}</p>}
      {['pending','approved'].includes(row.status??'')&&<form action={moderateAccommodationComment} className="mt-4 space-y-3 border-t border-[#ded8c5] pt-4">
        <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="expected" value={row.status??''}/><input type="hidden" name="version" value={row.version??''}/>
        <label className="block text-sm font-semibold">Private review note<textarea name="note" required minLength={20} maxLength={2000} rows={3} className="mt-1 block w-full rounded-lg border border-[#ded8c5] p-3 font-normal"/></label>
        <div className="flex flex-wrap gap-3">{row.status==='pending'&&<button name="decision" value="approved" className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white">Approve comment</button>}<button name="decision" value="rejected" className="rounded-lg border border-red-700 px-4 py-2 font-semibold text-red-700">{row.status==='pending'?'Reject comment':'Unpublish comment'}</button></div>
      </form>}
    </article>)}
  </section></div>;
}
