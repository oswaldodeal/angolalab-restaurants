import Link from 'next/link';
import {industryPath,industrySectors,type IndustryLanguage} from '@/lib/industry-sectors';

/** Public business identity only. Never use a private login name, owner ID, or representative. */
export default function IndustryProducerIdentity({name,producerId,sector,language,overlay=false}:{name?:string|null;producerId?:string|null;sector?:string|null;language:IndustryLanguage;overlay?:boolean}){
 const publicName=name?.trim();
 if(!publicName)return null;
 const validSector=industrySectors.find(item=>item.id===sector);
 const href=validSector&&producerId&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(producerId)?industryPath(language,validSector)+'/'+producerId:null;
 const className=overlay?'absolute right-2 top-2 z-[2] max-w-[60%] rounded-lg border border-[#b18d32] bg-white/95 px-2.5 py-1.5 text-xs font-semibold leading-tight text-emerald-900 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 sm:text-sm':'font-semibold text-emerald-800 underline decoration-[#b18d32] underline-offset-2';
 const label=(language==='pt'?'Ver perfil do produtor: ':'View producer profile: ')+publicName;
 const content=<span className={overlay?'line-clamp-2 break-words':undefined}>{publicName}</span>;
 return href?<Link href={href} title={publicName} aria-label={label} className={className}>{content}</Link>:<span title={publicName} className={className}>{content}</span>;
}
