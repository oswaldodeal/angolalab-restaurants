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
// Topic matches are evidence from published text, not verified expertise.
export const technologyTopics = {
 networks:{pt:'Redes de Computadores',en:'Computer networks',pattern:/\b(redes? (?:de co[mn]putadores|informaticas?|de dados)|computer networks?|networking|network infrastructure|infraestrutura de rede)\b/,related:/\b(cisco|ccna|routing|switching|roteamento|tcp ip|firewalls?)\b/},
 programming:{pt:'Programação',en:'Programming',pattern:/\b(programacao|pogramacao|programming|coding|codificacao)\b/,related:/\b(programar|programado|programada|python|javascript|typescript|java|pascal|software|desenvolvimento web|web development)\b/},
 software:{pt:'Desenvolvimento de Software',en:'Software development',pattern:/\b(software|desenvolvimento de sistemas|software development|software engineering|engenharia de software)\b/,related:/\b(programacao|programming|coding|desenvolvimento web|web development|python|javascript|typescript|java)\b/},
 web:{pt:'Desenvolvimento Web',en:'Web development',pattern:/\b(desenvolvimento web|web development|web design|design web|websites?)\b/,related:/\b(html|css|javascript|typescript|react|next js)\b/},
 databases:{pt:'Bases de Dados',en:'Databases',pattern:/\b(bases? de dados|bancos? de dados|databases?)\b/,related:/\b(sql|sqlite|postgresql|mysql|mongodb)\b/},
 security:{pt:'Segurança Informática',en:'Cybersecurity',pattern:/\b(ciberseguranca|seguranca informatica|cybersecurity|cyber security|network security|seguranca de redes)\b/,related:/\b(firewalls?|penetration testing|testes de penetracao)\b/},
 ai:{pt:'Inteligência Artificial',en:'Artificial intelligence',pattern:/\b(inteligencia artificial|artificial intelligence|machine learning|aprendizagem automatica)\b/,related:/\b(modelos de linguagem|language models|redes neuronais|neural networks)\b/},
} as const;
type TechnologyTopic=keyof typeof technologyTopics;
export type CollaborationRequest={sector:Sector;place:typeof places[number]|null;topics?:TechnologyTopic[]};
export const correspondenceLevels={
 direct:{pt:'Correspondência directa',en:'Direct match'},
 related:{pt:'Correspondência relacionada',en:'Related match'},
 general:{pt:'Correspondência geral',en:'General match'},
} as const;
type CorrespondenceLevel=keyof typeof correspondenceLevels;
function topics(text:string){return (Object.keys(technologyTopics) as TechnologyTopic[]).filter(key=>technologyTopics[key].pattern.test(text));}
function normal(value:string){return value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
function sectors(text:string){return (Object.keys(collaborationSectors) as Sector[]).filter(key=>collaborationSectors[key].pattern.test(text)||(key==='technology'&&topics(text).length>0));}
function locations(text:string){return places.filter(place=>new RegExp('\\b'+normal(place)+'\\b').test(text)).filter(place=>!places.some(other=>other!==place&&normal(other).includes(normal(place))&&new RegExp('\\b'+normal(other)+'\\b').test(text)));}
export function parseCollaborationRequest(title:string,body:string):CollaborationRequest|null{
 const text=normal(title+' '+body);
 if(/\b(nao|not|never|sem|without)\b/.test(text))return null;
 // Explicit requests to collaborate do not need to mention a project or a location.
 // Require a positive request, not simply a discussion of collaboration.
 const explicitCollaboration=/\b(colaborar|colaboracao|collaborate|collaboration|collaborating|collaborator|collaborators)\b/.test(text);
 const directCollaboration=/\b(?:(?:gostaria de|gostariamos de|quero|queremos|pretendo|pretendemos|desejo|desejamos|procuro|procuramos|busco|buscamos|interessad[oa] em) (?:poder )?colaborar|(?:procuro|procuramos|busco|buscamos|a procura de|em busca de) (?:uma? )?(?:colaboracao|colaboradores?)|(?:would like to|want to|wish to|hope to|interested in) collaborat(?:e|ing)|(?:looking for|searching for|seeking) (?:a |some )?(?:collaboration|collaborators?))\b/.test(text);
 const search=/\b(procuro|procuramos|a procura de|em busca de|busco|looking for|searching for|seeking)\b/.test(text);
 const project=/\b(projectos?|projetos?|projects?|investigacao|pesquisa|research)\b/.test(text);
 // Reject procurement, job-seeking and advertisements rather than treating them as research collaboration.
 if(/\b(comprar|vender|vendemos|fornecemos|distribuimos|buy|sell|we supply|we distribute|empregos?|job|jobs|vacancy|vacancies|vagas? de emprego)\b/.test(text))return null;
 const found=sectors(text), regions=locations(text);
 if(found.length!==1||regions.length>1)return null;
 const directProjectSearch=/\b(?:procuro|procuramos|a procura de|em busca de|busco|looking for|searching for|seeking) (?:(?:um|uma|uns|umas|a|an|some|novos?|new|tecnologicos?|technology|software|computer|networks?|computing|programming|networking|database|cybersecurity) )*(?:projectos?|projetos?|projects?|investigacao|pesquisa|research)\b/.test(text);
 if(!directCollaboration&&!(search&&project&&(explicitCollaboration||(found[0]==='technology'&&directProjectSearch))))return null;
 return {sector:found[0],place:regions[0]??null,...(found[0]==='technology'?{topics:topics(text)}:{})};
}
export function collaborationRelevance(request:CollaborationRequest,row:Record<string,string|null>){
 const versions=[[row.title,row.description],[row.translated_title,row.translated_description]].map(([title,body])=>({title:normal(title??''),body:normal(body??'')}));
 const requested=request.topics??[];
 let best:{level:CorrespondenceLevel;topics:TechnologyTopic[];score:number}|null=null;
 for(const {title,body} of versions){
  const text=title+' '+body,regions=locations(text);
  if(request.place!==null&&(regions.length!==1||regions[0]!==request.place))continue;
  const direct=requested.filter(key=>technologyTopics[key].pattern.test(title));
  const related=requested.filter(key=>technologyTopics[key].pattern.test(body)||technologyTopics[key].related.test(text));
  const sectorMatch=sectors(text).includes(request.sector);
  if(!sectorMatch&&!direct.length&&!related.length)continue;
  const level:CorrespondenceLevel=direct.length?'direct':related.length?'related':'general';
  const score=direct.length?300+direct.length*10+related.length:related.length?200+related.length:100;
  const hit={level,topics:direct.length?direct:related,score};
  if(!best||score>best.score)best=hit;
 }
 return best;
}
export function matchesCollaborationProject(request:CollaborationRequest,row:Record<string,string|null>){
 return collaborationRelevance(request,row)!==null;
}
// Ranking happens before the display limit. Equal scores retain database recency order.
export function rankCollaborationProjects<T extends Record<string,string|null>>(request:CollaborationRequest,rows:T[]){
 return rows.flatMap(row=>{const relevance=collaborationRelevance(request,row);return relevance?[{row,relevance}]:[];})
  .sort((a,b)=>b.relevance.score-a.relevance.score);
}

// Use the same eligibility rule when rendering the community link and validating
// the published request at the server. A business publication remains excluded.
export const collaborationPostWhere="p.id=? AND p.status='published' AND COALESCE(p.restaurant_id,'')='' AND COALESCE(p.post_type,p.extended_kind,p.kind_override,p.kind) IN ('project','technology','question')";
export function parseCollaborationPost(kind:string,title:string,body:string,businessId?:string|null){
 if(businessId||!['project','technology','question'].includes(kind))return null;
 return parseCollaborationRequest(title,body);
}
