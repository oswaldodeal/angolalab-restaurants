import Link from 'next/link';
import { redirect } from 'next/navigation';
import { staffAuthorized } from '@/lib/staff-auth';
import { privateDemandSummary } from '@/lib/meacha-demand';
import { demandItems } from '@/lib/meacha-demand-rules';
import { CITIES } from '@/lib/store';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function DemandReview(){
 if(!await staffAuthorized())redirect('/staff/review/login');
 let rows;try{rows=await privateDemandSummary();}catch{rows=null;}
 return <main className="page-rail py-10"><Link href="/staff/review" className="font-semibold underline">← Staff Review</Link><h1 className="mt-5 text-3xl font-semibold">MeAcha Plus · MP01</h1><p className="mt-3">Private demand observations — last 30 days. Unvalidated signals, not market demand estimates. Counts are distinct accounts per item, location and signal type.</p><section className="mt-6 space-y-3">{rows===null?<p>Temporarily unavailable.</p>:rows.length===0?<p>No recorded demand signals yet.</p>:rows.map(row=><article key={[row.item_id,row.country,row.city,row.signal_kind].join(':')} className="rounded-lg border border-[#ded8c5] bg-white p-5 text-[#222]"><h2 className="font-semibold">{demandItems.find(i=>i.id===row.item_id)?.en??row.item_id} · {CITIES.find(c=>c.id===row.city&&c.country===row.country)?.en??row.city}, {row.country}</h2><p>{row.signal_kind==='catalogue_gap'?'Catalogue coverage gap (not confirmed no-match)':'No matching offer in checked catalogue'}</p><p className="mt-2 text-sm">{row.customers} distinct account(s) · {row.posts} post(s)</p></article>)}</section></main>;
}
