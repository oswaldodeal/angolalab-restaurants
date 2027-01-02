import IndustryRecruitmentInbox from './IndustryRecruitmentInbox';
import {industryRecruitmentReferral} from '@/lib/industry-recruitment-path';
import AccommodationRecruitmentInbox from './AccommodationRecruitmentInbox';
import {accommodationRecruitmentReferral} from '@/lib/accommodation-recruitment';
import TravelRecruitmentInbox from '@/components/TravelRecruitmentInbox';
import RecruitmentInbox from '@/components/RecruitmentInbox';
import FollowedBanks from './FollowedBanks';
import FollowedTravelAgencies from './FollowedTravelAgencies';
import CustomerTravelOrders from '@/components/CustomerTravelOrders';
import OwnerTravelAgencies from '@/components/OwnerTravelAgencies';
import RestaurantOrders from '@/components/RestaurantOrders';
import { withRestaurantReferral } from '@/lib/restaurant-referral';
import AccountProfessionalProfile from '@/components/AccountProfessionalProfile';
import AccountComments from '@/components/AccountComments';
import OwnerRestaurants from '@/components/OwnerRestaurants';
import { ClerkProvider, SignIn, SignOutButton, SignUp } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';
import { enGB, ptPT } from '@clerk/localizations';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import AccountUnavailable from './AccountUnavailable';
import { accountsConfigured } from '@/lib/account-auth';
import MeAchaProfileSwitch from '@/components/MeAchaProfileSwitch';
import { industryRegistrationPath } from '@/lib/industry-sectors';

type Props = {
  language: 'en' | 'pt';
  restaurantId?: string;
  agencyId?: string;
  travelRegistration?: boolean;
  accommodationRegistration?: boolean;
  industryRegistration?: boolean;
  bankRegistration?: boolean;
  bankReturn?: string | string[];
  accountReturn?: boolean;
  findmeReturn?: string | string[];
  accommodationJob?: string | string[];
  producerJob?: string | string[];
  accommodationReturn?: string | string[];
  mode: 'sign-in' | 'sign-up' | 'account';
};

export default async function PilotAccountPage({ language, mode, restaurantId, agencyId, travelRegistration, accommodationRegistration, industryRegistration, bankRegistration, bankReturn, accountReturn, findmeReturn, accommodationReturn, accommodationJob, producerJob }: Props) {
  if (!accountsConfigured()) return <AccountUnavailable language={language} />;

  const pt = language === 'pt';
  const addAgency=(url:string)=>agencyId?url+(url.includes('?')?'&':'?')+'agency='+encodeURIComponent(agencyId):url;
  const raw = typeof findmeReturn === 'string' ? findmeReturn : '';
  const safeQuery = new URLSearchParams(raw);
  const clean = new URLSearchParams({lang:language});
  for (const key of ['city','category']) for (const value of safeQuery.getAll(key)) if (/^[a-zA-Z0-9_-]{1,80}$/.test(value)) clean.append(key,value);
  const returnPath = raw ? '/findme?'+clean.toString() : undefined;
  const withReturn = (url:string) => returnPath ? url+(url.includes('?')?'&':'?')+'findmeReturn='+encodeURIComponent(clean.toString()) : url;
  const withAccommodation = (url:string) => accommodationRegistration ? url+(url.includes('?')?'&':'?')+'accommodationRegistration=1' : url;
  // Accept only a property UUID, never a user-provided redirect URL.
  const propertyId = typeof accommodationReturn === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(accommodationReturn) ? accommodationReturn : undefined;
  const propertyReturn = propertyId ? (pt ? '/pt/alojamentos/' : '/en/accommodation/') + propertyId + '?comments=1#comments' : undefined;
  const withPropertyReturn = (url:string) => propertyId ? url+(url.includes('?')?'&':'?')+'accommodationReturn='+encodeURIComponent(propertyId) : url;
  const jobId=accommodationRecruitmentReferral(accommodationJob);
  const producerJobId=industryRecruitmentReferral(producerJob);
  const withProducerJob=(url:string)=>producerJobId?url+(url.includes('?')?'&':'?')+'producerJob='+encodeURIComponent(producerJobId):url;
  const withJob=(url:string)=>jobId?url+(url.includes('?')?'&':'?')+'accommodationJob='+encodeURIComponent(jobId):url;
  const withIndustry = (url:string) => industryRegistration ? url+(url.includes('?')?'&':'?')+'industryRegistration=1' : url;
  const withAccountReturn = (url:string) => accountReturn ? url+(url.includes('?')?'&':'?')+'accountReturn=1' : url;
  const bankId=typeof bankReturn==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(bankReturn)?bankReturn:undefined;
  const bankProfileReturn=bankId?(pt?'/pt/bancos/':'/en/banks/')+bankId:undefined;
  const withBank=(url:string)=>bankRegistration?url+(url.includes('?')?'&':'?')+'bankRegistration=1':bankId?url+(url.includes('?')?'&':'?')+'bankReturn='+encodeURIComponent(bankId):url;
  const authUrl=(url:string)=>withProducerJob(withBank(withAccountReturn(withIndustry(withJob(withPropertyReturn(withAccommodation(withReturn(addAgency(withRestaurantReferral(url,restaurantId))))))))));
  const signInUrl = authUrl(pt?'/pt/entrar':'/en/signin');
  const signUpUrl = authUrl(pt?'/pt/registar':'/en/signup');
  const accountUrl = withProducerJob(withJob(addAgency(withRestaurantReferral(pt ? '/pt/conta' : '/en/account', restaurantId))))+(producerJobId?'#industry-recruitment':jobId?'#accommodation-recruitment':'');
  const explicitDestination = bankRegistration ? (pt?'/pt/bancos/registar':'/en/banks/register') : industryRegistration ? industryRegistrationPath(language) : accommodationRegistration ? (pt ? '/pt/alojamentos/registar' : '/en/accommodation/register') : travelRegistration ? (pt ? '/pt/viagens/registar' : '/en/travelling/register') : (bankProfileReturn ?? propertyReturn ?? returnPath ?? (accountReturn||restaurantId||agencyId||jobId||producerJobId?accountUrl:undefined));
  const signInDestination = explicitDestination ?? '/findme?lang='+language;
  const signUpDestination = explicitDestination ?? accountUrl;
  const { userId } = await auth();

  if (mode === 'account' && !userId) redirect(signInUrl+(signInUrl.includes('?')?'&':'?')+'accountReturn=1');
  if (mode !== 'account' && userId) redirect(mode==='sign-up'?signUpDestination:signInDestination);

  return (
    <ClerkProvider localization={pt ? ptPT : enGB} signInUrl={signInUrl} signUpUrl={signUpUrl}
      signInForceRedirectUrl={signInDestination} signUpForceRedirectUrl={signUpDestination}>
      <section className="flex min-h-[65vh] justify-center bg-white px-5 py-12 text-[#242424]">
        {mode === 'sign-in' && <SignIn routing="hash" />}
        {mode === 'sign-up' && (
          <div className="flex w-full max-w-md flex-col items-center gap-5">
            <aside aria-labelledby="responsible-use-heading" className="w-full rounded-xl border border-[#ded8c5] bg-[#fffdf8] p-4 text-sm leading-relaxed">
              <h2 id="responsible-use-heading" className="font-semibold">{pt ? 'Usa o AngolaLab com responsabilidade' : 'Use AngolaLab responsibly'}</h2>
              <p className="mt-2">{pt
                ? 'Não faça pedidos falsos, não assedie clientes ou funcionários e não use outra conta para contornar um bloqueio. O uso indevido pode levar ao bloqueio do seu número de telefone verificado e à perda de acesso às funcionalidades que exigem uma conta verificada em toda a AngolaLab, incluindo através de códigos QR já em circulação.'
                : 'Do not place fake orders, harass customers or staff, or use another account to get around a block. Abuse may lead to your verified phone number being blocked and loss of access to features that require a verified account across AngolaLab, including through QR codes already in circulation.'}</p>
            </aside>
            <p className="w-full text-sm">
              {pt ? 'Com a tua conta AngolaLab podes criar um perfil profissional gratuito em A minha conta.'
                : 'With your AngolaLab account, you can create a Free Professional Profile in My account.'}
            </p>
            <SignUp routing="hash" />
          </div>
        )}
        {mode === 'account' && (
          <div className="w-full max-w-4xl self-start rounded-xl border border-[#ded8c5] p-8">
            <h1 className="text-3xl font-semibold">{pt ? 'A sua conta AngolaLab' : 'Your AngolaLab account'}</h1>
            <p className="mt-4">{pt ? 'Sessão iniciada no piloto privado.' : 'You are signed in to the private pilot.'}</p>
            {userId&&producerJobId&&<IndustryRecruitmentInbox language={language} producerId={producerJobId}/>}
            {userId&&<MeAchaProfileSwitch userId={userId} language={language}/>}
            <Link href={'/'+language+'/aeis/investors'} className="mt-5 block rounded-xl border border-[#ded8c5] p-4 font-semibold text-emerald-800">{pt?'Conta de Investidor':'Investors Account'} →</Link>
            <Link href={(pt?'/pt/profissionais/projectos':'/en/professionals/projects')+'?collaboration=open'} className="mt-5 block rounded-xl border border-[#b18d32] bg-[#fffdf8] p-4 hover:bg-[#fbf7ed]"><span className="block font-semibold text-emerald-800">{pt?'Descobre talentos e projectos':'Discover talent and projects'} →</span><span className="mt-1 block text-sm text-[#555]">{pt?'Para empresas e instituições: emprego, investigação e colaboração.':'For businesses and institutions: employment, research and collaboration.'}</span></Link>
            <Link href={pt?'/pt/ia/galeria':'/en/ai/gallery'} className="mt-4 block rounded-xl border border-[#b18d32] bg-white p-4 font-semibold text-emerald-800">{pt?'IA Galeria da AngolaLab':'AngolaLab AI Gallery'} →</Link>
            {userId && <RestaurantOrders userId={userId} language={language} restaurantId={restaurantId} />}
            {userId && <AccountProfessionalProfile userId={userId} language={language} />}
            <Link href={(pt?'/pt/profissionais/projectos':'/en/professionals/projects')+'?view=mine'} className="mt-5 block rounded-xl border border-[#ded8c5] p-4 font-semibold text-emerald-800">{pt?'Os meus projectos':'My projects'} →</Link>
             <Link href={pt?'/pt/conta/colaboracoes':'/en/account/collaborations'} className="mt-5 block rounded-xl border border-[#ded8c5] p-4 font-semibold text-emerald-800">{pt?'Pedidos de colaboração':'Collaboration requests'} →</Link>
             <Link href={pt?'/pt/conta/mensagens':'/en/account/messages'} className="mt-5 block rounded-xl border border-[#ded8c5] p-4 font-semibold text-emerald-800">{pt?'Mensagens':'Messages'} →</Link>
            {userId && <OwnerRestaurants userId={userId} language={language} />}
            {userId && <FollowedTravelAgencies userId={userId} language={language}/>}
            {userId && <FollowedBanks userId={userId} language={language}/>}
            {userId && <RecruitmentInbox language={language} restaurantId={restaurantId}/>}
            {userId && <TravelRecruitmentInbox language={language} agencyId={agencyId}/>}
            {userId && !producerJobId&&<IndustryRecruitmentInbox language={language}/>}
            {userId && <AccommodationRecruitmentInbox language={language} propertyId={jobId}/>}
            {userId && <CustomerTravelOrders userId={userId} language={language} />}
            {userId && <OwnerTravelAgencies userId={userId} language={language} />}
            <Link href={pt?'/pt/alojamentos/registar':'/en/accommodation/register'} className="mt-5 block rounded-xl border border-[#ded8c5] p-4 font-semibold text-emerald-800">{pt?'Os meus alojamentos':'My accommodation'} →</Link>
            <Link href={pt?'/pt/bancos/registar':'/en/banks/register'} className="mt-5 block rounded-xl border border-[#ded8c5] p-4 font-semibold text-emerald-800">{pt?'O meu banco':'My bank'} →</Link>
            <Link href={industryRegistrationPath(language)} className="mt-5 block rounded-xl border border-[#ded8c5] p-4 font-semibold text-emerald-800">{pt?'Os meus produtores':'My producers'} →</Link>
            {userId && <AccountComments userId={userId} language={language} restaurantId={restaurantId} />}
            {userId && <details className="mt-6 text-sm">
              <summary className="cursor-pointer text-emerald-700">{pt ? 'ID da minha conta' : 'My account ID'}</summary>
              <code className="mt-2 block select-all break-all rounded bg-[#f4f3ef] p-3">{userId}</code>
            </details>}
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link className="font-semibold text-[#76570f] underline" href={pt ? '/pt/restaurantes' : '/en/restaurants'}>
                {pt ? 'Ver restaurantes' : 'Browse Restaurants'}
              </Link>
              <SignOutButton redirectUrl={signInUrl}>
                <button type="button" className="rounded-lg bg-[#252a32] px-4 py-2 font-semibold text-white">
                  {pt ? 'Terminar sessão' : 'Sign out'}
                </button>
              </SignOutButton>
            </div>
          </div>
        )}
      </section>
    </ClerkProvider>
  );
}
