import Link from 'next/link';
import {notFound} from 'next/navigation';
import {publicBank} from '@/lib/bank-institutions';
import {officialUrl} from '@/lib/bank-profile-policy';
export default async function BankInstitutionProfile({id,language}:{id:string;language:'pt'|'en'}){
 const pt=language==='pt',base=pt?'/pt/bancos':'/en/banks';let bank;
 try{bank=await publicBank(id);}catch{return <p className="page-rail py-12">{pt?'Perfil temporariamente indisponível.':'Profile temporarily unavailable.'}</p>;}
 if(!bank)notFound();
 const website=bank.website&&officialUrl(bank.website);
 return <section className="page-rail py-12 bg-white text-[#242424]"><Link href={base} className="font-medium text-emerald-800">{pt?'← Bancos':'← Banks'}</Link><div className="mt-6 rounded-xl border border-[#ded8c5] p-6"><p className="text-sm font-semibold text-[#92751d]">{bank.pro_at?(pt?'Pro Verificado':'Pro Verified'):bank.verified_at?(pt?'Identidade institucional verificada':'Institutional identity verified'):(pt?'Basic · Verificação completa pendente':'Basic · Full verification pending')}</p><h1 className="mt-2 text-3xl font-semibold">{bank.legal_name}</h1><p className="mt-2">{bank.city}, {bank.country}</p>{bank.verified_at&&<div className="mt-5 border-t pt-4"><p>{pt?'Autoridade supervisora':'Regulator'}: {bank.regulator}</p><p>{pt?'Referência de autorização':'Licence reference'}: {bank.licence}</p>{website&&<a href={website} rel="noopener noreferrer" target="_blank" className="mt-3 inline-block font-semibold text-emerald-800 underline">{pt?'Website oficial':'Official website'}</a>}</div>}<h2 className="mt-6 font-semibold">{pt?'Serviços bancários':'Banking services'}</h2><p className="mt-2 text-sm">{pt?'Publicação de serviços em preparação. A verificação institucional não constitui recomendação nem aprovação de produtos financeiros.':'Service publishing is in development. Institutional verification is not an endorsement or approval of financial products.'}</p></div></section>;
}
