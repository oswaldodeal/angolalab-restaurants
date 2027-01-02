import {industryRecruitmentPath} from '@/lib/industry-recruitment-path';
import Link from 'next/link';
import AngolaLabIllustrationMark from './AngolaLabIllustrationMark';
import type { ReactNode } from 'react';
import { talentTypes,talentStages,talentType,talentStage,talentPath,talentId,talentWorkAvailabilityLabel,type TalentLanguage } from '@/lib/talent-project-fields';
import type { TalentRow } from '@/lib/talent-projects';
const collaborationLabels:Record<string,{pt:string;en:string}>={
 none:{pt:'',en:''},employment:{pt:'Aberto a oportunidades de emprego',en:'Open to employment opportunities'},university:{pt:'Aberto a colaboração universitária',en:'Open to university collaboration'},research:{pt:'Aberto a colaboração em investigação',en:'Open to research collaboration'},general:{pt:'Aberto a colaboração',en:'Open to collaboration'},
};
export default function TalentProjectCard({row,language,share=false,staffPreview=false,showOriginal=false,compact=false,children}:{row:TalentRow;language:TalentLanguage;share?:boolean;staffPreview?:boolean;showOriginal?:boolean;compact?:boolean;children?:ReactNode}){
 const pt=language==='pt';
 const source=row.source_language==='pt'||row.source_language==='en'?row.source_language:undefined;
 const useTranslation=!staffPreview&&!showOriginal&&Boolean(source&&source!==language&&row.translated_title&&row.translated_description);
 const displayTitle=useTranslation?row.translated_title:row.title;
 const displayDescription=useTranslation?row.translated_description:row.description;
 const displayLanguage=useTranslation?language:source;
 const authorName=row.author_name??'';
 const initials=Array.from(authorName.trim().split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]??'').join('')).join('').toUpperCase()||'–';
 const authorPhoto=!staffPreview&&row.status==='published'&&row.author_has_photo==='1'
  ?<img src={'/api/talent/author-photo/'+row.id} alt={(pt?'Fotografia de perfil de ':'Profile photo of ')+authorName} className="h-9 w-9 shrink-0 rounded-full border border-[#ded8c5] bg-white object-cover" loading="lazy" referrerPolicy="no-referrer"/>
  :<span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e9e5db] text-xs font-semibold text-[#76570f]">{initials}</span>;
 const authorContent=<>{authorPhoto}<span title={authorName} className="min-w-0 truncate text-sm font-medium text-emerald-800">{authorName}</span></>;
 const profileHref=!staffPreview&&row.status==='published'&&talentId(row.author_profile_id)
  ?(pt?'/pt/profissionais/perfil/':'/en/professionals/profile/')+row.author_profile_id:null;
 const authorIdentity=profileHref
  ?<Link href={profileHref} className="flex min-w-0 items-center gap-2 rounded focus-visible:outline-2 focus-visible:outline-offset-2 hover:underline" aria-label={(pt?'Perfil profissional de ':'Professional profile of ')+authorName}>{authorContent}</Link>
  :<div className="flex min-w-0 items-center gap-2" aria-label={(pt?'Autor: ':'Author: ')+authorName}>{authorContent}</div>;
 const workAvailable=row.status==='published'&&row.available_for_work==='1'&&!row.organisation_key;
 const organisationMatch=/^(restaurant|agency|accommodation|producer):([a-zA-Z0-9-]{1,100})$/.exec(row.organisation_key??'');
 const producerSector=({agriculture:['agricultura','agriculture'],fisheries:['pescas','fisheries'],poultry:['avicultura','poultry'],livestock:['pecuaria','livestock']} as Record<string,string[]>)[row.organisation_sector??''];
 const producerHref=organisationMatch?.[1]==='producer'&&producerSector?(pt?'/pt/industria/':'/en/industry-connection/')+producerSector[pt?0:1]+'/'+organisationMatch[2]:null;
 const recruitment=organisationMatch&&row.organisation_hiring==='1'&&!staffPreview&&row.status==='published'&&row.organisation_name
  ?organisationMatch[1]==='producer'?industryRecruitmentPath(language,organisationMatch[2]):(pt?'/pt/conta':'/en/account')+'?'+({restaurant:'restaurant',agency:'agency',accommodation:'accommodationJob'}[organisationMatch[1]] as string)+'='+encodeURIComponent(organisationMatch[2])+'#'+({restaurant:'recruitment',agency:'travel-recruitment',accommodation:'accommodation-recruitment'}[organisationMatch[1]] as string):null;
 const organisationBadge=!staffPreview&&row.status==='published'&&row.organisation_name?<div className="mt-2 text-xs"><p className="text-sm font-semibold text-emerald-800">{pt?'Organização: ':'Organisation: '}{producerHref?<Link href={producerHref} className="text-emerald-800 underline">{row.organisation_name}</Link>:row.organisation_name}</p>{recruitment&&<p className="mt-1 font-semibold text-emerald-800">{pt?'VAGAS DE EMPREGO DISPONÍVEIS':'JOB OPPORTUNITIES AVAILABLE'} <span aria-hidden="true">|</span> <Link href={recruitment} className="text-[#76570f] underline">{pt?'Pergunta sobre vagas':'Ask about vacancies'}</Link></p>}</div>:null;
 const workBadge=workAvailable?<p className="text-xs font-semibold leading-4 text-emerald-800">{talentWorkAvailabilityLabel[language]}</p>:null;
 if(compact){
  const href=talentPath(language)+'?project='+row.id;
  const kind=talentType(row.kind)?talentTypes[row.kind][language]:'';
  const stage=talentStage(row.stage)?talentStages[row.stage][language]:'';
  const translation=useTranslation?(pt?'Tradução revista pela AngolaLab':'Translation reviewed by AngolaLab'):(!source||source!==language)?(pt?'Texto original · tradução ainda não revista':'Original text · translation not yet reviewed'):'';
  return <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#ded8c5] bg-white hover:border-[#b18d32]">
   <Link href={href} className="block focus-visible:outline-2 focus-visible:-outline-offset-2">
    {row.image_source!=='none'?<div className="relative aspect-video overflow-hidden"><img src={'/api/talent/image/'+row.id} alt={displayTitle??''} className={'block h-full w-full object-cover'+(row.image_source==='angolalab-ai'?' scale-[1.1] origin-top':'')} loading="lazy"/>{row.image_source==='angolalab-ai'&&<AngolaLabIllustrationMark language={language}/>}</div>:<div className="relative flex aspect-video items-center justify-center bg-[#e9e5db] text-[#76570f]">{kind}</div>}
   </Link>
    <div className="flex min-h-40 min-w-0 flex-col p-4">
     <p className="truncate text-xs font-semibold text-[#76570f]">{kind}</p>
     <h3 lang={displayLanguage} title={displayTitle??''} className="mt-1 line-clamp-2 min-h-12 break-words font-semibold leading-6"><Link href={href} className="hover:underline focus-visible:outline-2">{displayTitle}</Link></h3>
     {organisationBadge?null:authorIdentity}
     <p title={stage} className="mt-1 truncate text-xs font-semibold text-[#555]">{stage}</p>
     {workBadge}{organisationBadge}{organisationBadge&&row.collaboration!=='none'&&<p className="mt-1 text-xs font-semibold text-emerald-800">{row.collaboration==='employment'?(pt?'Procura profissionais':'Seeking professionals'):(pt?'Procura colaboradores':'Seeking collaborators')}</p>}
     {translation&&<p title={translation} className="mt-auto truncate text-xs text-[#555]">{translation}</p>}
    </div>
   <div className="mt-auto px-4 pb-4">
    <Link href={href} className="flex min-h-10 items-center justify-center rounded-lg border border-[#b18d32] px-2 py-2 text-center text-sm font-semibold leading-tight text-[#76570f] hover:bg-[#fbf7ed]">{pt?'Ver projecto':'View project'}</Link>
   </div>
  </article>;
 }
 return <article className="min-w-0 overflow-hidden rounded-xl border border-[#ded8c5] bg-white">
  {row.image_source!=='none'&&<div><div className="relative aspect-video overflow-hidden"><img src={(staffPreview?'/staff/review/talent/image/':'/api/talent/image/')+row.id} alt={displayTitle??''} className={'block h-full w-full object-cover'+(row.image_source==='angolalab-ai'?' scale-[1.1] origin-top':'')} loading="lazy"/>{row.image_source==='angolalab-ai'&&<AngolaLabIllustrationMark language={language}/>}</div></div>}
  <div className="space-y-2 p-5">
   <p className="text-sm font-semibold text-[#76570f]">{talentType(row.kind)?talentTypes[row.kind][language]:''}</p>
   <h2 lang={displayLanguage} className="break-words text-xl font-semibold">{displayTitle}</h2>
   {organisationBadge?null:authorIdentity}
   {workBadge}{organisationBadge}
   <p className="text-sm font-semibold">{talentStage(row.stage)?talentStages[row.stage][language]:''}</p>
   <p lang={displayLanguage} className="whitespace-pre-wrap break-words text-sm leading-6">{displayDescription}</p>
   {!staffPreview&&!showOriginal&&(useTranslation?<p className="text-xs text-[#555]">{pt?'Tradução revista pela AngolaLab':'Translation reviewed by AngolaLab'}</p>:(!source||source!==language)&&<p className="text-xs text-[#555]">{pt?'Texto original · tradução ainda não revista':'Original text · translation not yet reviewed'}</p>)}
   {row.collaboration!=='none'&&<p className="text-sm font-semibold text-emerald-800">{collaborationLabels[row.collaboration??'']?.[language]}</p>}
   {share&&<Link href={talentPath(language)+'?project='+row.id} className="mt-3 flex min-h-10 items-center justify-center rounded-lg border border-[#b18d32] px-3 py-2 text-center text-sm font-semibold text-[#76570f] hover:bg-[#fbf7ed]">{pt?'Ver projecto':'View project'}</Link>}
   {row.status==='published'&&row.folder_active==='1'&&<div className="mt-4 flex items-start gap-2 border-t border-[#ded8c5] pt-3 text-sm"><span aria-hidden="true" className="text-lg">📁</span><div><p className="font-semibold text-[#76570f]">{pt?'Ficheiros do projecto':'Project files'}</p><p className="text-xs text-[#555]">{pt?'Disponibilidade declarada pelo autor. Partilha privada mediante colaboração aceite.':'Availability declared by the author. Private sharing through an accepted collaboration.'}</p></div></div>}
   {children}
  </div>
 </article>;
}
