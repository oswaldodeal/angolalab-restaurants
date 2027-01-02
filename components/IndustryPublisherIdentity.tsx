import Link from 'next/link';
import type {IndustryLanguage} from '@/lib/industry-sectors';
export default function IndustryPublisherIdentity({name,producerId,profileId,hasPhoto,language,header=false}:{name?:string|null;producerId?:string|null;profileId?:string|null;hasPhoto?:boolean;language:IndustryLanguage;header?:boolean}){
 if(!name)return null;
 const pt=language==='pt';
 const valid=(id?:string|null)=>Boolean(id&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id));
 const initials=Array.from(name.trim().split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]??'').join('')).join('').toUpperCase()||'–';
 const content=<>{hasPhoto&&valid(producerId)?<img src={'/api/industry/publisher-photo/'+producerId} alt={(pt?'Fotografia de perfil de ':'Profile photo of ')+name} className="h-9 w-9 shrink-0 rounded-full border border-[#ded8c5] bg-white object-cover" loading="lazy" referrerPolicy="no-referrer"/>:<span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e9e5db] text-xs font-semibold text-[#76570f]">{initials}</span>}<span className={'min-w-0 break-words text-sm font-medium '+(header?'text-[#f2c94c]':'text-emerald-800')}>{name}</span></>;
 const label=(pt?'Publicado por: ':'Published by: ')+name;
 const classes="flex min-w-0 items-center gap-2 rounded";
 return valid(profileId)?<Link href={(pt?'/pt/profissionais/perfil/':'/en/professionals/profile/')+profileId} className={classes+' hover:underline focus-visible:outline-2 focus-visible:outline-offset-2'} aria-label={label}>{content}</Link>:<div className={classes} aria-label={label}>{content}</div>;
}
