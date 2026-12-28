import Link from 'next/link';
import {redirect} from 'next/navigation';
import {staffAuthorized} from '@/lib/staff-auth';
import {bankReviewQueue} from '@/lib/bank-institutions-v1';
import {reviewBankInstitution} from './actions';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{result?:string}>}){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const {result}=await searchParams;let rows;try{rows=await bankReviewQueue();}catch{return <section className="page-rail py-12">Bank review unavailable. <Link href="/staff/review">Staff review</Link></section>;}
 return <section className="page-rail py-12 bg-white text-[#222]"><Link href="/staff/review">← Staff review</Link><h1 className="mt-4 text-3xl font-semibold">Bank institutional review</h1><p className="mt-3">Private evidence review. Check current banking authorisation and representative authority independently. Institutional verification is not product approval.</p>{result&&<p role="status" className="mt-3">{result==='saved'?'Decision saved.':result==='stale'?'Record changed. Review again.':'Decision not saved. Check evidence and confirmation.'}</p>}{!rows.length&&<p className="mt-6">No bank registrations yet.</p>}{rows.map(row=>{
 const decisions=row.status==='pending'?['publish','reject']:row.status==='rejected'||row.status==='suspended'?['reopen']:row.request==='verified'?['verify','decline','suspend']:row.request==='pro'?['pro','decline','suspend']:['suspend'];
 return <article key={row.id} className="mt-6 rounded-xl border border-[#ded8c5] p-6"><h2 className="text-xl font-semibold">{row.legal_name}</h2><p className="mt-2 font-semibold">{row.status} {row.request&&'· Requested: '+row.request}</p><dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">{Object.entries(row).filter(([k])=>!['id','legal_name','version','status','request'].includes(k)).map(([k,v])=><div key={k} className="break-words"><dt className="font-semibold">{k.replaceAll('_',' ')}</dt><dd>{v}</dd></div>)}</dl>
 <form action={reviewBankInstitution} className="mt-5 space-y-3 border-t pt-4"><input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="version" value={row.version??''}/><label className="block">Private decision and evidence note<textarea required name="note" minLength={20} maxLength={2000} className="mt-1 block w-full rounded border p-3"/></label>
 {decisions.some(d=>['publish','verify','pro'].includes(d))&&<>{[['licence_checked','Current licence and institution identity checked against official regulator records.'],['authority_checked','Representative authority independently confirmed.'],['website_checked','Official website and institutional contacts independently confirmed.']].map(([k,v])=><label key={k} className="flex gap-2 text-sm"><input type="checkbox" name={k}/>{v}</label>)}</>}
 <label className="flex gap-2 text-sm"><input required type="checkbox" name="confirm"/>Confirm this decision and, for publication, permission to publish institutional details.</label><div className="flex flex-wrap gap-2">{decisions.map(d=><button key={d} name="decision" value={d} className="rounded-lg border border-[#b18a23] px-4 py-2 font-semibold">{({publish:'Publish Basic',reject:'Reject',verify:'Approve Verified',pro:'Approve Pro Verified',decline:'Decline request',suspend:'Suspend public profile',reopen:'Reopen review'} as Record<string,string>)[d]}</button>)}</div></form></article>;
 })}</section>;
}
