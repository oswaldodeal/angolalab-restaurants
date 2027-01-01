import Link from 'next/link';
import AngolaLabIllustrationMark from './AngolaLabIllustrationMark';
import type { ReactNode } from 'react';
import { talentTypes,talentStages,talentType,talentStage,talentPath,talentWorkAvailabilityLabel,type TalentLanguage } from '@/lib/talent-project-fields';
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
 const authorPhoto=!staffPreview&&row.status==='published'&&row.image_source!=='none'&&row.author_has_photo==='1'
  ?<img src={'/api/talent/author-photo/'+row.id} alt={(pt?'Fotografia de perfil de ':'Profile photo of ')+(row.author_name??'')} className="pointer-events-none absolute left-2 top-2 z-[1] h-12 w-12 rounded-full border-2 border-white bg-white object-cover shadow-md sm:h-14 sm:w-14" loading="lazy" referrerPolicy="no-referrer"/>:null;
 const workAvailable=row.status==='published'&&row.available_for_work==='1';
 const workBadge=workAvailable?<span className="absolute right-2 top-2 z-[1] max-w-[60%] rounded-md bg-emerald-800 px-2 py-1 text-center text-xs font-semibold leading-tight text-white shadow-md">{talentWorkAvailabilityLabel[language]}</span>:null;
 if(compact){
  const href=talentPath(language)+'?project='+row.id;
  const kind=talentType(row.kind)?talentTypes[row.kind][language]:'';
  const stage=talentStage(row.stage)?talentStages[row.stage][language]:'';
  const translation=useTranslation?(pt?'Tradução revista pela AngolaLab':'Translation reviewed by AngolaLab'):(!source||source!==language)?(pt?'Texto original · tradução ainda não revista':'Original text · translation not yet reviewed'):'';
  return <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#ded8c5] bg-white hover:border-[#b18d32]">
   <Link href={href} className="block focus-visible:outline-2 focus-visible:-outline-offset-2">
    {row.image_source!=='none'?<div className="relative aspect-video overflow-hidden"><img src={'/api/talent/image/'+row.id} alt={displayTitle??''} className={'block h-full w-full object-cover'+(row.image_source==='angolalab-ai'?' scale-[1.1] origin-top':'')} loading="lazy"/>{authorPhoto}{workBadge}{row.image_source==='angolalab-ai'&&<AngolaLabIllustrationMark language={language}/>}</div>:<div className="relative flex aspect-video items-center justify-center bg-[#e9e5db] text-[#76570f]">{kind}{workBadge}</div>}
    <div className="flex h-40 min-w-0 flex-col p-4">
     <p className="truncate text-xs font-semibold text-[#76570f]">{kind}</p>
     <h3 lang={displayLanguage} title={displayTitle??''} className="mt-1 line-clamp-2 min-h-12 break-words font-semibold leading-6">{displayTitle}</h3>
     <p title={row.author_name??''} className="truncate text-sm text-emerald-800">{pt?'Autor:':'Author:'} {row.author_name}</p>
     <p title={stage} className="mt-1 truncate text-xs font-semibold text-[#555]">{stage}</p>
     {translation&&<p title={translation} className="mt-auto truncate text-xs text-[#555]">{translation}</p>}
    </div>
   </Link>
   <div className={'mt-auto grid gap-2 px-4 pb-4 '+(children?'grid-cols-2':'grid-cols-1')}>
    <Link href={href} className="flex min-h-10 items-center justify-center rounded-lg border border-[#b18d32] px-2 py-2 text-center text-sm font-semibold leading-tight text-[#76570f] hover:bg-[#fbf7ed]">{pt?'Ver projecto':'View project'}</Link>
    {children}
   </div>
  </article>;
 }
 return <article className="min-w-0 overflow-hidden rounded-xl border border-[#ded8c5] bg-white">
  {row.image_source!=='none'&&<div><div className="relative aspect-video overflow-hidden"><img src={(staffPreview?'/staff/review/talent/image/':'/api/talent/image/')+row.id} alt={displayTitle??''} className={'block h-full w-full object-cover'+(row.image_source==='angolalab-ai'?' scale-[1.1] origin-top':'')} loading="lazy"/>{authorPhoto}{workBadge}{row.image_source==='angolalab-ai'&&<AngolaLabIllustrationMark language={language}/>}</div></div>}
  <div className="space-y-2 p-5">
   <p className="text-sm font-semibold text-[#76570f]">{talentType(row.kind)?talentTypes[row.kind][language]:''}</p>
   <h2 lang={displayLanguage} className="break-words text-xl font-semibold">{displayTitle}</h2>
   <p className="break-words text-sm text-emerald-800">{pt?'Autor:':'Author:'} {row.author_name}</p>
   {row.image_source==='none'&&workAvailable&&<p className="text-sm font-semibold text-emerald-800">{talentWorkAvailabilityLabel[language]}</p>}
   <p className="text-sm font-semibold">{talentStage(row.stage)?talentStages[row.stage][language]:''}</p>
   <p lang={displayLanguage} className="whitespace-pre-wrap break-words text-sm leading-6">{displayDescription}</p>
   {!staffPreview&&!showOriginal&&(useTranslation?<p className="text-xs text-[#555]">{pt?'Tradução revista pela AngolaLab':'Translation reviewed by AngolaLab'}</p>:(!source||source!==language)&&<p className="text-xs text-[#555]">{pt?'Texto original · tradução ainda não revista':'Original text · translation not yet reviewed'}</p>)}
   {row.collaboration!=='none'&&<p className="text-sm font-semibold text-emerald-800">{collaborationLabels[row.collaboration??'']?.[language]}</p>}
   {share&&<Link href={talentPath(language)+'?project='+row.id} className="inline-block text-sm font-semibold text-emerald-800 underline">{pt?'Ver e partilhar projecto':'View and share project'} →</Link>}
   {row.status==='published'&&row.folder_active==='1'&&<div className="mt-4 flex items-start gap-2 border-t border-[#ded8c5] pt-3 text-sm"><span aria-hidden="true" className="text-lg">📁</span><div><p className="font-semibold text-[#76570f]">{pt?'Ficheiros do projecto':'Project files'}</p><p className="text-xs text-[#555]">{pt?'Disponibilidade declarada pelo autor. Partilha privada mediante colaboração aceite.':'Availability declared by the author. Private sharing through an accepted collaboration.'}</p></div></div>}
   {children}
  </div>
 </article>;
}
