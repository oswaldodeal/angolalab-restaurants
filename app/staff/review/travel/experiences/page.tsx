import TravelInvestigation from '@/components/TravelInvestigation';
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {staffAuthorized} from '@/lib/staff-auth';
import {staffTravelExperiences} from '@/lib/travel-experiences';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page(){
 if(!await staffAuthorized())redirect('/staff/review/login');
 try{const rows=await staffTravelExperiences();return <main className="page-rail py-12"><Link href="/staff/review/travel">← Travel agency review</Link><h1 className="mt-4 text-3xl font-semibold">Travel experience reports</h1><Link className="mt-3 inline-block underline" href="/staff/review/travel/experiences/audit">Investigation audit history</Link><p className="mt-3">Private customer self-reports, not independently verified findings. No private messages are included. Latest {rows.length} reports.</p>{rows.map(row=><article key={row.order_id} className="mt-4 rounded-xl border bg-white p-4 text-[#222]"><h2 className="font-semibold">{row.agency_name}</h2><p>Request: {row.order_id}</p><p>Request status: {row.request_status}</p><p>Departure: {row.departure_date}</p><p>Reported outcome: {row.outcome}</p><p className="whitespace-pre-wrap break-words">{row.feedback}</p><p>{row.created_at} UTC</p>{row.order_id&&<TravelInvestigation order={row.order_id}/>}</article>)}</main>;}catch{return <main className="page-rail py-12">Reports temporarily unavailable. <Link href="/staff/review/travel">Travel agency review</Link></main>;}
}
