import { ClerkProvider } from '@clerk/nextjs';
import { ptPT } from '@clerk/localizations';
import TravelRegistration from '@/components/TravelRegistration';
import PilotAccountPage from '@/components/PilotAccountPage';
import AccountUnavailable from '@/components/AccountUnavailable';
import { accountsConfigured } from '@/lib/account-auth';
import { auth } from '@clerk/nextjs/server';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page(){
 if(!accountsConfigured())return <AccountUnavailable language="pt" />;
 const {userId}=await auth();
 if(!userId)return <PilotAccountPage language="pt" mode="sign-in" travelRegistration />;
 return <ClerkProvider localization={ptPT}><TravelRegistration language="pt" /></ClerkProvider>;
}
