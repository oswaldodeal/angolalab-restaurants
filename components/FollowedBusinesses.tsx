import 'server-only';
import Link from 'next/link';
import { followedTravelAgencies } from '@/lib/community-follows';
import {readMeAchaProfile} from '@/lib/meacha-identity';
import {activeCommunityIdentity,communityIdentityKey} from '@/lib/active-community-identity';
import { relationshipContext, relationshipEdges } from '@/lib/community-relationships';
import DirectoryFollowButton from './DirectoryFollowButton';
import TravelFollowButton from './TravelFollowButton';

export default async function FollowedBusinesses({ userId, language }: { userId: string; language: 'pt' | 'en' }) {
  const pt = language === 'pt';
  const directory = pt ? '/pt/profissionais/diretorio' : '/en/professionals/directory';
  const restaurantBase = pt ? '/pt/restaurantes/' : '/en/restaurants/';
  const agencyBase = pt ? '/pt/viagens/' : '/en/travelling/';
  try {
    const profiles = await relationshipContext();
    const selection=await readMeAchaProfile(userId);
    const source = await activeCommunityIdentity(userId,profiles,selection);
    const sourceKey = communityIdentityKey(userId,selection);
    const legacyAgencies=sourceKey==='person:'+userId?await followedTravelAgencies(userId):[];
    const edges = sourceKey ? await relationshipEdges(sourceKey) : [];
    const targets = new Set(edges.filter(edge => edge.source === sourceKey).map(edge => edge.target));
    const businesses = new Map<string, { key: string; name: string; href: string; kind: 'restaurant' | 'travel'; route?: string; legacyId?: string }>();

    for (const profile of profiles) {
      if (!targets.has(profile.key)) continue;
      const kind = profile.key.startsWith('restaurant:') ? 'restaurant' : profile.key.startsWith('travel:') ? 'travel' : null;
      if (!kind) continue;
      const id = profile.key.slice(kind.length + 1);
      businesses.set(profile.key, { key: profile.key, name: profile.name, href: (kind === 'restaurant' ? restaurantBase : agencyBase) + encodeURIComponent(id), kind, route: profile.route });
    }
    // Preserve previous direct agency follows, without counting the same agency twice.
    for (const agency of legacyAgencies) {
      if (!agency.id || !agency.agency_name) continue;
      const key = 'travel:' + agency.id;
      const existing = businesses.get(key);
      if (existing) existing.legacyId = agency.id;
      else businesses.set(key, { key, name: agency.agency_name, href: agencyBase + encodeURIComponent(agency.id), kind: 'travel', legacyId: agency.id });
    }
    const items = [...businesses.values()].sort((a, b) => a.name.localeCompare(b.name));

    return (
      <details className="mt-5 rounded-xl border border-[#ded8c5] bg-white p-4 text-[#222]">
        <summary className="cursor-pointer font-semibold text-[#92751d]">{pt ? 'Negócios que sigo' : 'Businesses I follow'} ({items.length})</summary>
        {items.length > 0 && <p className="mt-2 text-sm">{pt ? 'A sua lista é privada.' : 'Your list is private.'}</p>}
        {!items.length && <p className="mt-2 text-sm">{pt ? 'Ainda não segue negócios.' : 'You do not follow any businesses yet.'}{' '}
          <Link href={directory} className="font-semibold text-emerald-800 underline">{pt ? 'Explorar o diretório' : 'Explore the directory'}</Link>
        </p>}
        {items.map(business => (
          <div key={business.key} className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
            <div className="min-w-0">
              <Link href={business.href} className="break-words font-semibold text-emerald-800 underline">{business.name}</Link>
              <p className="text-sm text-[#555]">{business.kind === 'restaurant' ? (pt ? 'Restaurante' : 'Restaurant') : (pt ? 'Agência de viagens' : 'Travel agency')}</p>
            </div>
            {source && business.route ? (
              <div className="w-full sm:w-auto"><DirectoryFollowButton source={source.route} target={business.route} following back={false} language={language} /></div>
            ) : business.legacyId ? <TravelFollowButton id={business.legacyId} language={language} following /> : null}
          </div>
        ))}
      </details>
    );
  } catch {
    return <p role="status" className="mt-5 text-sm">{pt ? 'Lista de negócios que segue temporariamente indisponível.' : 'Businesses following list temporarily unavailable.'}</p>;
  }
}
