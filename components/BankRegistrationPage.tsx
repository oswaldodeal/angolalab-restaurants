import Link from 'next/link';
import {auth} from '@clerk/nextjs/server';
import {redirect} from 'next/navigation';
import {accountsConfigured} from '@/lib/account-auth';
import {myBank} from '@/lib/bank-institutions-v1';
import BankServiceOwner from './BankServiceOwner';
import BankRegistrationForm from './BankRegistrationForm';
import {requestBankTier} from '@/app/bank-institution/actions';
import {COUNTRIES,CITIES} from '@/lib/store';
export default async function BankRegistrationPage({language,result,serviceResult}:{language:'pt'|'en';result?:string;serviceResult?:string}){
 const pt=language==='pt',base=pt?'/pt/bancos':'/en/banks';
 const panel=(message:string)=><section className="page-rail py-12 text-[#222] bg-white"><Link href={base} className="text-emerald-800">{pt?'← Bancos':'← Banks'}</Link><p className="mt-6">{message}</p></section>;
 if(!accountsConfigured())return panel(pt?'O registo bancário está temporariamente indisponível.':'Bank registration is temporarily unavailable.');
 const {userId}=await auth();
 if(!userId)redirect((pt?'/pt/entrar':'/en/signin')+'?bankRegistration=1');
 let bank;try{bank=await myBank(userId);}catch{return panel(pt?'Não foi possível carregar o registo. Tente novamente.':'Unable to load registration. Please try again.');}
 const status=bank?.status;
 const published=status==='basic'||status==='verified'||status==='pro';
 const labels:Record<string,string>={pending:pt?'Aguarda análise da equipa AngolaLab':'Awaiting AngolaLab staff review',basic:'Basic',verified:pt?'Verificado':'Verified',pro:pt?'Pro Verificado':'Pro Verified',rejected:pt?'Não aprovado':'Not approved',suspended:pt?'Suspenso':'Suspended'};
 return <section className="page-rail py-12 bg-white text-[#222]"><Link href={base} className="font-semibold text-emerald-800">{pt?'← Bancos':'← Banks'}</Link><h1 className="mt-6 text-3xl font-semibold">{pt?'O meu banco':'My bank'}</h1>
 {result&&<p role="status" className="mt-4 rounded-lg border p-3">{result==='saved'?(pt?'Pedido guardado.':'Request saved.'):(pt?'Não foi possível guardar. Verifique os dados e o estado da conta.':'Unable to save. Check the details and account status.')}</p>}
 {bank?<article className="mt-6 max-w-2xl rounded-xl border border-[#ded8c5] p-6"><h2 className="text-xl font-semibold">{bank.legal_name}</h2><p>{CITIES.find(c=>c.id===bank.city)?.[language]}, {COUNTRIES.find(c=>c.id===bank.country)?.[language]}</p><p className="mt-3 font-semibold text-[#987515]">{labels[status??'']}</p>{published&&<Link className="mt-3 block text-emerald-800 underline" href={base+'/'+bank.id}>{pt?'Ver perfil público':'View public profile'}</Link>}{bank.request?<p className="mt-4">{pt?'Pedido a aguardar análise.':'Request awaiting review.'}</p>:(status==='basic'||status==='verified')&&<form action={requestBankTier} className="mt-4"><input type="hidden" name="lang" value={language}/><input type="hidden" name="tier" value={status==='basic'?'verified':'pro'}/><button className="rounded-lg bg-emerald-800 px-4 py-3 text-white">{status==='basic'?(pt?'Pedir verificação':'Request verification'):(pt?'Pedir Pro Verificado':'Request Pro Verified')}</button></form>}<p className="mt-4 text-sm text-[#555]">{pt?'Para corrigir os dados institucionais, contacte a equipa AngolaLab.':'To correct institutional details, contact AngolaLab staff.'}</p></article>:<BankRegistrationForm language={language}/>}{bank&&<BankServiceOwner language={language} userId={userId} eligible={status==='verified'||status==='pro'} result={serviceResult}/>}</section>;
}
