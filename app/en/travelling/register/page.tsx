import TravelRegistration from '@/components/TravelRegistration';
import PilotAccountPage from '@/components/PilotAccountPage';
import AccountUnavailable from '@/components/AccountUnavailable';
import { accountsConfigured } from '@/lib/account-auth';
import { auth } from '@clerk/nextjs/server';
export const dynamic='force-dynamic';
export const metadata={robots:{index:false,follow:false}};
export default async function Page(){
 if(!accountsConfigured())return <AccountUnavailable language="en" />;
 const {userId}=await auth();
 if(!userId)return <PilotAccountPage language="en" mode="sign-in" travelRegistration />;
 return <TravelRegistration language="en" />;
}
