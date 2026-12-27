import AngolaLabIllustrationMark from '@/components/AngolaLabIllustrationMark';
import type { IndustryLanguage } from '@/lib/industry-sectors';

export default function IndustryProductImage({src,name,language,illustration=false}:{src:string;name:string;language:IndustryLanguage;illustration?:boolean}){
 return <div className="relative aspect-video overflow-hidden"><img src={src} alt={illustration?(language==='pt'?'Ilustração de ':'Illustration of ')+name:name} loading="lazy" className={'block h-full w-full object-cover'+(illustration?' scale-[1.1] origin-top':'')}/>{illustration&&<AngolaLabIllustrationMark language={language}/>}</div>;
}
