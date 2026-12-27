import Link from 'next/link';
import type { getPublishedFppComments } from '@/lib/fpp-comments';
import FppCommentForm from './FppCommentForm';

export function AuthorLink({ profileBase, id, name, hasPhoto }: {
  profileBase: string; id: string; name: string; hasPhoto: boolean;
}) {
  return (
    <Link href={profileBase + id} className="inline-flex min-w-0 items-center gap-3 rounded-sm font-semibold text-emerald-800 no-underline hover:text-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-2">
      {hasPhoto && <img src={'/api/fpp/photo/' + id} alt="" loading="lazy" width={40} height={40} className="size-10 shrink-0 rounded-full object-cover" />}
      <span className="min-w-0 break-words">{name}</span>
    </Link>
  );
}

export default function FppPostComments({ language, postId, comments, commentsUnavailable, account, signedIn, canComment, open }: {
  language: 'en' | 'pt';
  postId: string;
  comments?: Awaited<ReturnType<typeof getPublishedFppComments>>;
  commentsUnavailable: boolean;
  account: string;
  signedIn: boolean;
  canComment: boolean;
  open?: boolean;
}) {
  const pt = language === 'pt';
  const profileBase = pt ? '/pt/profissionais/perfil/' : '/en/professionals/profile/';
  return (
    <details open={open} className="mt-4 border-t border-[#ded8c5] pt-3">
      <summary className="cursor-pointer font-semibold text-emerald-800">{pt ? 'Comentários' : 'Comments'}</summary>
      {commentsUnavailable && <p className="mt-3 text-sm">{pt ? 'Comentários temporariamente indisponíveis.' : 'Comments are temporarily unavailable.'}</p>}
      {comments?.map(comment => <div key={comment.id} className="mt-3 rounded-lg bg-[#f7f5ef] p-3 text-sm">
        <p className="break-words font-semibold">
          {comment.profile_post_id
            ? <AuthorLink profileBase={profileBase} id={comment.profile_post_id} name={comment.author_name} hasPhoto={comment.has_photo === '1'} />
            : comment.author_name}
        </p>
        <p className="mt-1 whitespace-pre-wrap break-words">{comment.body}</p>
      </div>)}
      {canComment ? <FppCommentForm id={postId} language={language} /> : <Link href={account + '#professional-profile'} className="mt-3 inline-block text-sm font-semibold text-emerald-800 underline">
        {signedIn ? (pt ? 'Configurar perfil para comentar' : 'Set up your profile to comment')
          : (pt ? 'Entrar para comentar' : 'Sign in to comment')}
      </Link>}
    </details>
  );
}
