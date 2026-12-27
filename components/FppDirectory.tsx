'use client';

import Link from 'next/link';
import type {ConnectionSuggestion} from '@/lib/connection-suggestions';
import DirectoryFollowButton from './DirectoryFollowButton';
import type {DirectoryRelationships} from '@/lib/directory-relationships';
import { useState } from 'react';
import type { FppDirectoryProfile } from '@/lib/fpp-community';

const filterStyle = 'rounded-lg px-4 py-2 text-sm font-semibold aria-pressed:bg-[#252a32] aria-pressed:text-white border border-[#c9c9c4]';

function searchable(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export default function FppDirectory({ language, profiles, relationships, suggestions }: {
  language: 'en' | 'pt';
  profiles: FppDirectoryProfile[] | null;
  relationships?: DirectoryRelationships;
  suggestions?: Record<string,ConnectionSuggestion[]>;
}) {
  const pt = language === 'pt';
  const [identity,setIdentity]=useState('');
  const actor=relationships?.actors.find(a=>a.route===identity)??relationships?.actors[0];
  const [search, setSearch] = useState('');
  const [introductions, setIntroductions] = useState(false);
  const community = pt ? '/pt/profissionais' : '/en/professionals';
  const visitorBase = community + (pt ? '/perfil/' : '/profile/');
  const query = searchable(search.trim());
  const results = profiles?.filter(profile =>
    (!introductions || profile.introductions) &&
    searchable([profile.name, profile.profession, profile.skills].join(' ')).includes(query)
  );

  return (
    <section className="min-h-screen bg-[#f4f4f2] px-4 py-10 text-[#252525] sm:py-14">
      <div className="mx-auto w-full max-w-5xl">
        <div className="rounded-2xl border border-[#dedbd3] bg-white p-6 sm:p-9">
          <h1 className="text-3xl font-bold sm:text-4xl">{pt ? 'Descubra pessoas e empresas' : 'Discover People & Businesses'}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-[#555]">
            {pt ? 'Encontre profissionais, investigadores, criadores de projetos e empresas da comunidade. Os detalhes do perfil aparecem com autorização do titular.'
              : 'Find professionals, researchers, project builders and businesses in the community. Profile details appear with the owner’s permission.'}
          </p>
        </div>

        {profiles && profiles.length > 0 && <section className="mt-6 rounded-2xl border border-[#dedbd3] bg-white p-5 sm:p-7" aria-label={pt ? 'Pesquisar diretório' : 'Search directory'}>
          <label htmlFor="fpp-directory-search" className="block text-sm font-bold">{pt ? 'Pesquisar por nome, profissão ou competências' : 'Search by name, profession or skills'}</label>
          <input id="fpp-directory-search" type="search" maxLength={120} value={search} onChange={event => setSearch(event.target.value)}
            className="mt-2 w-full rounded-lg border border-[#c9c9c4] bg-white px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-[#927018]" />
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={pt ? 'Filtrar perfis' : 'Filter profiles'}>
            <button type="button" aria-pressed={!introductions} onClick={() => setIntroductions(false)} className={filterStyle}>
              {pt ? 'Todos os perfis' : 'All profiles'}
            </button>
            <button type="button" aria-pressed={introductions} onClick={() => setIntroductions(true)} className={filterStyle}>
              {pt ? 'Aceitam apresentações' : 'Welcome introductions'}
            </button>
          </div>
          <p role="status" className="mt-4 text-sm text-[#555]">
            {results?.length === 1 ? (pt ? '1 perfil encontrado' : '1 profile found')
              : pt ? `${results?.length} perfis encontrados` : `${results?.length} profiles found`}
          </p>
        </section>}

        {relationships&&<div className="mt-6 rounded-xl border border-[#dedbd3] bg-white p-4 text-sm">{!relationships.available?(pt?'Relações temporariamente indisponíveis.':'Relationships temporarily unavailable.'):actor?<label className="flex flex-wrap items-center gap-3 font-semibold">{pt?'Interagir como':'Interact as'}<select className="rounded border p-2" value={actor.route} onChange={e=>setIdentity(e.target.value)}>{relationships.actors.map(a=><option key={a.route} value={a.route}>{a.name}</option>)}</select></label>:relationships.signedIn?(pt?'Publique primeiro o seu perfil na Comunidade.':'Publish your Community profile first.'):<Link className="font-semibold text-emerald-800 underline" href={pt?'/pt/entrar':'/en/signin'}>{pt?'Inicie sessão para seguir':'Sign in to follow'}</Link>}</div>}
        {actor&&<section className="mt-6 rounded-xl border border-[#dedbd3] bg-white p-5"><h2 className="font-bold text-[#76570f]">{pt?'Conexões profissionais sugeridas':'Suggested professional connections'}</h2><p className="mt-2 text-sm">{pt?'Sugestões baseadas nas áreas profissionais publicadas. Nenhum pedido é enviado automaticamente.':'Suggestions based on published professional areas. No requests are sent automatically.'}</p>{!suggestions?<p className="mt-3 text-sm">{pt?'Sugestões temporariamente indisponíveis.':'Suggestions temporarily unavailable.'}</p>:!(suggestions[actor.route]?.length)?<p className="mt-3 text-sm">{pt?'Ainda não existem sugestões relevantes.':'No relevant suggestions yet.'}</p>:<div className="mt-3 grid gap-3 sm:grid-cols-2">{suggestions[actor.route].map(p=><div key={p.route} className="rounded-lg border p-3"><p className="font-semibold">{p.name}</p><p className="mt-1 text-sm">{pt?p.reasonPt:p.reasonEn}</p><Link href={visitorBase+p.route} className="mt-2 inline-block text-sm font-semibold text-emerald-800 underline">{pt?'Ver perfil e conectar':'View profile and connect'}</Link></div>)}</div>}</section>}
        <section className="mt-6" aria-label={pt ? 'Resultados do diretório' : 'Directory results'}>
          {(!results || results.length === 0) ? (
            <p className="rounded-xl border border-[#dedbd3] bg-white p-6 text-sm text-[#555]">
              {results === undefined ? (pt ? 'O diretório está temporariamente indisponível.' : 'The directory is temporarily unavailable.')
                : profiles?.length ? (pt ? 'Nenhum perfil corresponde à pesquisa.' : 'No profiles match your search.')
                : (pt ? 'Ainda não há perfis no diretório.' : 'No profiles in the directory yet.')}
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((profile, index) => <article key={(profile.travelAgency?'travel-':'')+(profile.id ?? 'new-' + index)} className="flex min-w-0 flex-col rounded-2xl border border-[#dedbd3] border-t-4 border-t-[#b18d32] bg-white p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  {profile.logoUrl || (profile.id && profile.hasPhoto)
                    ? <img src={profile.logoUrl ?? ('/api/fpp/photo/' + profile.id)} alt="" loading="lazy" width={56} height={56} className={profile.travelAgency?"size-14 shrink-0 object-contain":"size-14 shrink-0 rounded-full object-cover"} />
                    : <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#e9ddbc] text-xl font-bold text-[#5f4a18]">{Array.from(profile.name)[0]}</span>}
                  <div className="min-w-0">
                    <h2 className="break-words text-lg font-bold">
                      {profile.id ? <Link href={visitorBase+(profile.travelAgency?'travel-':'')+profile.id} className="text-emerald-800 underline-offset-4 hover:underline focus-visible:underline">{profile.name}</Link> : profile.name}
                    </h2>
                    {profile.business && <p className="mt-1 text-sm font-medium text-[#76570f]">{pt ? 'Perfil Empresarial' : 'Business Profile'}</p>}
                    {profile.travelAgency&&<p className="mt-1 text-sm text-[#76570f]">{pt?'Agência de viagens':'Travel agency'} · {profile.proVerified?(pt?'Pro Verificado':'Pro Verified'):(pt?'Verificado':'Verified')}</p>}
                    {profile.profession && <p className="mt-1 break-words text-sm text-[#555]">{profile.profession}</p>}
                  </div>
                </div>
                {(pt ? profile.bio : profile.bioEn || profile.bio) && <div className="mt-4 text-sm">
                  <p className="font-semibold">{profile.travelAgency?(pt?'Sobre a agência':'About the agency'):(pt?'Sobre o restaurante':'About the restaurant')}</p>
                  <p className="mt-1 line-clamp-3 whitespace-pre-line break-words">{pt ? profile.bio : profile.bioEn || profile.bio}</p>
                </div>}
                {profile.skills && <div className="mt-4 text-sm">
                  <p className="font-semibold">{pt ? 'Competências' : 'Skills'}</p>
                  <p className="mt-1 break-words">{profile.skills}</p>
                </div>}
                {profile.languages && <div className="mt-3 text-sm">
                  <p className="font-semibold">{pt ? 'Idiomas' : 'Languages'}</p>
                  <p className="mt-1 break-words">{profile.languages}</p>
                </div>}
                {profile.introductions && <p className="mt-3 text-sm text-emerald-800">{pt ? 'Aceita apresentações profissionais' : 'Welcomes professional introductions'}</p>}
                {actor&&profile.id&&actor.route!==(profile.travelAgency?'travel-':'')+profile.id&&<DirectoryFollowButton key={actor.route+':'+profile.id+':'+actor.following.includes((profile.travelAgency?'travel-':'')+profile.id)} source={actor.route} target={(profile.travelAgency?'travel-':'')+profile.id} following={actor.following.includes((profile.travelAgency?'travel-':'')+profile.id)} back={actor.followers.includes((profile.travelAgency?'travel-':'')+profile.id)} language={language}/>}
                {actor&&profile.id&&actor.route===(profile.travelAgency?'travel-':'')+profile.id&&<div className="mt-auto pt-4"><p className="rounded-lg bg-[#f4f4f2] px-3 py-2 text-center text-sm font-medium text-[#555]">{pt?'O seu perfil activo':'Your active profile'}</p></div>}
              </article>)}
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
