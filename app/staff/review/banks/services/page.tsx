import BankReviewShell from '@/components/BankReviewShell';
import {redirect} from 'next/navigation';
import {staffAuthorized} from '@/lib/staff-auth';
import {staffBankServices} from '@/lib/bank-services-v1';
import {reviewBankService} from './actions';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page({searchParams}:{searchParams:Promise<{result?:string}>}){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const {result}=await searchParams;let rows:Awaited<ReturnType<typeof staffBankServices>>|null=null;try{rows=await staffBankServices();}catch{}
 return <BankReviewShell section="services" count={rows?.length??null} result={result}>{rows?.map(row=><article key={row.id} className="min-w-0 rounded-xl border border-[#ded8c5] bg-white p-4 sm:p-6"><h2 className="break-words text-xl font-semibold">{row.title} · {row.legal_name}</h2><p className="mt-2 font-semibold">{row.status} · Bank: {row.bank_status}</p><dl className="mt-4 grid min-w-0 gap-3 text-sm sm:grid-cols-2">{Object.entries(row).filter(([k])=>!['id','bank_id','title','legal_name','version','status','bank_status'].includes(k)).map(([k,v])=><div key={k} className="min-w-0 [overflow-wrap:anywhere]"><dt className="font-semibold">{k.replaceAll('_',' ')}</dt><dd className="whitespace-pre-wrap">{v}</dd></div>)}</dl>
 {['pending','approved'].includes(row.status??'')&&<form action={reviewBankService} className="mt-5 space-y-3 border-t pt-4"><input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="version" value={row.version??''}/><label className="block">Private decision and evidence note<textarea required name="note" minLength={20} maxLength={2000} rows={3} className="mt-2 block w-full min-w-0 rounded-lg border border-[#ded8c5] p-3"/></label>
 {row.status==='pending'&&<>{[['source_checked','Official bank source and current offer independently checked.'],['terms_checked','Specific benefit, full fees, eligibility, dates and limitations checked for clarity and accuracy.'],['promotion_checked','Applicable advertising review requirements and bank permission to publish considered; no misleading claims.']].map(([k,v])=><label key={k} className="flex items-start gap-2 text-sm leading-6"><input type="checkbox" className="mt-1 shrink-0" name={k}/>{v}</label>)}</>}
 <label className="flex items-start gap-2 text-sm leading-6"><input required type="checkbox" className="mt-1 shrink-0" name="confirm"/>Confirm decision.</label><div className="flex gap-2 flex-wrap">{(row.status==='pending'?['approve','reject']:['revoke']).map(d=><button key={d} name="decision" value={d} className="min-h-11 rounded-lg border border-[#b18a23] px-4 py-2 font-semibold text-[#76570f] hover:bg-[#fffaf0]">{d==='approve'?'Approve publication':d==='reject'?'Reject':'Revoke publication'}</button>)}</div></form>}</article> )}</BankReviewShell>;
}
