import Image from 'next/image';
import type { TalentLanguage } from '@/lib/talent-project-fields';

/** Consistent, accessible on-screen branding for AngolaLab AI illustrations. */
export default function AngolaLabIllustrationMark({language}:{language:TalentLanguage}){
 const label=language==='pt'?'Imagem ilustrativa gerada por IA · AngolaLab':'AI-generated illustrative image · AngolaLab';
 return <span role="img" aria-label={label} title={label} className="pointer-events-none absolute bottom-2 left-2 z-[1] inline-flex items-center gap-1.5 rounded-full bg-[#21252d]/90 py-1 pl-1 pr-2.5 text-xs font-bold tracking-wide text-[#edc75a] shadow-md sm:text-sm"><Image src="/angolalab-icon-gold3.png" alt="" width={36} height={36} className="h-7 w-7 rounded-full object-contain sm:h-9 sm:w-9" /><span>{language==='pt'?'IA':'AI'}</span></span>;
}
