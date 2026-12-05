import Link from 'next/link';
import { redirect } from 'next/navigation';
import { staffAuthorized } from '@/lib/staff-auth';
import { studies } from '@/lib/it-research';
import { saveResearch, decideResearch } from './actions';
export const dynamic='force-dynamic';
export const metadata={title:'IT Intelligence Research | Staff',robots:{index:false,follow:false}};
export default async function ResearchAdmin({searchParams}:{searchParams:Promise<{result?:string}>}) {
  if(!await staffAuthorized()) redirect('/staff/review/login');
  const {result}=await searchParams;
  const items=await studies(false).catch(()=>null);
  const field='mt-1 block w-full rounded-lg border border-[#ded8c5] p-2';
  const button='rounded-lg bg-[#252a32] px-4 py-2 font-semibold text-white';
  return <section className="mx-auto max-w-5xl bg-white px-5 py-12 text-[#222]">
    <Link href="/staff/review/fpp" className="text-emerald-800 underline">Back to FPP admin</Link>
    <h1 className="mt-5 text-3xl font-semibold">IT Intelligence Research</h1>
    <p className="mt-3">Official editorial research. Commercial subscriptions do not influence conclusions.</p>
    {result&&<p role="status" className="mt-4">{result==='saved'?'Decision saved.':result==='invalid'?'Complete all fields within their limits.':'Unable to save the decision.'}</p>}
    {items===null?<p role="alert" className="mt-4">Research storage unavailable.</p>:<>
    <form action={saveResearch} className="mt-6 space-y-4 rounded-xl border border-[#ded8c5] p-5">
      <h2 className="text-xl font-semibold">New case study</h2>
      {(['en','pt'] as const).map(lang=><div key={lang} className="space-y-3"><label className="block">Title ({lang.toUpperCase()})<input required name={'title_'+lang} maxLength={250} className={field}/></label><label className="block">Evidence, analysis and conclusion ({lang.toUpperCase()})<textarea required name={'body_'+lang} maxLength={20000} rows={7} className={field}/></label></div>)}
      <label className="block">References and evidence sources<textarea required name="sources" maxLength={20000} rows={4} className={field}/></label>
      <button className={button}>Save draft</button>
    </form>
    {items.map(s=><article key={s.id} className="mt-4 rounded-xl border border-[#ded8c5] p-5"><p className="text-sm">{s.status}</p><h2 className="font-semibold">{s.title_en} / {s.title_pt}</h2><details className="mt-2"><summary>Review full research</summary><p className="whitespace-pre-wrap break-words">{s.body_en}</p><p className="mt-3 whitespace-pre-wrap break-words">{s.body_pt}</p><p className="mt-3 whitespace-pre-wrap break-words">{s.sources}</p></details>{s.status!=='withdrawn'&&<form action={decideResearch} className="mt-4"><input type="hidden" name="id" value={s.id}/><button className={button} name="decision" value={s.status==='draft'?'publish':'withdraw'}>{s.status==='draft'?'Publish official research':'Withdraw research'}</button></form>}</article>)}
    </>}
  </section>;
}
