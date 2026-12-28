import BankReviewShell from '@/components/BankReviewShell';
import {redirect} from 'next/navigation';
import {staffAuthorized} from '@/lib/staff-auth';
import {bankReviewQueue} from '@/lib/bank-institutions-v1';
import {reviewBankInstitution} from './actions';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{result?:string}>}){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const {result}=await searchParams;let rows:Awaited<ReturnType<typeof bankReviewQueue>>|null=null;try{rows=await bankReviewQueue();}catch{}
 return <BankReviewShell section="institutions" count={rows?.length??null} result={result}>{rows?.map(row=>{
 const decisions=row.status==='pending'?['publish','reject']:row.status==='rejected'||row.status==='suspended'?['reopen']:row.request==='verified'?['verify','decline','suspend']:row.request==='pro'?['pro','decline','suspend']:['suspend'];
 return <article key={row.id} className="min-w-0 rounded-xl border border-[#ded8c5] bg-white p-4 sm:p-6"><h2 className="break-words text-xl font-semibold">{row.legal_name}</h2><p className="mt-2 font-semibold">{row.status} {row.request&&'· Requested: '+row.request}</p><dl className="mt-4 grid min-w-0 gap-3 text-sm sm:grid-cols-2">{Object.entries(row).filter(([k])=>!['id','legal_name','version','status','request'].includes(k)).map(([k,v])=><div key={k} className="min-w-0 [overflow-wrap:anywhere]"><dt className="font-semibold">{k.replaceAll('_',' ')}</dt><dd className="whitespace-pre-wrap">{v}</dd></div>)}</dl>
 <form action={reviewBankInstitution} className="mt-5 space-y-3 border-t pt-4"><input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="version" value={row.version??''}/><label className="block">Private decision and evidence note<textarea required name="note" minLength={20} maxLength={2000} rows={3} className="mt-2 block w-full min-w-0 rounded-lg border border-[#ded8c5] p-3"/></label>
 {decisions.some(d=>['publish','verify','pro'].includes(d))&&<>{[['licence_checked','Current licence and institution identity checked against official regulator records.'],['authority_checked','Representative authority independently confirmed.'],['website_checked','Official website and institutional contacts independently confirmed.']].map(([k,v])=><label key={k} className="flex items-start gap-2 text-sm leading-6"><input type="checkbox" className="mt-1 shrink-0" name={k}/>{v}</label>)}</>}
 <label className="flex items-start gap-2 text-sm leading-6"><input required type="checkbox" className="mt-1 shrink-0" name="confirm"/>Confirm this decision and, for publication, permission to publish institutional details.</label><div className="flex flex-wrap gap-2">{decisions.map(d=><button key={d} name="decision" value={d} className="min-h-11 rounded-lg border border-[#b18a23] px-4 py-2 font-semibold text-[#76570f] hover:bg-[#fffaf0]">{({publish:'Publish Basic',reject:'Reject',verify:'Approve Verified',pro:'Approve Pro Verified',decline:'Decline request',suspend:'Suspend public profile',reopen:'Reopen review'} as Record<string,string>)[d]}</button>)}</div></form></article>;
 })}</BankReviewShell>;
}
