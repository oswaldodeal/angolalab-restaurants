'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';

const card = 'inline-flex min-h-12 min-w-0 items-center justify-center rounded-lg border border-[#d4af37] bg-[#f3f2ef] px-2 py-3 text-center text-sm font-semibold leading-5 text-[#252a32] transition-colors hover:bg-[#fffaf0] hover:text-[#76570f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018] sm:px-4';
const composerId = 'community-post-composer';

export default function FppCommunityActions({ language, accountHref, canOpenComposer, followedAgencies, composer }: {
  language: 'en' | 'pt';
  accountHref: string;
  canOpenComposer: boolean;
  followedAgencies: ReactNode;
  composer: ReactNode;
}) {
  const pt = language === 'pt';
  const [open, setOpen] = useState(false);
  const composerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) composerRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [open]);
  const createPostLabel = pt ? 'Criar publicação' : 'Create post';

  return (
    <>
      <div className="mt-5 grid grid-cols-2 gap-2 border-b border-[#D2AC37] pb-6 sm:grid-cols-4 sm:gap-3">
        <Link href={accountHref} className={card}>{pt ? 'A minha conta' : 'My account'}</Link>
        <Link href={pt ? '/pt/profissionais/diretorio' : '/en/professionals/directory'} className={card}>
          {pt ? 'Diretório de pessoas' : 'People directory'}
        </Link>
        <Link href={pt?'/pt/profissionais/projectos':'/en/professionals/projects'} className={card}>{pt?'Talentos e Projectos':'Talent & Projects'}</Link>
        {canOpenComposer
          ? <button type="button" className={card + ' aria-expanded:bg-[#fffaf0] aria-expanded:text-[#76570f]'} aria-expanded={open} aria-controls={composerId} onClick={() => setOpen(value => !value)}>
              {createPostLabel}
            </button>
          : <Link href={accountHref} className={card}>{createPostLabel}</Link>}
      </div>
      {canOpenComposer && (
        <div ref={composerRef} id={composerId} hidden={!open} className="mt-5 scroll-mt-28 rounded-xl border border-[#ded8c5] border-t-4 border-t-[#b18d32] bg-[#fffdf8] p-5 [&>section]:mt-0 [&>section]:border-t-0 [&>section]:pt-0">
          {composer}
        </div>
      )}
      {followedAgencies}
    </>
  );
}
