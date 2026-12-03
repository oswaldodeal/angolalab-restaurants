import {findDestination} from '@/lib/destinations';
export default function DestinationImage({destination,language}:{destination:string;language:'pt'|'en'}){
 const d=findDestination(destination),pt=language==='pt';
 return <div className="relative aspect-[16/10] overflow-hidden bg-[#f3f2ef]">{d?.image?<><img src={d.image.src} alt={d[language]} className="h-full w-full object-cover"/>{d.image.kind==='illustration'&&<span className="absolute bottom-2 left-2 rounded bg-white px-2 py-1 text-xs">{pt?'Imagem ilustrativa':'Illustrative image'}</span>}</>:<div className="flex h-full flex-col items-center justify-center gap-2 text-center text-[#555]"><span className="text-2xl font-semibold text-[#92751d]">{d?.[language]??(pt?'Destino':'Destination')}</span><span className="text-xs">{pt?'Imagem em preparação':'Image pending approval'}</span></div>}</div>;
}
