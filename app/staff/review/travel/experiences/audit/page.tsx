import Link from 'next/link';
import {redirect} from 'next/navigation';
import {staffAuthorized} from '@/lib/staff-auth';
import {travelAuditAuthorized,travelInvestigationAudit} from '@/lib/travel-investigation-audit';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page(){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const back=<Link href="/staff/review/travel/experiences">← Travel experience reports</Link>;
 try{
 if(!await travelAuditAuthorized())return <main className="page-rail py-12">{back}<h1 className="mt-4 text-2xl font-semibold">Investigation audit history</h1><p className="mt-3">An individually authorised audit account is required.</p></main>;
 const rows=await travelInvestigationAudit();
 return <main className="page-rail py-12">{back}<h1 className="mt-4 text-3xl font-semibold">Investigation audit history</h1><p className="mt-3">Read-only record of authorised access attempts recorded before conversation retrieval. A record does not prove that messages were successfully displayed or that a complaint was substantiated. Latest {rows.length} records (maximum 200). No conversation content is included.</p>{!rows.length&&<p className="mt-4">No investigation access recorded.</p>}{rows.map(row=><article key={row.id} className="mt-4 rounded-xl border bg-white p-4 text-[#222]"><p className="font-semibold">{row.created_at} UTC</p><p className="break-all">Audit reference: {row.id}</p><p className="break-all">Travel request: {row.order_id}</p><p className="break-all">Investigator account: {row.investigator_id}</p><p className="mt-2 font-semibold">Documented reason</p><p className="whitespace-pre-wrap break-words">{row.reason}</p></article>)}</main>;
 }catch{return <main className="page-rail py-12">{back}<p className="mt-4">Audit history temporarily unavailable.</p></main>;}
}
