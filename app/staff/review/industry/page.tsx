import StaffProductionReview from '@/components/StaffProductionReview';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { staffAuthorized } from '@/lib/staff-auth';
import { staffProducers } from '@/lib/industry-producers';
import { industrySectors, industryPath } from '@/lib/industry-sectors';
import { reviewProducerPro } from './pro-actions';
import { correctProducerName, reviewProducer } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };
export default async function Page({searchParams}:{searchParams:Promise<{result?:string}>}) {
  if (!await staffAuthorized()) redirect('/staff/review/login');
  const {result}=await searchParams;
  let rows: Awaited<ReturnType<typeof staffProducers>> | null = null;
  try { rows=await staffProducers(); } catch {}
  return <div className="min-h-screen bg-[#f3f2ef] text-[#222]"><section className="page-rail py-10">
    <h1 className="text-3xl font-bold">Industry Connection · Producer Review</h1>
    <p className="mt-3 text-sm leading-6 text-[#555]">Private pilot. New Basic profiles publish after account, data and consent checks without manual approval. Review legacy pending applications and exceptions here. Separate verification checks producer identity and contact details. Do not enter personal documents in notes.</p>
    {result&&<p role="status" className="mt-4 font-semibold">{result==='name-corrected'?'Public producer name corrected.':result==='saved'?'Decision saved.':result==='stale'?'Record changed. Review the current state.':result==='invalid'?'Check the required evidence note and confirmation.':'Unable to save decision.'}</p>}
    {rows===null?<p role="alert" className="mt-6">Unable to load producer registrations.</p>:rows.length===0?<p className="mt-6 rounded-xl border bg-white p-6">No producer registrations yet.</p>:<div className="mt-6 space-y-4">{rows.map(row=>{
      const sector=industrySectors.find(item=>item.id===row.sector);
      const pending=row.status==='pending', rejected=row.status==='rejected', verified=Boolean(row.verified_at), requested=Boolean(row.verification_requested_at);
      const expected=pending?(row.reviewed_at??row.created_at):rejected?row.reviewed_at:verified?row.verified_at:row.verification_requested_at;
      return <article key={row.id} className="rounded-xl border border-[#ded8c5] bg-white p-6">
        <h2 className="text-xl font-semibold">{row.name}</h2>
        <p className="mt-2 text-sm">{sector?.title.en} · {row.municipality}, {row.province}, Angola</p>
        <p className="mt-2 font-semibold text-[#76570f]">{pending?'Pending Basic review':rejected?'Rejected':verified?(row.pro_status==='active'?'Pro Verified':'Verified'):requested?'Verification requested':'Basic published'}</p>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2"><div><dt className="font-semibold">Representative</dt><dd>{row.representative}</dd></div><div><dt className="font-semibold">Address</dt><dd>{row.address}</dd></div><div><dt className="font-semibold">Phone</dt><dd>{row.phone}</dd></div><div><dt className="font-semibold">Email</dt><dd>{row.email}</dd></div><div><dt className="font-semibold">Consent recorded</dt><dd>{row.consent_at}</dd></div></dl>
        {row.review_note&&<p className="mt-3 text-sm">Previous Basic review: {row.review_note}</p>}
        {row.verification_note&&<p className="mt-3 text-sm">Previous verification review: {row.verification_note}</p>}
        {expected&&<form action={reviewProducer} className="mt-5 space-y-3 border-t border-[#ded8c5] pt-5">
          <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="expected" value={expected}/>
          <label className="block text-sm font-semibold">Private evidence / decision note<textarea required name="note" minLength={20} maxLength={2000} rows={3} className="mt-2 block w-full rounded-lg border p-3 font-normal"/></label>
          {(pending||(!rejected&&!verified&&requested))&&<label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" className="mt-1"/> {pending?'Authority and permission to publish name, sector and location checked.':'Producer identity, business address, phone, and permission to publish those details checked against evidence.'}</label>}
          <div className="flex flex-wrap gap-3">
            {pending?<><button name="decision" value="publish" className="rounded-lg bg-emerald-800 px-4 py-3 font-semibold text-white">Publish Basic</button><button name="decision" value="reject" className="rounded-lg border border-red-700 px-4 py-3 text-red-700">Reject</button></>:rejected?<button name="decision" value="reopen" className="rounded-lg border px-4 py-3">Reopen review</button>:verified?<button name="decision" value="revoke" className="rounded-lg border border-red-700 px-4 py-3 text-red-700">Revoke verification</button>:requested?<><button name="decision" value="verify" className="rounded-lg bg-emerald-800 px-4 py-3 font-semibold text-white">Approve verification</button><button name="decision" value="decline" className="rounded-lg border border-red-700 px-4 py-3 text-red-700">Decline verification</button></>:null}
          </div>
        </form>}
        {row.status==='basic'&&verified&&row.pro_request_id&&(row.pro_status==='pending'||row.pro_status==='active')&&<form action={reviewProducerPro} className="mt-5 space-y-3 border-t border-[#ded8c5] pt-5"><h3 className="font-semibold">Pro Verified · {row.pro_status==='active'?'Active':'Requested'}</h3><p className="text-sm text-[#555]">Pilot discovery only. This does not approve products, photographs or payments.</p><input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="request_id" value={row.pro_request_id}/><label className="block text-sm font-semibold">Private decision note<textarea required name="note" minLength={20} maxLength={2000} rows={2} className="mt-2 block w-full rounded-lg border p-3 font-normal"/></label>{row.pro_status==='pending'?<><label className="flex gap-2 text-sm"><input type="checkbox" name="confirm"/> Producer verification and authorisation for MeAcha visibility checked.</label><div className="flex flex-wrap gap-3"><button name="decision" value="approve" className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white">Approve Pro Verified</button><button name="decision" value="decline" className="rounded-lg border border-red-700 px-4 py-2 text-red-700">Decline Pro</button></div></>:<button name="decision" value="revoke" className="rounded-lg border border-red-700 px-4 py-2 text-red-700">Revoke Pro Verified</button>}</form>}
        {row.status==='basic'&&<details className="mt-5 space-y-3 border-t border-[#ded8c5] pt-5"><summary className="cursor-pointer font-semibold text-emerald-800">Correct public producer / farm name</summary>
          <form action={correctProducerName} className="mt-3 space-y-3">
            <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="previous" value={row.name??''}/><input type="hidden" name="expected" value={row.reviewed_at??row.created_at??''}/><input type="hidden" name="verified" value={row.verified_at??''}/>
            <label className="block text-sm font-semibold">Public producer, farm or business name<input name="name" required maxLength={250} defaultValue={row.name??''} className="mt-2 block w-full rounded-lg border p-3 font-normal"/></label>
            <label className="block text-sm font-semibold">Private correction evidence<textarea name="note" required minLength={20} maxLength={2000} rows={2} className="mt-2 block w-full rounded-lg border p-3 font-normal"/></label>
            <label className="flex items-start gap-2 text-sm"><input type="checkbox" required name="confirm" className="mt-1"/> I checked that this is a correction for the same producer, that the corrected public name and consent are supported by evidence, and that any existing verification remains valid. Do not use this for a different producer.</label>
            <button className="rounded-lg border border-[#b18d32] px-4 py-2 font-semibold text-[#76570f]">Save corrected name</button>
          </form></details>}
        {row.status==='basic'&&<form action={reviewProducer} className="mt-5 space-y-3 border-t border-[#ded8c5] pt-5"><input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="expected" value={row.reviewed_at??row.created_at??''}/><label className="block text-sm font-semibold">Private suspension reason<textarea name="note" required minLength={20} maxLength={2000} rows={2} className="mt-2 block w-full rounded-lg border p-3 font-normal"/></label><button name="decision" value="suspend" className="rounded-lg border border-red-700 px-4 py-2 text-red-700">Remove from public directory</button></form>}
        {row.status==='basic'&&sector&&<Link className="mt-4 inline-block font-semibold text-emerald-800 underline" href={industryPath('en',sector)+'/'+row.id}>View public profile →</Link>}
      </article>
    })}</div>}
    <StaffProductionReview/>
  </section></div>;
}
