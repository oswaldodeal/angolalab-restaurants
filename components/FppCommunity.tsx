import FollowedBusinesses from './FollowedBusinesses';
import FollowedPeople from './FollowedPeople';
import { auth } from '@clerk/nextjs/server';
import { getProfessionalProfile } from '@/lib/professional-profile';
import { getPublishedFppComments } from '@/lib/fpp-comments';
import FppPostComments, { AuthorLink } from './FppPostComments';
import Link from 'next/link';
import { parseCollaborationPost } from '@/lib/collaboration-matching';
import { matchPostIntent } from '@/lib/fpp-matching';
import { detectDemand } from '@/lib/meacha-demand-rules';
import { accountsConfigured } from '@/lib/account-auth';
import {readMeAchaProfile} from '@/lib/meacha-identity';
import ProfessionalProfileForm from './ProfessionalProfileForm';
import {MeAchaNetworks,MeAchaAccountPanel} from '@/components/MeAchaNetworkShell';
import FppParticipation from './FppParticipation';
import FppCommunityActions from './FppCommunityActions';
import { isPilotContactBlocked, verifiedContactKeys } from '@/lib/pilot-access-blocks';
import { getOwnFppPosts, getFppBusinesses, getPublishedFppPosts } from '@/lib/fpp-community';
import { fppPostTypes, type FppPostType } from '@/lib/fpp-posts';
import { withRestaurantReferral } from '@/lib/restaurant-referral';

export default async function FppCommunity({ language, restaurantId, postId, postType }: { language: 'en' | 'pt'; restaurantId?: string; postId?: string; postType?: FppPostType }) {
  const pt = language === 'pt';
  const configured = accountsConfigured();
  const user = configured ? await auth() : null;
  const activeProfile = user?.userId ? await readMeAchaProfile(user.userId).catch(()=>null) : null;
  const identity = user?.userId ? activeProfile?.identity ?? {name:'',photo:'',business:false} : null;
  const posts = configured
    ? await getPublishedFppPosts(postId, postType, user?.userId ?? undefined).catch(() => null)
    : null;
  const comments = await getPublishedFppComments(posts?.map(post => post.id) ?? []).catch(() => null);
  const profile = user?.userId ? await getProfessionalProfile(user.userId).catch(() => undefined) : null;
  const participation = user?.userId && profile ? await Promise.all([
    getOwnFppPosts(user.userId),
    verifiedContactKeys(user.userId).then(isPilotContactBlocked),
    getFppBusinesses(user.userId).catch(() => null),
  ]).catch(() => null) : null;
  const commentsByPost = new Map<string, NonNullable<typeof comments>>();
  for (const comment of comments ?? []) {
    const group = commentsByPost.get(comment.post_id) ?? [];
    group.push(comment);
    commentsByPost.set(comment.post_id, group);
  }
  const profileBase = pt ? '/pt/profissionais/perfil/' : '/en/professionals/profile/';
  const restaurantBase = pt ? '/pt/restaurantes/' : '/en/restaurants/';
  const tiers = pt
    ? { basic: 'Perfil Básico', verified: 'Perfil Verificado', pro: 'Perfil Pro' }
    : { basic: 'Basic profile', verified: 'Verified profile', pro: 'Pro profile' };
  const account = withRestaurantReferral(pt ? '/pt/conta' : '/en/account', restaurantId);

  return (
    <section className="min-h-[65vh] bg-white py-12 text-[#222]">
      <div className="page-rail">
        <h1 className={pt ? 'text-[clamp(1rem,5.5vw,1.875rem)] leading-tight font-semibold sm:text-3xl' : 'text-3xl font-semibold'}>
          {pt ? 'Comunidade da AngolaLab' : 'AngolaLab Community'}
        </h1>
        <p className="mt-3">{pt ? 'Procure produtos a preços acessíveis, partilhe ideias e colabore com profissionais e estudantes com o suporte do MeAcha.' : 'Find affordable products, share ideas and collaborate with professionals and students with support from FindMe.'}</p>
        <MeAchaNetworks language={language} active="community"/>
        {identity&&<MeAchaAccountPanel language={language} identity={identity} profile={activeProfile} group="community"/>}
        <FppCommunityActions
          language={language}
          accountHref={account + '#professional-profile'}
          canOpenComposer={Boolean(user?.userId)}
          followedAgencies={!postId && user?.userId ? <div id="community-following" className="scroll-mt-28">
            <FollowedPeople userId={user.userId} language={language} />
            <FollowedBusinesses userId={user.userId} language={language} />
          </div> : null}
          composer={user?.userId ? profile === undefined
            ? <p role="status" className="text-red-700">{pt ? 'O perfil está temporariamente indisponível. Tenta novamente.' : 'Your profile is temporarily unavailable. Please try again.'}</p>
            : profile === null
              ? <div><h3 className="font-semibold">{pt ? 'Configurar o meu perfil pessoal' : 'Set up my personal profile'}</h3>
                <p className="mt-2 text-sm">{pt ? 'Guarda um nome de apresentação para publicar em nome pessoal ou de um negócio que geres. Não é necessário publicar uma morada nem solicitar verificação.' : 'Save a display name to post personally or on behalf of a business you manage. No public address or verification upgrade is required.'}</p>
                <ProfessionalProfileForm language={language} profile={null} />
              </div>
              : participation
                ? <FppParticipation language={language} posts={participation[0]} blocked={participation[1]} businesses={participation[2]} activeRestaurantId={activeProfile?.activeKey.startsWith('restaurant:') ? activeProfile.activeKey.slice('restaurant:'.length) : undefined} />
                : <p role="status" className="text-red-700">{pt ? 'Não foi possível carregar o formulário. Tenta novamente.' : 'Unable to load the post form. Please try again.'}</p>
            : null}
        />
        {!postId && <form method="get" action={pt ? '/pt/profissionais' : '/en/professionals'} className="mt-6 flex flex-wrap items-end gap-3">
          {restaurantId && <input type="hidden" name="restaurant" value={restaurantId} />}
          <label className="block text-sm font-semibold">
            {pt ? 'Tipo de publicação' : 'Post type'}
            <select name="type" defaultValue={postType ?? ''} className="mt-1 block rounded-lg border border-[#ded8c5] bg-white px-3 py-2 font-normal">
              <option value="">{pt ? 'Todos os tipos' : 'All types'}</option>
              {Object.entries(fppPostTypes).map(([kind, labels]) => <option key={kind} value={kind}>{labels[language]}</option>)}
            </select>
          </label>
          <button type="submit" className="rounded-lg bg-[#252a32] px-4 py-2 text-sm font-semibold text-white">{pt ? 'Filtrar' : 'Filter'}</button>
        </form>}
        <section id="community-posts" aria-label={pt ? 'Publicações recentes' : 'Recent posts'} className="mt-6 space-y-4 scroll-mt-28">
          {posts === null && <p>{pt ? 'As publicações estão temporariamente indisponíveis.' : 'Posts are temporarily unavailable.'}</p>}
          {postId && <Link href={pt ? '/pt/profissionais' : '/en/professionals'} className="font-semibold text-emerald-800 underline">{pt ? 'Ver todas as publicações' : 'View all posts'}</Link>}
          {posts?.length === 0 && <p>{postId ? (pt ? 'Esta publicação já não está disponível.' : 'This post is no longer available.') : postType ? (pt ? 'Ainda não há publicações deste tipo.' : 'No posts of this type yet.') : (pt ? 'Ainda não há publicações.' : 'No posts yet.')}</p>}
          {posts?.map(post => <article key={post.id} id={'post-' + post.id} className="rounded-xl border border-[#ded8c5] bg-white p-5">
            <p className="text-sm font-semibold text-emerald-800">{fppPostTypes[post.kind][language]}</p>
            <h2 className="mt-2 break-words text-xl font-semibold">{post.title}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
              <AuthorLink profileBase={profileBase} id={post.id} name={post.business_name ?? post.author_name} hasPhoto={post.has_photo === '1'} />
              {post.business_id && post.business_tier && <Link
                href={restaurantBase + post.business_id}
                className="rounded-full border border-[#ded8c5] bg-[#fffaf0] px-3 py-1 font-semibold text-[#76570f] hover:underline">
                {tiers[post.business_tier]}
              </Link>}
            </div>
            <p className="mt-3 whitespace-pre-wrap break-words">{post.body}</p>
            {parseCollaborationPost(post.kind,post.title,post.body,post.business_id) ? <Link href={`/findme?lang=${language}&category=collaboration&post=${encodeURIComponent(post.id)}#findme-results`} className="mt-3 inline-block rounded-lg border border-[#b18d32] bg-[#fffaf0] px-3 py-2 text-sm font-semibold text-[#76570f]">{pt?'MeAcha · Possíveis correspondências':'FindMe · Potential matches'}</Link> : matchPostIntent(post.title, post.body) && <Link href={`/findme?lang=${language}&category=${matchPostIntent(post.title, post.body) === 'travel-offers' ? 'travel-offers' : matchPostIntent(post.title, post.body) === 'offers' ? 'offers' : matchPostIntent(post.title, post.body) === 'banking-research' ? 'research' : 'businesses'}&post=${encodeURIComponent(post.id)}#findme-results`} className="mt-3 inline-block rounded-lg border border-[#b18d32] bg-[#fffaf0] px-3 py-2 text-sm font-semibold text-[#76570f]">{pt ? 'MeAcha · Possíveis correspondências' : 'FindMe · Potential matches'}</Link>}
            {!post.business_id&&participation?.[0].some(own=>own.id===post.id)&&detectDemand(post.title,post.body)&&<Link href={'/findme/demand?'+new URLSearchParams({lang:language,post:post.id})} className="mt-3 ml-2 inline-block rounded-lg border border-[#b18d32] bg-[#fffaf0] px-3 py-2 text-sm font-semibold text-[#76570f]">{pt?'MeAcha Plus · Inteligência de procura':'MeAcha Plus · Demand Intelligence'}</Link>}
            <FppPostComments language={language} postId={post.id} comments={commentsByPost.get(post.id)}
              commentsUnavailable={comments === null} account={account} signedIn={Boolean(user?.userId)}
              canComment={Boolean(profile)} open={postId === post.id || undefined} />
          </article>)}
        </section>
      </div>
    </section>
  );
}
