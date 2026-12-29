'use client';
import Image from "next/image";
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef } from 'react';
import { industryPath, industryRegistrationPath, industrySectorForSlug } from '@/lib/industry-sectors';

import { talentPath,talentId,talentCollaborationFilter } from '@/lib/talent-project-fields';
import { galleryPath,illustrationCategory } from '@/lib/talent-illustrations';
const isTalentProjects=(path:string)=>path===talentPath('pt')||path===talentPath('en');
const isGallery=(path:string)=>path==='/pt/ia/galeria'||path==='/en/ai/gallery';
const staffDemandPath = '/staff/review/meacha-demand';
const personalDemandPath = '/findme/demand';

export default function Header() {
  const path = usePathname();
  const lang = path.startsWith('/en') || path === staffDemandPath || path === personalDemandPath ? 'en' : 'pt';
  const supportsInternationalReturn = isTalentProjects(path) || isGallery(path) || path === '/findme' || path === '/findme/opportunities' || path === staffDemandPath || path === personalDemandPath || /^\/(?:en|pt)(?:\/(?:aeis|professionals|profissionais|signup|registar))?\/?$/.test(path);
  return supportsInternationalReturn
    ? <Suspense fallback={<HeaderNavigation path={path} lang={lang} />}><ContextHeader path={path} /></Suspense>
    : <HeaderNavigation path={path} lang={lang} />;
}

function ContextHeader({ path }: { path: string }) {
  const params = useSearchParams();
  const isFindMeContext = path === '/findme' || path === '/findme/opportunities' || path === staffDemandPath || path === personalDemandPath;
  const lang = isFindMeContext ? (params.get('lang') === 'pt' ? 'pt' : 'en') : (path.startsWith('/en') ? 'en' : 'pt');
  return <HeaderNavigation path={path} lang={lang} findMeQuery={isFindMeContext || isGallery(path) || isTalentProjects(path) ? params.toString() : undefined} researchReturn={path === '/findme/opportunities' && params.get('from') === 'research'} meachaReturn={(path === '/findme/opportunities' && !['research', 'international', 'national'].includes(params.get('from') ?? '')) || (isGallery(path) && params.get('from') === 'meacha')} internationalReturn={params.get('from') === 'international-business'} nationalReturn={params.get('from') === 'national-business'} />;
}

function HeaderNavigation({ path, lang, findMeQuery, internationalReturn = false, nationalReturn = false, researchReturn = false, meachaReturn = false }: { path: string; lang: 'pt' | 'en'; findMeQuery?: string; internationalReturn?: boolean; nationalReturn?: boolean; researchReturn?: boolean; meachaReturn?: boolean }) {
  const findMeHref = `/findme?lang=${lang}`;
  const isFindMe = path === '/findme';
  const isStaffDemand = path === staffDemandPath;
  const isPersonalDemand = path === personalDemandPath;
  const visitorProfile = /^\/(?:en\/professionals\/profile|pt\/profissionais\/perfil)\/([a-f0-9-]{36})$/.exec(path);
  const isPeopleDirectory = path === '/pt/profissionais/diretorio' || path === '/en/professionals/directory';
  const logoReturnsToAeis = /^\/(en|pt)\/aeis\/[^/]+\/?$/.test(path);
  const logoReturnsToAccommodation = /^\/(?:pt\/alojamentos|en\/accommodation)\/[a-f0-9-]{36}$/i.test(path);
  const accommodationPath = lang === 'pt' ? '/pt/alojamentos' : '/en/accommodation';
  const logoReturnsToTravel = /^\/(?:pt\/viagens|en\/travelling)\/[a-f0-9-]{36}$/i.test(path);
  const travelPath = lang === 'pt' ? '/pt/viagens' : '/en/travelling';
  const logoReturnsToCommunity = Boolean(visitorProfile) || isPeopleDirectory;
  const communityPath = lang === 'pt' ? '/pt/profissionais' : '/en/professionals';
  const nationalPath = `/${lang}#aeis-business`;
  const currencyMarketHref = "https://angolalab-63iw-git-feature-global-a84e48-oswaldodeal-s-projects.vercel.app/trading";
  const bankSubpage = /^\/(?:pt\/bancos|en\/banks)\/(?:[a-f0-9-]{36}|registar|register)$/i.test(path);
  const industryRoute = /^\/(?:pt\/industria|en\/industry-connection)(?:\/([^/]+))?(?:\/([a-f0-9-]{36}))?\/?$/.exec(path);
  const industryRegistration = industryRoute?.[1] === (lang === 'pt' ? 'registar' : 'register');
  const industryProfile = industryRoute?.[2];
  const industrySector = industryRoute?.[1] ? industrySectorForSlug(lang, industryRoute[1]) : undefined;
  const internationalPath = lang === 'pt' ? '/pt/negocios-internacionais' : '/en/international-business';
  const languageRef = useRef<HTMLDetailsElement>(null);
  const mobileRef = useRef<HTMLDetailsElement>(null);
  const baseLanguagePath = (target: 'pt' | 'en') => {
    if(isTalentProjects(path)){
      const params=new URLSearchParams(findMeQuery),query=new URLSearchParams();
      const mine=params.get('view')==='mine',project=params.get('project'),filter=params.get('collaboration'),page=params.get('page');
      if(mine)query.set('view','mine');
      if(talentId(project))query.set('project',project);
      if(!mine&&!talentId(project)&&talentCollaborationFilter(filter))query.set('collaboration',filter);
      if(!mine&&!talentId(project)&&page&&/^\d{1,5}$/.test(page)&&Number(page)>1)query.set('page',String(Number(page)));
      return talentPath(target)+(query.size?'?'+query.toString():'');
    }
    if(isGallery(path)){const params=new URLSearchParams(findMeQuery),query=new URLSearchParams();const category=params.get('category');if(illustrationCategory(category))query.set('category',category);if(params.get('from')==='meacha')query.set('from','meacha');return galleryPath(target)+(query.size?'?'+query.toString():'');}
    if (industryRoute) return industryRegistration ? industryRegistrationPath(target) : industryPath(target, industrySector) + (industryProfile ? '/' + industryProfile : '');
    if (isFindMe || path === '/findme/opportunities' || isStaffDemand || isPersonalDemand) {
      const params = new URLSearchParams(findMeQuery);
      params.set('lang', target);
      return `${path}?${params}`;
    }
    if (path === '/pt/negocios-nacionais' || path === '/en/national-business') return `/${target}#aeis-business`;
    if (path === '/pt/negocios-internacionais' || path === '/en/international-business') return target === 'pt' ? '/pt/negocios-internacionais' : '/en/international-business';
    // Keep the current AEIS research stream when switching language.
    if (/^\/(en|pt)\/aeis(?:\/[^/]+)?\/?$/.test(path)) return path.replace(/^\/(en|pt)(?=\/)/, `/${target}`);
    if (path === '/pt/alojamentos/registar' || path === '/en/accommodation/register') return target === 'pt' ? '/pt/alojamentos/registar' : '/en/accommodation/register';
    if (path === '/pt/alojamentos' || path === '/en/accommodation') return target === 'pt' ? '/pt/alojamentos' : '/en/accommodation';
    if (path === '/pt/imoveis' || path === '/en/property') return target === 'pt' ? '/pt/imoveis' : '/en/property';
    if (path === '/pt/aluguer-de-viaturas' || path === '/en/car-rental') return target === 'pt' ? '/pt/aluguer-de-viaturas' : '/en/car-rental';
    if (path === '/pt/comercio-grossista' || path === '/en/wholesale') return target === 'pt' ? '/pt/comercio-grossista' : '/en/wholesale';
    if (path === '/pt/educacao' || path === '/en/education') return target === 'pt' ? '/pt/educacao' : '/en/education';
    if (path === '/pt/universidades' || path === '/en/universities') return target === 'pt' ? '/pt/universidades' : '/en/universities';
    if (path === '/pt/bancos/registar' || path === '/en/banks/register') return target === 'pt' ? '/pt/bancos/registar' : '/en/banks/register';
    const bankProfile = path.match(/^\/(?:pt\/bancos|en\/banks)\/([a-f0-9-]{36})$/i);
    if (bankProfile) return (target==='pt'?'/pt/bancos/':'/en/banks/')+bankProfile[1];
    if (path === '/pt/bancos' || path === '/en/banks') return target === 'pt' ? '/pt/bancos' : '/en/banks';
    if (path === '/pt/concessionarios-automoveis' || path === '/en/car-dealers') return target === 'pt' ? '/pt/concessionarios-automoveis' : '/en/car-dealers';
    if (path === '/pt/negocios' || path === '/en/businesses') return target === 'pt' ? '/pt/negocios' : '/en/businesses';
    if (path === '/pt/saude-beleza' || path === '/en/health-beauty') return target === 'pt' ? '/pt/saude-beleza' : '/en/health-beauty';
    // Keep Travelling and its registration page in the selected language.
    if (path === '/pt/viagens' || path === '/en/travelling') return target === 'pt' ? '/pt/viagens' : '/en/travelling';
    if (path === '/pt/viagens/registar' || path === '/en/travelling/register') return target === 'pt' ? '/pt/viagens/registar' : '/en/travelling/register';
    const accommodationOwner = path.match(/^\/(?:pt\/alojamentos|en\/accommodation)\/([a-f0-9-]{36})\/(?:gerir|manage)$/i);
    if (accommodationOwner) return target==='pt'?'/pt/alojamentos/'+accommodationOwner[1]+'/gerir':'/en/accommodation/'+accommodationOwner[1]+'/manage';
    const accommodationProfile = path.match(/^\/(?:pt\/alojamentos|en\/accommodation)\/([a-f0-9-]{36})$/i);
    if (accommodationProfile) return `/${target}/${target==='pt'?'alojamentos':'accommodation'}/${accommodationProfile[1]}`;
    const travelProfile = path.match(/^\/(?:pt\/viagens|en\/travelling)\/([a-f0-9-]{36})$/i);
    if (travelProfile) return `/${target}/${target==='pt'?'viagens':'travelling'}/${travelProfile[1]}`;
    // Keep the restaurant ID when changing language on a profile.
    const restaurantPath = path.match(/^\/(?:en\/restaurants|pt\/restaurantes)(\/.*)?$/);
    if (restaurantPath) {
      const currentSuffix = restaurantPath[1] ?? '';
      const suffix = currentSuffix === '/submit' || currentSuffix === '/registar'
        ? (target === 'pt' ? '/registar' : '/submit')
        : currentSuffix;
      return `/${target}/${target === 'pt' ? 'restaurantes' : 'restaurants'}${suffix}`;
    }
    if (visitorProfile) return target === 'pt'
      ? `/pt/profissionais/perfil/${visitorProfile[1]}`
      : `/en/professionals/profile/${visitorProfile[1]}`;
    const suffix = path.startsWith('/en/professionals') || path.startsWith('/pt/profissionais') ? (target === 'pt' ? '/profissionais' : '/professionals')
      : path.startsWith('/en/cards') || path.startsWith('/pt/cartoes') ? (target === 'pt' ? '/cartoes' : '/cards')
      : path.startsWith('/en/restaurants/submit') || path.startsWith('/pt/restaurantes/registar') ? (target === 'pt' ? '/restaurantes/registar' : '/restaurants/submit')
      : path.startsWith('/en/restaurants') || path.startsWith('/pt/restaurantes') ? (target === 'pt' ? '/restaurantes' : '/restaurants')
      : path.startsWith('/en/about') || path.startsWith('/pt/sobre') ? (target === 'pt' ? '/sobre' : '/about')
      : path === '/en/account' || path === '/pt/conta' ? (target === 'pt' ? '/conta' : '/account')
      : path.startsWith('/en/signin') || path.startsWith('/pt/entrar') ? (target === 'pt' ? '/entrar' : '/signin')
      : path.startsWith('/en/signup') || path.startsWith('/pt/registar') ? (target === 'pt' ? '/registar' : '/signup')
      : path.startsWith('/en/menu-editor') || path.startsWith('/pt/editor-ementa') ? (target === 'pt' ? '/editor-ementa' : '/menu-editor')
      : path.startsWith('/en/owner/demo') || path.startsWith('/pt/proprietario/demo') ? (target === 'pt' ? '/proprietario/demo' : '/owner/demo')
      : '';
    return `/${target}${suffix}`;
  };

  const languagePath = (target: 'pt' | 'en') => {
    const destination = baseLanguagePath(target);
    if ((!internationalReturn && !nationalReturn) || isFindMe || path === '/findme/opportunities' || isStaffDemand || isPersonalDemand) return destination;
    return destination + (destination.includes('?') ? '&' : '?') + (nationalReturn ? 'from=national-business' : 'from=international-business');
  };

  // Dismiss the menu when the visitor clicks elsewhere or presses Escape.
  useEffect(() => {
    function handleOutsidePointer(event: PointerEvent) {
      for (const menu of [languageRef.current, mobileRef.current]) {
        if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        for (const menu of [languageRef.current]) {
          if (menu?.open) { menu.open = false; menu.querySelector('summary')?.focus(); }
        }
      }
    }
    document.addEventListener('pointerdown', handleOutsidePointer);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointer);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Close menus after navigating, including browser back/forward.
  useEffect(() => {
    if (languageRef.current) languageRef.current.open = false;
    if (mobileRef.current) mobileRef.current.open = false;
  }, [path]);

  const switchLanguage = () => {
    // Language links navigate normally; do not force a jump to Digital Connections.
    if (languageRef.current) languageRef.current.open = false;
    if (mobileRef.current) mobileRef.current.open = false;
  };

  const navLinkClass = 'rounded-md text-[#F2C94C] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C94C]';
  const languageOptionClass = (target: 'pt' | 'en') =>
    `flex min-h-11 items-center justify-center rounded-lg border px-3 py-2 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C94C] ${lang === target ? 'border-[#d4af37] bg-[#d4af37] text-[#171717]' : 'border-[#b28b29] text-[#F2C94C] hover:bg-white/10'}`;

  const languageMenu = (
    <details ref={languageRef} className="group relative">
      <summary aria-label={lang === 'pt' ? 'Escolher idioma' : 'Choose language'}
        className="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-2 text-[#F2C94C] hover:text-white group-open:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C94C] [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true">🌐</span><span>{lang.toUpperCase()}</span><span aria-hidden="true" className="text-xs transition-transform group-open:rotate-180">▾</span>
      </summary>
      <div className="absolute right-0 top-full z-[70] mt-2 w-48 rounded-xl border border-[#b28b29] bg-[#22262D] p-3 text-sm shadow-2xl">
        <p className="mb-2 text-xs font-semibold text-[#d8c68d]">{lang === 'pt' ? 'Idioma' : 'Language'}</p>
        <div className="grid grid-cols-2 gap-2">
          <Link href={languagePath('pt')} hrefLang="pt" lang="pt" aria-label="Português" aria-current={lang === 'pt' ? 'page' : undefined}
            onClick={switchLanguage} className={languageOptionClass('pt')}>
            PT {lang === 'pt' ? '✓' : ''}
          </Link>
          <Link href={languagePath('en')} hrefLang="en" lang="en" aria-label="English" aria-current={lang === 'en' ? 'page' : undefined}
            onClick={switchLanguage} className={languageOptionClass('en')}>
            EN {lang === 'en' ? '✓' : ''}
          </Link>
        </div>
      </div>
    </details>
  );


  return (
<header className={`sticky top-0 z-50 w-full max-w-full bg-[#22262D] shadow-sm`}>   
      <div className="page-rail flex min-w-0 items-center justify-between gap-3 py-3">
       <Link
  href={(path === '/staff/review/banks' || path === '/staff/review/banks/services') ? '/staff/review' : bankSubpage ? (lang==='pt'?'/pt/bancos':'/en/banks') : path === '/staff/review/industry' ? '/staff/review' : industryRoute ? (industryProfile && industrySector ? industryPath(lang,industrySector) : industrySector || industryRegistration ? industryPath(lang) : nationalPath) : isStaffDemand ? '/staff/review' : isPersonalDemand ? communityPath : researchReturn ? `/${lang}/aeis#meacha-plus` : meachaReturn ? findMeHref : nationalReturn ? nationalPath : internationalReturn ? internationalPath : logoReturnsToAeis ? `/${lang}/aeis#research-streams` : logoReturnsToAccommodation ? accommodationPath : logoReturnsToTravel ? travelPath : logoReturnsToCommunity ? communityPath : `/${lang}`}
  className="inline-flex min-w-0 shrink-0 items-center gap-2 rounded-md text-lg font-bold sm:gap-3 sm:text-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C94C]"
  aria-label={(path === '/staff/review/banks' || path === '/staff/review/banks/services') ? 'Return to Staff Review' : bankSubpage ? (lang==='pt'?'Voltar aos bancos':'Return to banks') : path === '/staff/review/industry' ? 'Return to Staff Review' : industryRoute ? (industryProfile && industrySector ? (lang === 'pt' ? 'Voltar aos produtores' : 'Return to producers') : industrySector || industryRegistration ? (lang === 'pt' ? 'Voltar à Ligação Industrial' : 'Return to Industry Connection') : (lang === 'pt' ? 'Voltar aos Negócios Nacionais' : 'Return to National Business')) : isStaffDemand ? (lang === 'pt' ? 'Voltar à análise da equipa' : 'Return to Staff Review') : isPersonalDemand ? (lang === 'pt' ? 'Voltar à Comunidade' : 'Return to Community') : researchReturn ? (lang === 'pt' ? 'Voltar à investigação AngolaLab' : 'Return to AngolaLab Research') : meachaReturn ? (lang === 'pt' ? 'Voltar ao MeAcha' : 'Return to FindMe') : nationalReturn ? (lang === 'pt' ? 'Voltar aos Negócios Nacionais' : 'Return to National Business') : internationalReturn ? (lang === 'pt' ? 'Voltar aos Negócios Internacionais' : 'Return to International Business') : logoReturnsToAeis ? (lang === 'pt' ? 'Áreas de investigação' : 'Research streams') : logoReturnsToAccommodation ? (lang === 'pt' ? 'Alojamentos AngolaLab' : 'AngolaLab Accommodation') : logoReturnsToTravel ? (lang === 'pt' ? 'Viagens AngolaLab' : 'AngolaLab Travelling') : logoReturnsToCommunity
    ? (lang === 'pt' ? 'Comunidade da AngolaLab' : 'AngolaLab Community')
    : (lang === 'pt' ? 'Página inicial da AngolaLab' : 'AngolaLab home')}
>
  <Image
    src="/angolalab-icon-gold3.png"
    alt=""
    width={36}
    height={36}
    className="rounded-full"
    priority
  />

  <span className="flex flex-col items-start leading-tight">
    <span><span className="text-emerald-600">Angola</span><span className="text-[#F2C94C]">Lab</span></span>
    <span className="mt-0.5 text-xs font-semibold text-[#F2C94C]">AEIS</span>
  </span>
</Link>
        <nav aria-label="Main navigation" className="hidden min-w-0 flex-wrap items-center justify-end gap-x-4 gap-y-2 text-sm xl:ml-auto xl:flex">
          {lang === 'pt' ? (
            <>
              <Link href={findMeHref} className={navLinkClass} aria-current={isFindMe ? 'page' : undefined}>MeAcha</Link>
              <Link href={nationalPath} className={navLinkClass + ' whitespace-nowrap'}>Negócios Nacionais</Link>
              <Link href={currencyMarketHref} prefetch={false} className={navLinkClass + ' whitespace-nowrap'}>Mercado Cambial</Link>
              <Link href={communityPath} className={navLinkClass} aria-current={path === communityPath ? 'page' : undefined}>Comunidade</Link>
              <Link href={internationalPath} className={navLinkClass + ' whitespace-nowrap'} aria-current={path === internationalPath ? 'page' : undefined}>Negócios Internacionais</Link>
              <Link href="/pt/sobre" className={navLinkClass}>Sobre Nós</Link>
              {languageMenu}
              <Link href="/pt/entrar" className={navLinkClass}>Entrar</Link>
              <Link href="/pt/registar" className="shrink-0 whitespace-nowrap rounded-lg bg-emerald-600 px-2.5 py-2 font-semibold text-white hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C94C] sm:px-4">Criar Conta</Link>
            </>
          ) : (
            <>
              <Link href={findMeHref} className={navLinkClass} aria-current={isFindMe ? 'page' : undefined}>FindMe</Link>
              <Link href={nationalPath} className={navLinkClass + ' whitespace-nowrap'}>National Business</Link>
              <Link href={currencyMarketHref} prefetch={false} className={navLinkClass + ' whitespace-nowrap'}>Currency Market</Link>
              <Link href={communityPath} className={navLinkClass} aria-current={path === communityPath ? 'page' : undefined}>Community</Link>
              <Link href={internationalPath} className={navLinkClass + ' whitespace-nowrap'} aria-current={path === internationalPath ? 'page' : undefined}>International Business</Link>
              <Link href="/en/about" className={navLinkClass}>About Us</Link>
              {languageMenu}
              <Link href="/en/signin" className={navLinkClass}>Sign In</Link>
              <Link href="/en/signup" className="shrink-0 whitespace-nowrap rounded-lg bg-emerald-600 px-2.5 py-2 font-semibold text-white hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C94C] sm:px-4">Create Account</Link>
            </>
          )}
        </nav>
        <details ref={mobileRef} className="group relative ml-auto xl:hidden">
          <summary aria-label={lang === 'pt' ? 'Abrir menu de navegação' : 'Open navigation menu'}
            className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md px-2 py-2 text-sm font-semibold text-[#F2C94C] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C94C] [&::-webkit-details-marker]:hidden">
            <span aria-hidden="true" className="text-lg">☰</span>
            {lang === 'pt' ? 'Menu' : 'Menu'}
            <span aria-hidden="true" className="text-xs group-open:rotate-180">▾</span>
          </summary>
          <nav aria-label={lang === 'pt' ? 'Navegação móvel' : 'Mobile navigation'}
            className="absolute right-0 top-full z-[80] mt-3 w-[min(20rem,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-xl border border-[#b28b29] bg-[#22262D] p-3 text-sm shadow-2xl">
            <div className="flex flex-col gap-1">
              <Link href={findMeHref} onClick={switchLanguage} aria-current={isFindMe ? 'page' : undefined} className="rounded-lg px-3 py-3 text-[#F2C94C] hover:bg-white/10">{lang === 'pt' ? 'MeAcha' : 'FindMe'}</Link>
              <Link href={nationalPath} onClick={switchLanguage} className="rounded-lg px-3 py-3 text-[#F2C94C] hover:bg-white/10">{lang === 'pt' ? 'Negócios Nacionais' : 'National Business'}</Link>
              <Link href={currencyMarketHref} prefetch={false} onClick={switchLanguage} className="rounded-lg px-3 py-3 text-[#F2C94C] hover:bg-white/10">{lang === 'pt' ? 'Mercado Cambial' : 'Currency Market'}</Link>
              <Link href={communityPath} onClick={switchLanguage} aria-current={path === communityPath ? 'page' : undefined} className="rounded-lg px-3 py-3 text-[#F2C94C] hover:bg-white/10">{lang === 'pt' ? 'Comunidade' : 'Community'}</Link>
              <Link href={internationalPath} onClick={switchLanguage} aria-current={path === internationalPath ? 'page' : undefined} className="rounded-lg px-3 py-3 text-[#F2C94C] hover:bg-white/10">{lang === 'pt' ? 'Negócios Internacionais' : 'International Business'}</Link>
              <Link href={lang === 'pt' ? '/pt/sobre' : '/en/about'} className="rounded-lg px-3 py-3 text-[#F2C94C] hover:bg-white/10">{lang === 'pt' ? 'Sobre Nós' : 'About Us'}</Link>
              <div className="my-1 border-t border-[#585047]" />
              <p className="px-3 pt-2 text-xs font-semibold text-[#d8c68d]">{lang === 'pt' ? 'Idioma' : 'Language'}</p>
              <div className="grid grid-cols-2 gap-2 px-3 py-2">
                <Link href={languagePath('pt')} hrefLang="pt" lang="pt" onClick={switchLanguage}
                  aria-label="Português" aria-current={lang === 'pt' ? 'page' : undefined} className={languageOptionClass('pt')}>PT {lang === 'pt' ? '✓' : ''}</Link>
                <Link href={languagePath('en')} hrefLang="en" lang="en" onClick={switchLanguage}
                  aria-label="English" aria-current={lang === 'en' ? 'page' : undefined} className={languageOptionClass('en')}>EN {lang === 'en' ? '✓' : ''}</Link>
              </div>
              <div className="my-1 border-t border-[#585047]" />
              <Link href={lang === 'pt' ? '/pt/entrar' : '/en/signin'} className="rounded-lg px-3 py-3 text-[#F2C94C] hover:bg-white/10">{lang === 'pt' ? 'Entrar' : 'Sign In'}</Link>
              <Link href={lang === 'pt' ? '/pt/registar' : '/en/signup'} className="rounded-lg bg-emerald-600 px-3 py-3 text-center font-semibold text-white hover:bg-emerald-700">{lang === 'pt' ? 'Criar Conta' : 'Create Account'}</Link>
            </div>
          </nav>
        </details>
      </div>
      <div className="w-full h-0.5 bg-[#F2C94C]" />
    </header>
  );
}
