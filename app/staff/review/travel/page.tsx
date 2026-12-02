import Link from 'next/link';
import { redirect } from 'next/navigation';
import { staffAuthorized } from '@/lib/staff-auth';
import { travelSubmissions } from '@/lib/travel-agencies';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page(){if(!await staffAuthorized())redirect('/staff/review/login');let rows;try{rows=await travelSubmissions();}catch{return <main className="page-rail py-12">Unable to load travel submissions. <Link href="/staff/review">Staff Review</Link></main>;}return <main className="page-rail py-12"><Link href="/staff/review">← Staff Review</Link><h1 className="mt-4 text-3xl font-semibold">Travel agency submissions</h1><p className="mt-3">Private review queue · {rows.length} latest submissions. Publication and upgrades are not enabled yet.</p>{rows.length===0&&<p className="mt-4">No travel agency submissions yet.</p>}{rows.map(row=><article key={row.id} className="mt-4 rounded-xl border border-[#ded8c5] bg-white p-5 text-[#222]"><h2 className="font-bold">{row.agency_name}</h2>{Object.entries(row).filter(([key])=>key!=='id'&&key!=='agency_name').map(([key,value])=><p key={key}>{key}: {value}</p>)}</article>)}</main>;}
