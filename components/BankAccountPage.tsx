import {auth} from '@clerk/nextjs/server';
import {ClerkProvider,SignIn} from '@clerk/nextjs';
import {ptPT,enGB} from '@clerk/localizations';
import {accountsConfigured} from '@/lib/account-auth';
import {ownerBank} from '@/lib/bank-institutions';
import AccountUnavailable from '@/components/AccountUnavailable';
import BankRegistration from '@/components/BankRegistration';
export default async function BankAccountPage({language}:{language:'pt'|'en'}){
 const pt=language==='pt',destination=pt?'/pt/bancos/registar':'/en/banks/register';
 if(!accountsConfigured())return <AccountUnavailable language={language}/>;
 const {userId}=await auth();
 if(!userId)return <ClerkProvider localization={pt?ptPT:enGB} signInForceRedirectUrl={destination} signUpForceRedirectUrl={destination} signUpUrl={pt?'/pt/registar':'/en/signup'}><section className="page-rail flex justify-center py-12"><SignIn routing="hash"/></section></ClerkProvider>;
 try{return <BankRegistration language={language} bank={await ownerBank(userId)}/>;}catch{return <p className="page-rail py-12">{pt?'Registo temporariamente indisponível.':'Registration temporarily unavailable.'}</p>;}
}
