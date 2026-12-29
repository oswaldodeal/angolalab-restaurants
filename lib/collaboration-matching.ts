// Conservative, bilingual, text-based discovery; never a verification of location or intent.
export const collaborationSectors = {
 agriculture:{pt:'Agricultura',en:'Agriculture',pattern:/\b(agricultura|agricolas?|agriculture|agricultural|cultivo|crop farming)\b/},
 fisheries:{pt:'Pesca e aquicultura',en:'Fisheries and aquaculture',pattern:/\b(pesca|pescas|piscicultura|aquicultura|fishery|fisheries|aquaculture|fish farming)\b/},
 poultry:{pt:'Avicultura',en:'Poultry',pattern:/\b(avicultura|avicola|poultry)\b/},
 technology:{pt:'Tecnologia',en:'Technology',pattern:/\b(computadores?|computares|computacao|informatica|programacao|pogramacao|programming|software|web development|desenvolvimento (?:web|de software)|computer(?:s| networks?)?|computing|networking|redes? de computadores|tecnologia|technology|it projects?)\b/},
 livestock:{pt:'Pecuária',en:'Livestock',pattern:/\b(pecuaria|pecuario|livestock|cattle farming)\b/},
} as const;
// Pilot vocabulary: explicit place mentions, not geocoding or verified addresses.
const places=['Huambo','Benguela','Luanda','Uíge','Huíla','Bié','Bengo','Cabinda','Cunene','Namibe','Malanje','Zaire','Moxico','Cuando','Cubango','Cuanza Norte','Cuanza Sul','Lunda Norte','Lunda Sul','Icolo e Bengo'] as const;
type Sector=keyof typeof collaborationSectors;
export type CollaborationRequest={sector:Sector;place:typeof places[number]|null};
function normal(value:string){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
function sectors(text:string){return (Object.keys(collaborationSectors) as Sector[]).filter(key=>collaborationSectors[key].pattern.test(text));}
function locations(text:string){return places.filter(place=>new RegExp('\\b'+normal(place)+'\\b').test(text)).filter(place=>!places.some(other=>other!==place&&normal(other).includes(normal(place))&&new RegExp('\\b'+normal(other)+'\\b').test(text)));}
export function parseCollaborationRequest(title:string,body:string):CollaborationRequest|null{
 const text=normal(title+' '+body);
 if(/\b(nao|not|never|sem|without)\b/.test(text))return null;
 if(!/\b(procuro|procuramos|a procura de|em busca de|busco|looking for|searching for|seeking)\b/.test(text))return null;
 if(!/\b(projectos?|projetos?|projects?|investigacao|pesquisa|research)\b/.test(text))return null;
 const found=sectors(text), regions=locations(text);
 if(found.length!==1||regions.length>1)return null;
 const explicitCollaboration=/\b(colaborar|colaboracao|collaborate|collaboration|collaborating|collaborator|collaborators)\b/.test(text);
 // A clear request to find a technology project is a collaboration signal even
 // without the word colaboração or a place. Other sector rules stay unchanged.
 const directProjectSearch=/\b(?:procuro|procuramos|a procura de|em busca de|busco|looking for|searching for|seeking) (?:(?:um|uma|uns|umas|a|an|some|novos?|new|tecnologicos?|technology|software|computer|computing|programming|networking) )*(?:projectos?|projetos?|projects?|investigacao|pesquisa|research)\b/.test(text);
 if(found[0]==='technology'?!explicitCollaboration&&!directProjectSearch:!explicitCollaboration||regions.length!==1)return null;
 return {sector:found[0],place:regions[0]??null};
}
export function matchesCollaborationProject(request:CollaborationRequest,row:Record<string,string|null>){
 return [normal((row.title??'')+' '+(row.description??'')),normal((row.translated_title??'')+' '+(row.translated_description??''))].some(text=>{
  const regions=locations(text);
  return collaborationSectors[request.sector].pattern.test(text)&&(request.place===null||(regions.length===1&&regions[0]===request.place));
 });
}

// Use the same eligibility rule when rendering the community link and validating
// the published request at the server. A business publication remains excluded.
export const collaborationPostWhere="p.id=? AND p.status='published' AND COALESCE(p.restaurant_id,'')='' AND COALESCE(p.post_type,p.extended_kind,p.kind_override,p.kind) IN ('project','technology')";
export function parseCollaborationPost(kind:string,title:string,body:string,businessId?:string|null){
 if(businessId||!['project','technology'].includes(kind))return null;
 return parseCollaborationRequest(title,body);
}
