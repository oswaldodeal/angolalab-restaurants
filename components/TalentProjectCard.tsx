import Link from 'next/link';
import AngolaLabIllustrationMark from './AngolaLabIllustrationMark';
import type { ReactNode } from 'react';
import { talentTypes,talentStages,talentType,talentStage,talentPath,type TalentLanguage } from '@/lib/talent-project-fields';
import type { TalentRow } from '@/lib/talent-projects';
const collaborationLabels:Record<string,{pt:string;en:string}>={
 none:{pt:'',en:''},employment:{pt:'Aberto a oportunidades de emprego',en:'Open to employment opportunities'},university:{pt:'Aberto a colaboração universitária',en:'Open to university collaboration'},research:{pt:'Aberto a colaboração em investigação',en:'Open to research collaboration'},general:{pt:'Aberto a colaboração',en:'Open to collaboration'},
};
export default function TalentProjectCard({row,language,share=false,staffPreview=false,children}:{row:TalentRow;language:TalentLanguage;share?:boolean;staffPreview?:boolean;children?:ReactNode}){
 const pt=language==='pt';
 return <article className="min-w-0 overflow-hidden rounded-xl border border-[#ded8c5] bg-white">
  {row.image_source!=='none'&&<div><div className="relative aspect-video overflow-hidden"><img src={(staffPreview?'/staff/review/talent/image/':'/api/talent/image/')+row.id} alt={row.title??''} className="block aspect-video w-full object-cover" loading="lazy"/>{row.image_source==='angolalab-ai'&&<AngolaLabIllustrationMark/>}</div>{row.image_source==='angolalab-ai'&&<span className="block border-b border-[#ded8c5] bg-[#f8f7f4] px-3 py-1.5 text-right text-xs leading-relaxed text-[#555]">{pt?'Imagem ilustrativa · AngolaLab IA':'Illustrative image · AngolaLab AI'}</span>}</div>}
  <div className="space-y-2 p-5">
   <p className="text-sm font-semibold text-[#76570f]">{talentType(row.kind)?talentTypes[row.kind][language]:''}</p>
   <h2 className="break-words text-xl font-semibold">{row.title}</h2>
   <p className="break-words text-sm text-emerald-800">{row.author_name}</p>
   <p className="text-sm font-semibold">{talentStage(row.stage)?talentStages[row.stage][language]:''}</p>
   <p className="whitespace-pre-wrap break-words text-sm leading-6">{row.description}</p>
   {row.collaboration!=='none'&&<p className="text-sm font-semibold text-emerald-800">{collaborationLabels[row.collaboration??'']?.[language]}</p>}
   {share&&<Link href={talentPath(language)+'?project='+row.id} className="inline-block text-sm font-semibold text-emerald-800 underline">{pt?'Ver e partilhar projecto':'View and share project'} →</Link>}
   {row.status==='published'&&row.folder_active==='1'&&<div className="mt-4 flex items-start gap-2 border-t border-[#ded8c5] pt-3 text-sm"><span aria-hidden="true" className="text-lg">📁</span><div><p className="font-semibold text-[#76570f]">{pt?'Ficheiros do projecto':'Project files'}</p><p className="text-xs text-[#555]">{pt?'Disponibilidade declarada pelo autor. Partilha privada mediante colaboração aceite.':'Availability declared by the author. Private sharing through an accepted collaboration.'}</p></div></div>}
   {children}
  </div>
 </article>;
}
