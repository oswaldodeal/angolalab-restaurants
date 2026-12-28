import BankFollow from './BankFollow';
import BankServiceCards from './BankServiceCards';
import {publicBankServices} from '@/lib/bank-services-v1';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {publishedBank} from '@/lib/bank-institutions-v1';
import {bankWebsite} from '@/lib/bank-institution-policy';
import {COUNTRIES,CITIES} from '@/lib/store';
export default async function BankPublicProfile({language,id}:{language:'pt'|'en';id:string}){
 const pt=language==='pt',base=pt?'/pt/bancos':'/en/banks';let bank;
 try{bank=await publishedBank(id);}catch{return <section className="page-rail py-12">{pt?'Perfil temporariamente indisponível.':'Profile temporarily unavailable.'}</section>;}
 if(!bank)notFound();
 let services:Record<string,string|null>[]=[];let unavailable=false;try{services=await publicBankServices(id);}catch{unavailable=true;}
 const website=bank.website&&bankWebsite(bank.website);
 return <section className="page-rail py-12 bg-white text-[#222]"><Link href={base} className="font-semibold text-emerald-800">{pt?'← Bancos':'← Banks'}</Link><article className="mt-6 rounded-xl border border-[#ded8c5] p-6"><p className="text-sm font-semibold text-[#987515]">{bank.status==='pro'?(pt?'Pro Verificado':'Pro Verified'):bank.status==='verified'?(pt?'Identidade institucional verificada':'Institutional identity verified'):(pt?'Basic · Verificação completa pendente':'Basic · Full verification pending')}</p><h1 className="mt-2 text-3xl font-semibold">{bank.legal_name}</h1><p className="mt-2">{CITIES.find(c=>c.id===bank.city)?.[language]}, {COUNTRIES.find(c=>c.id===bank.country)?.[language]}</p>{website&&<a className="mt-4 inline-block font-semibold text-emerald-800 underline" href={website} rel="noopener noreferrer" target="_blank">{pt?'Website oficial':'Official website'}</a>}{(bank.status==='verified'||bank.status==='pro')&&<div className="mt-5 border-t pt-4"><BankFollow id={id} language={language}/></div>}</article><BankServiceCards language={language} rows={services} unavailable={unavailable}/></section>;
}
