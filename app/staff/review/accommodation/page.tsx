import Link from 'next/link';
import { redirect } from 'next/navigation';
import { staffAuthorized } from '@/lib/staff-auth';
import { staffAccommodations } from '@/lib/accommodations';
import StaffAccommodationOffers from '@/components/StaffAccommodationOffers';
import { approveAccommodationBasic, reviewAccommodationVerification, reviewAccommodationPro } from './actions';
export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };

export default async function Page({searchParams}:{searchParams:Promise<{result?:string}>}) {
  if (!await staffAuthorized()) redirect('/staff/review/login');
  const {result} = await searchParams;
  let rows;
  try { rows = await staffAccommodations(); }
  catch { return <section className="page-rail py-12"><Link href="/staff/review">← Staff Review</Link><p className="mt-4">Unable to load accommodation registrations.</p></section>; }
  const messages: Record<string,string> = {saved:'Basic accommodation profile published.', invalid:'Confirm identity and permission and enter a review note (20–2000 characters).', stale:'This submission has already changed. Refresh and check its status.', 'verification-approve':'Verification approved. Business address and telephone are public.','verification-reject':'Verification request declined. Contact details remain private.','verification-revoke':'Verification revoked. Contact details are private again.','verification-invalid':'Check the verification decision, confirmation and review note.','pro-approve':'Pro Verified approved. Recruitment remains hidden until the owner sets its status.','pro-reject':'Pro request declined. Verified status retained.','pro-revoke':'Pro status revoked. Recruitment notice hidden.','pro-invalid':'Confirm the Pro decision and enter a private review note.',error:'Unable to save the decision. Please try again.'};
  return <div className="min-h-screen bg-[#f3f2ef] text-[#222]"><section className="page-rail py-12">
    <Link href="/staff/review" className="font-semibold text-emerald-800">← Staff Review</Link>
    <Link href="/staff/review/accommodation/comments" className="ml-4 font-semibold text-emerald-800 underline">Accommodation comments</Link>
    <h1 className="mt-4 text-3xl font-semibold">Accommodation registrations</h1>
    <p className="mt-3">Private registration queue · {rows.length} latest submissions. Basic publication requires staff approval; verification and Tourism Intelligence are separate.</p>
    {result && <p role="status" className="mt-4 rounded-lg border border-[#ded8c5] bg-white p-4 font-medium">{messages[result]??messages.error}</p>}
    {rows.length===0 && <p className="mt-4">No accommodation registrations yet.</p>}
    {rows.map(row=><article key={row.id} className="mt-4 rounded-xl border border-[#ded8c5] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">{row.accommodation_name}</h2><span className="rounded-lg bg-[#fbf7ed] px-3 py-1 text-sm font-semibold text-[#75570d]">{row.status==='pending'?'Pending review':row.verified_at&&row.pro_at?'Pro Verified':row.verified_at&&row.pro_requested_at?'Pro request pending':row.verified_at?'Verified':row.verification_requested_at?'Verification pending':'Basic published'}</span></div>
      <dl className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-2">{Object.entries(row).filter(([key,value])=>key!=='accommodation_name'&&value!==null).map(([key,value])=><div key={key} className="min-w-0"><dt className="text-sm font-semibold">{key.replaceAll('_',' ')}</dt><dd className="break-words whitespace-pre-line text-sm">{value}</dd></div>)}</dl>
      {row.status==='pending' && <form action={approveAccommodationBasic} className="mt-5 space-y-3 border-t border-[#ded8c5] pt-5">
        <input type="hidden" name="id" value={row.id??''}/>
        <label className="block text-sm font-semibold">Review note<textarea name="note" required minLength={20} maxLength={2000} rows={3} className="mt-2 block w-full rounded-lg border border-[#d9d5c9] p-3 font-normal"/></label>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" required className="mt-1"/> Identity checked and permission to publish Basic details confirmed.</label>
        <button type="submit" className="rounded-lg bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900">Publish Basic</button>
      </form>}
      {row.status==='basic'&&(row.verification_requested_at||row.verified_at)&&<form action={reviewAccommodationVerification} className="mt-5 space-y-3 border-t border-[#ded8c5] pt-5">
        <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="expected" value={row.verified_at??row.verification_requested_at??''}/>
        <h3 className="font-semibold">{row.verified_at?'Manage verification':'Review verification request'}</h3>
        <label className="block text-sm font-semibold">Private verification note<textarea name="note" required minLength={20} maxLength={2000} rows={3} className="mt-2 block w-full rounded-lg border p-3 font-normal"/></label>
        {!row.verified_at&&<label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" className="mt-1"/> Confirmed the property identity, authority, business address and telephone, and permission to publish those details.</label>}
        <div className="flex flex-wrap gap-3">{row.verified_at?<button name="decision" value="revoke" className="rounded-lg border border-red-700 px-4 py-2 font-semibold text-red-700">Revoke verification</button>:<><button name="decision" value="approve" className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white">Approve verification</button><button name="decision" value="reject" className="rounded-lg border border-red-700 px-4 py-2 font-semibold text-red-700">Decline request</button></>}</div>
      </form>}
      {row.status==='basic'&&row.verified_at&&(row.pro_requested_at||row.pro_at)&&<form action={reviewAccommodationPro} className="mt-5 space-y-3 border-t border-[#ded8c5] pt-5"><input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="expected" value={row.pro_at??row.pro_requested_at??''}/><h3 className="font-semibold">{row.pro_at?'Manage Pro status':'Review Pro request'}</h3><label className="block text-sm font-semibold">Private Pro review note<textarea name="note" required minLength={20} maxLength={2000} rows={3} className="mt-2 block w-full rounded-lg border p-3 font-normal"/></label>{!row.pro_at&&<label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" className="mt-1"/> Confirmed the verified property is eligible for Pro services.</label>}<div className="flex flex-wrap gap-3">{row.pro_at?<button name="decision" value="revoke" className="rounded-lg border border-red-700 px-4 py-2 font-semibold text-red-700">Revoke Pro</button>:<><button name="decision" value="approve" className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white">Approve Pro Verified</button><button name="decision" value="reject" className="rounded-lg border border-red-700 px-4 py-2 font-semibold text-red-700">Decline Pro request</button></>}</div></form>}
      {row.status==='basic' && <Link href={'/pt/alojamentos/'+row.id} className="mt-4 inline-block font-semibold text-emerald-800 underline">View public profile →</Link>}
    </article>)}
    <StaffAccommodationOffers result={result}/>
  </section></div>;
}
