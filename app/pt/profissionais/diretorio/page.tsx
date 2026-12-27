import {connectionSuggestions} from '@/lib/connection-suggestions';
import {directoryRelationships} from '@/lib/directory-relationships';
import FppDirectory from '@/components/FppDirectory';
import { accountsConfigured } from '@/lib/account-auth';
import { getFppDirectory } from '@/lib/fpp-community';

export const metadata = { robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Page() {
  const profiles = accountsConfigured() ? await getFppDirectory().catch(() => null) : null;
  const relationships=accountsConfigured()?await directoryRelationships().catch(()=>({signedIn:false,actors:[],available:false})):undefined;
  return <FppDirectory language="pt" profiles={profiles} relationships={relationships} suggestions={relationships?.signedIn?await connectionSuggestions().catch(()=>undefined):undefined} />;
}
