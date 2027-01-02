import {industryPublisherChoices,ownedIndustryPublisherSettings} from '@/lib/industry-publisher';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { accountsConfigured } from '@/lib/account-auth';
import AccountUnavailable from '@/components/AccountUnavailable';
import OwnerProduction from '@/components/OwnerProduction';
import { ownerProducts } from '@/lib/industry-products';
import ProducerRegistration from '@/components/ProducerRegistration';
import { ownerProducers } from '@/lib/industry-producers';
import type { IndustryLanguage } from '@/lib/industry-sectors';

export default async function ProducerRegistrationPage({language,result}:{language:IndustryLanguage;result?:string}) {
  if (!accountsConfigured()) return <AccountUnavailable language={language}/>;
  const {userId}=await auth();
  if(!userId) redirect((language==='pt'?'/pt/entrar':'/en/signin')+'?industryRegistration=1');
  let rows:Awaited<ReturnType<typeof ownerProducers>>=[];
  let loadFailed=false;
  try { rows=await ownerProducers(userId); } catch { loadFailed=true; }
  let products:Awaited<ReturnType<typeof ownerProducts>>=[];
  let productsFailed=loadFailed;
  try { products=await ownerProducts(userId); } catch { productsFailed=true; }
  const [publisherChoices,publisherSettings]=await Promise.all([industryPublisherChoices(userId).catch(()=>[]),ownedIndustryPublisherSettings(userId).catch(()=>[])]);
  return <ProducerRegistration publisherChoices={publisherChoices} publisherSettings={Object.fromEntries(publisherSettings.map(r=>[r.producer_id,r.publisher_key]))} language={language} rows={rows} loadFailed={loadFailed} requestResult={result}><OwnerProduction language={language} producers={rows} products={products} failed={productsFailed}/></ProducerRegistration>;
}
