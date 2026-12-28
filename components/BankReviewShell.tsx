import Link from 'next/link';
import type {ReactNode} from 'react';

export default function BankReviewShell({section,count,result,children}:{section:'institutions'|'services';count:number|null;result?:string;children:ReactNode}){
 const institutions=section==='institutions';
 const tab=(active:boolean)=>'min-h-11 rounded-lg border px-4 py-2.5 text-sm font-semibold '+(active?'border-[#b18d32] bg-[#fffaf0] text-[#76570f]':'border-[#ded8c5] bg-white text-[#333] hover:border-[#b18d32]');
 return <div className="min-h-screen w-full min-w-0 bg-[#f3f2ef] text-[#222]"><section className="page-rail min-w-0 py-8 sm:py-12">
  <Link className="inline-flex min-h-11 items-center text-sm font-semibold text-emerald-800 underline underline-offset-4" href="/staff/review">← Staff Review</Link>
  <h1 className="mt-3 break-words text-2xl font-semibold tracking-tight sm:text-3xl">{institutions?'Bank Institutional Review':'Banking Service & Offer Review'}</h1>
  <p className="mt-3 max-w-3xl text-sm leading-6 text-[#555] sm:text-base">{institutions?'Private evidence review. Check current banking authorisation and representative authority independently. Institutional verification is not product approval.':"Check the bank’s official evidence, full costs, dates, eligibility, terms and advertising review requirements. Staff review is not financial advice or regulatory authorisation."}</p>
  <nav aria-label="Bank review sections" className="mt-6 flex flex-wrap gap-2 border-b border-[#ded8c5] pb-5">
   <Link href="/staff/review/banks" aria-current={institutions?'page':undefined} className={tab(institutions)}>Institutional profiles</Link>
   <Link href="/staff/review/banks/services" aria-current={!institutions?'page':undefined} className={tab(!institutions)}>Banking services & offers</Link>
  </nav>
  {result&&<p role="status" className="mt-5 rounded-lg border border-[#ded8c5] bg-white p-4 text-sm font-medium">{result==='saved'?'Decision saved.':result==='stale'?'Record changed or is no longer eligible. Review again.':result==='invalid'?'Check the evidence note and required confirmations.':'Unable to save the decision. Try again.'}</p>}
  {count===null?<p role="alert" className="mt-6 rounded-xl border border-[#ded8c5] bg-white p-5 text-sm">Unable to load the review queue. Please reload and try again.</p>:count===0?<div className="mt-6 rounded-xl border border-[#ded8c5] bg-white p-6 sm:p-8"><h2 className="text-lg font-semibold">{institutions?'No bank registrations yet.':'No banking service submissions yet.'}</h2><p className="mt-2 text-sm leading-6 text-[#555]">{institutions?'Bank registration requests will appear here for staff review before publication.':'Service offers submitted by Verified or Pro Verified institutions will appear here for staff review.'}</p><Link href={institutions?'/pt/bancos':'/staff/review/banks'} className="mt-4 inline-block text-sm font-semibold text-emerald-800 underline underline-offset-4">{institutions?'View bank directory':'Review institutional profiles'}</Link></div>:<><p className="mt-5 text-sm text-[#555]">{count} {institutions?'institutional record(s)':'service submission(s)'}</p><div className="mt-4 grid min-w-0 gap-4">{children}</div></>}
 </section></div>;
}
