import { auth } from '@clerk/nextjs/server';
import { getProfessionalProfile } from '@/lib/professional-profile';
import { getPublishedFppComments } from '@/lib/fpp-comments';
import FppPostComments, { AuthorLink } from './FppPostComments';
import Link from 'next/link';
import { matchPostIntent } from '@/lib/fpp-matching';
import { accountsConfigured } from '@/lib/account-auth';
import FppParticipation from './FppParticipation';
import { isPilotContactBlocked, verifiedContactKeys } from '@/lib/pilot-access-blocks';
import { getOwnFppPosts, getFppBusinesses, getPublishedFppPosts } from '@/lib/fpp-community';
import { fppPostTypes, type FppPostType } from '@/lib/fpp-posts';
import { withRestaurantReferral } from '@/lib/restaurant-referral';

export default async function FppCommunity({ language, restaurantId, postId, postType }: { language: 'en' | 'pt'; restaurantId?: string; postId?: string; postType?: FppPostType }) {
  const pt = language === 'pt';
  const [posts, user] = accountsConfigured()
    ? await Promise.all([getPublishedFppPosts(postId, postType).catch(() => null), auth()])
    : [null, null];
  const comments = await getPublishedFppComments(posts?.map(post => post.id) ?? []).catch(() => null);
  const profile = user?.userId ? await getProfessionalProfile(user.userId).catch(() => null) : null;
  const participation = user?.userId && profile ? await Promise.all([
    getOwnFppPosts(user.userId),
    verifiedContactKeys(user.userId).then(isPilotContactBlocked),
    getFppBusinesses(user.userId),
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
  const signup = withRestaurantReferral(pt ? '/pt/registar' : '/en/signup', restaurantId);
  const account = withRestaurantReferral(pt ? '/pt/conta' : '/en/account', restaurantId);

  return (
    <section className="min-h-[65vh] bg-white px-5 py-12 text-[#222]">
      <div className="mx-auto max-w-5xl">
        <h1 className={pt ? 'text-[clamp(1rem,5.5vw,1.875rem)] leading-tight font-semibold sm:text-3xl' : 'text-3xl font-semibold'}>
          {pt ? 'Comunidade da AngolaLab' : 'AngolaLab Community'}
        </h1>
        <p className="mt-3">{pt ? 'Partilha ideias de negócio, faz perguntas, apresenta os teus projetos e publica avisos.' : 'Share business ideas, ask questions, show what you’re working on and post announcements.'}</p>
        <div className="mt-5 flex flex-wrap items-center gap-4 border-b border-[#D2AC37] pb-6">
          <Link href={signup} className="rounded-lg bg-[#252a32] px-4 py-2 font-semibold text-white">
            {pt ? 'Criar conta AngolaLab' : 'Create an AngolaLab account'}
          </Link>
          <Link href={account + '#professional-profile'} className="font-semibold text-emerald-800 underline">
            {pt ? 'A minha conta' : 'My account'}
          </Link>
          <Link href={pt ? '/pt/profissionais/diretorio' : '/en/professionals/directory'} className="font-semibold text-emerald-800 underline">
            {pt ? 'Diretório de pessoas' : 'People directory'}
          </Link>
        </div>
        {!postId && <section aria-label={pt ? 'Investigação e Inteligência Tecnológica' : 'IT Intelligence Research'} className="mt-6 rounded-xl border border-[#ded8c5] bg-[#fffdf8] p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#76570f]">{pt ? 'Investigação oficial da AngolaLab' : 'Official AngolaLab research'}</p>
          <h2 className="mt-2 text-xl font-semibold">{pt ? 'Investigação e Inteligência Tecnológica' : 'IT Intelligence Research'}</h2>
          <p className="mt-2 text-sm">{pt ? 'Compreender a tecnologia. Verificar a informação. Tomar decisões informadas.' : 'Understand technology. Verify information. Make informed decisions.'}</p>
          <div className="mt-4 border-t border-[#D2AC37] pt-4">
            <p className="text-sm font-semibold">{pt ? 'Primeiro estudo de caso em preparação' : 'First case study in preparation'}</p>
            <h3 className="mt-2 font-semibold">{pt ? 'Uma bateria interna significa que o portátil não pode ser reparado?' : 'Does an internal laptop battery mean the laptop cannot be repaired?'}</h3>
            <p className="mt-2 text-sm">{pt ? 'Vamos investigar a substituição da bateria, a compatibilidade do carregador e a manutenção a longo prazo.' : 'Investigating battery replacement, charger compatibility and long-term maintenance.'}</p>
          </div>
          <p className="mt-4 text-xs text-[#555]">{pt ? 'As conclusões de investigação são independentes dos serviços comerciais.' : 'Research conclusions are independent of commercial services.'}</p>
        </section>}
        {user?.userId && (profile ? participation ? <details className="mt-5 rounded-xl border border-[#ded8c5] border-t-4 border-t-[#b18d32] bg-[#fffdf8] p-5">
          <summary className="cursor-pointer font-semibold text-emerald-800">{pt ? 'Criar publicação' : 'Create post'}</summary>
          <FppParticipation language={language} posts={participation[0]} blocked={participation[1]} businesses={participation[2]} />
        </details> : <p role="status" className="mt-4 text-red-700">{pt ? 'Não foi possível carregar o formulário. Tenta novamente.' : 'Unable to load the post form. Please try again.'}</p> : <Link href={account + '#professional-profile'} className="mt-4 inline-block font-semibold text-emerald-800 underline">{pt ? 'Configurar perfil para publicar' : 'Set up your profile to post'}</Link>)}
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
        <section aria-label={pt ? 'Publicações recentes' : 'Recent posts'} className="mt-6 space-y-4">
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
            {matchPostIntent(post.title, post.body) && <Link href={`/findme?lang=${language}&category=${matchPostIntent(post.title, post.body) === 'offers' ? 'offers' : 'businesses'}&post=${encodeURIComponent(post.id)}#findme-results`} className="mt-3 inline-block rounded-lg border border-[#b18d32] bg-[#fffaf0] px-3 py-2 text-sm font-semibold text-[#76570f]">{pt ? 'MeAcha · Possíveis correspondências' : 'FindMe · Potential matches'}</Link>}
            <FppPostComments language={language} postId={post.id} comments={commentsByPost.get(post.id)}
              commentsUnavailable={comments === null} account={account} signedIn={Boolean(user?.userId)}
              canComment={Boolean(profile)} open={postId === post.id || undefined} />
          </article>)}
        </section>
      </div>
    </section>
  );
}
