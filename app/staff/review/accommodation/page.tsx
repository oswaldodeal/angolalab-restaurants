import Link from 'next/link';
import { redirect } from 'next/navigation';
import { staffAuthorized } from '@/lib/staff-auth';
import { staffAccommodations } from '@/lib/accommodations';
export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false } };

export default async function Page() {
  if (!await staffAuthorized()) redirect('/staff/review/login');
  let rows;
  try { rows = await staffAccommodations(); }
  catch { return <section className="page-rail py-12"><Link href="/staff/review">← Staff Review</Link><p className="mt-4">Unable to load accommodation registrations.</p></section>; }
  return <section className="page-rail py-12 text-[#222]">
    <Link href="/staff/review" className="font-semibold text-emerald-800">← Staff Review</Link>
    <h1 className="mt-4 text-3xl font-semibold">Accommodation registrations</h1>
    <p className="mt-3">Private registration queue · {rows.length} latest submissions. Publication and verification will be enabled in the next stage.</p>
    {rows.length===0 && <p className="mt-4">No accommodation registrations yet.</p>}
    {rows.map(row=><article key={row.id} className="mt-4 rounded-xl border border-[#ded8c5] bg-white p-5">
      <h2 className="font-bold">{row.accommodation_name}</h2>
      <dl className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-2">{Object.entries(row).filter(([key])=>key!=='accommodation_name').map(([key,value])=><div key={key} className="min-w-0"><dt className="text-sm font-semibold">{key.replaceAll('_',' ')}</dt><dd className="break-words text-sm">{value}</dd></div>)}</dl>
    </article>)}
  </section>;
}
