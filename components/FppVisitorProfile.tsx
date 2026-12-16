import CommunityRelationships from './CommunityRelationships';
import { auth } from '@clerk/nextjs/server';
import { getPublishedFppComments } from '@/lib/fpp-comments';
import { getProfessionalProfile } from '@/lib/professional-profile';
import FppPostComments from './FppPostComments';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { accountsConfigured } from '@/lib/account-auth';
import { fppPostTypes } from '@/lib/fpp-posts';
import { getFppProfilePosts, getFppVisitorProfile } from '@/lib/fpp-community';

export default async function FppVisitorProfile({ id, language }: { id: string; language: 'en' | 'pt' }) {
  if (!accountsConfigured() || !/^[a-f0-9-]{36}$/.test(id)) notFound();

  const profile = await getFppVisitorProfile(id, language);
  if (!profile) notFound();
  const pt = language === 'pt';
  const posts = await getFppProfilePosts(id);
  const [comments, user] = await Promise.all([
    getPublishedFppComments(posts.map(post => post.id)).catch(() => null),
    auth(),
  ]);
  const canComment = user.userId ? Boolean(await getProfessionalProfile(user.userId).catch(() => null)) : false;
  const commentsByPost = new Map<string, NonNullable<typeof comments>>();
  for (const comment of comments ?? []) {
    const group = commentsByPost.get(comment.post_id) ?? [];
    group.push(comment);
    commentsByPost.set(comment.post_id, group);
  }
  const account = pt ? '/pt/conta' : '/en/account';

  return (
    <section className="min-h-[65vh] bg-[#f3f2ef] px-5 py-12 text-[#222]">
      <div className="mx-auto max-w-3xl">
        <article className="rounded-2xl border border-[#ded8c5] border-t-4 border-t-[#b18d32] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-4">
            {(profile.logoUrl || profile.hasPhoto) ? <img src={profile.logoUrl ?? ('/api/fpp/photo/' + id)} width={80} height={80} alt="" className="size-20 rounded-full object-cover" /> : profile.businessId ? <span aria-hidden="true" className="flex size-20 items-center justify-center rounded-full bg-[#e9ddbc] text-2xl font-bold text-[#5f4a18]">{Array.from(profile.displayName)[0]}</span> : null}
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#76570f]">{profile.businessId ? (pt ? 'Perfil Empresarial' : 'Business Profile') : (pt ? 'Perfil Profissional' : 'Professional Profile')}</p>
              <h1 className="mt-1 break-words text-3xl font-semibold">{profile.displayName}</h1>
            </div>
          </div>
          {profile.businessId && <Link href={(pt ? '/pt/restaurantes/' : '/en/restaurants/') + profile.businessId}
            className="mt-5 inline-block font-semibold text-emerald-800 underline underline-offset-4">
            {pt ? 'O nosso restaurante' : 'Our Restaurant'}
          </Link>}
          <CommunityRelationships route={id} language={language}/>
          {profile.details.length > 0 && <dl className="mt-6 grid gap-5 border-t border-[#ded8c5] pt-6 sm:grid-cols-2">
            {profile.details.map(detail => <div key={detail.key} className="min-w-0">
              <dt className="font-semibold">{detail.label}</dt>
              <dd className="mt-1 whitespace-pre-wrap break-words">{detail.value}</dd>
            </div>)}
          </dl>}
          <details className="mt-6 border-t border-[#ded8c5] pt-5">
            <summary className="cursor-pointer font-bold text-[#76570f]">
              {pt ? 'Publicações' : 'Posts'} · {posts.length}
            </summary>
            {posts.length === 0 ? (
              <p className="mt-3 text-sm">{pt ? 'Ainda não há publicações.' : 'No published posts yet.'}</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {posts.map(post => (
                  <li key={post.id} className="rounded-xl border border-[#ded8c5] p-4">
                    <p className="text-sm font-semibold text-emerald-800">{fppPostTypes[post.kind][language]}</p>
                    <h2 className="mt-1 break-words text-lg font-semibold">{post.title}</h2>
                    <p className="mt-2 whitespace-pre-wrap break-words">{post.body}</p>
                    <FppPostComments language={language} postId={post.id} comments={commentsByPost.get(post.id)}
                      commentsUnavailable={comments === null} account={account} signedIn={Boolean(user.userId)}
                      canComment={canComment} open />
                  </li>
                ))}
              </ul>
            )}
          </details>
        </article>
      </div>
    </section>
  );
}
