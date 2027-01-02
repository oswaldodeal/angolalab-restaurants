import 'server-only';
import Link from 'next/link';
import {activeCommunityIdentity} from '@/lib/active-community-identity';
import { relationshipContext, relationshipEdges } from '@/lib/community-relationships';
import DirectoryFollowButton from './DirectoryFollowButton';

export default async function FollowedPeople({ userId, language }: { userId: string; language: 'pt' | 'en' }) {
  const pt = language === 'pt';
  const directory = pt ? '/pt/profissionais/diretorio' : '/en/professionals/directory';
  const profileBase = pt ? '/pt/profissionais/perfil/' : '/en/professionals/profile/';
  try {
    const profiles = await relationshipContext();
    const source = await activeCommunityIdentity(userId,profiles);
    const sourceKey = source?.key;
    const edges = sourceKey ? await relationshipEdges(sourceKey) : [];
    const targets = new Set(edges.filter(edge => edge.source === sourceKey && edge.target?.startsWith('person:')).map(edge => edge.target));
    const people = profiles.filter(profile => targets.has(profile.key));
    return (
      <details className="mt-5 rounded-xl border border-[#ded8c5] bg-white p-4 text-[#222]">
        <summary className="cursor-pointer font-semibold text-[#92751d]">{pt ? 'Pessoas que sigo' : 'People I follow'} ({people.length})</summary>
        {!people.length && <p className="mt-2 text-sm">{pt ? 'Ainda não segue pessoas.' : 'You do not follow anyone yet.'}{' '}
          <Link href={directory} className="font-semibold text-emerald-800 underline">{pt ? 'Explorar o diretório' : 'Explore the directory'}</Link>
        </p>}
        {people.map(person => (
          <div key={person.key} className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
            <Link href={profileBase + person.route} className="min-w-0 break-words font-semibold text-emerald-800 underline">{person.name}</Link>
            {source && <div className="w-full sm:w-auto"><DirectoryFollowButton source={source.route} target={person.route} following back={false} language={language} /></div>}
          </div>
        ))}
      </details>
    );
  } catch {
    return <p role="status" className="mt-5 text-sm">{pt ? 'Lista de pessoas que segue temporariamente indisponível.' : 'People following list temporarily unavailable.'}</p>;
  }
}
