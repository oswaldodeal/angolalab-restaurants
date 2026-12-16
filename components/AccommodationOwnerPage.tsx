import 'server-only';
import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { redirect, notFound } from 'next/navigation';
import { accountsConfigured } from '@/lib/account-auth';
import { ownerAccommodationProfile } from '@/lib/accommodations';
import AccountUnavailable from './AccountUnavailable';
import AccommodationProfileEditor from './AccommodationProfileEditor';

export default async function AccommodationOwnerPage({id,language}:{id:string;language:'pt'|'en'}) {
  const pt=language==='pt',base=pt?'/pt/alojamentos':'/en/accommodation';
  const list=pt?base+'/registar':base+'/register';
  if(!accountsConfigured())return <AccountUnavailable language={language}/>;
  const {userId}=await auth();
  if(!userId)redirect((pt?'/pt/entrar':'/en/signin')+'?accommodationRegistration=1');
  let row;
  try{row=await ownerAccommodationProfile(id,userId);}catch{return <section className="page-rail py-12"><p>{pt?'Perfil temporariamente indisponível.':'Profile temporarily unavailable.'}</p><Link href={list}>{pt?'Os meus alojamentos':'My accommodation'}</Link></section>;}
  if(!row)notFound();
  return <div className="min-h-screen bg-[#f3f2ef] text-[#222]"><section className="page-rail py-10">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <Link href={list} className="font-semibold text-emerald-800 hover:underline">{pt?'← Os meus alojamentos':'← My accommodation'}</Link>
      <Link href={base+'/'+id} className="font-semibold text-[#75570d] underline">{pt?'Ver perfil público':'View public profile'} →</Link>
    </div>
    <div className="mt-6 flex flex-wrap items-start justify-between gap-4 border-b-[3px] border-[#D2AC37] pb-5">
      <div><h1 className="break-words text-3xl font-semibold">{row.accommodation_name}</h1><p className="mt-2 text-[#555]">{pt?'Gerir alojamento':'Manage accommodation'}</p></div>
      <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#75570d]">{pt?'Perfil Básico':'Basic profile'}</span>
    </div>
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(270px,1fr)]">
      <AccommodationProfileEditor row={row} language={language}/>
      <aside className="self-start rounded-xl border border-[#ded8c5] bg-[#fffdf8] p-5">
        <h2 className="font-semibold">{pt?'Inteligência Turística':'Tourism Intelligence'}</h2>
        <p className="mt-3 text-sm text-[#555]">{pt?'As informações neste formulário são fornecidas pelo alojamento. Os resultados de investigação independente são geridos exclusivamente pela equipa AngolaLab.':'Information in this form is supplied by the property. Independent research outcomes are managed exclusively by AngolaLab staff.'}</p>
        {row.profile_updated_at&&<p className="mt-4 text-sm text-[#555]">{pt?'Última actualização do perfil':'Last profile update'}: {row.profile_updated_at.slice(0,10)}</p>}
      </aside>
    </div>
  </section></div>;
}
