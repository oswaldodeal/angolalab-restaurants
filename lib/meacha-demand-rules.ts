// MP01: conservative, bilingual pilot. No free-text extraction or personal identifiers.
import { CITIES, COUNTRIES } from '@/lib/store';
import { bankingProducts, bankingRequest } from '@/lib/fpp-matching';

// A country-level banking signal is separate from every city-level group.
const angolaNationwide={id:'ao-nationwide',country:'AO',pt:'Âmbito nacional',en:'Nationwide'};
export function demandLocation(city:string|null,country:string|null){
 return city===angolaNationwide.id&&country==='AO'?angolaNationwide:CITIES.find(c=>c.id===city&&c.country===country);
}

export const demandItems = [
 ...bankingProducts,
 {id:'solar-panels',category:'technology',pt:'Painéis solares',en:'Solar panels',pattern:/\b(paineis solares|painel solar|solar panels?)\b/},
 {id:'water-pumps',category:'wholesale',pt:'Bombas de água',en:'Water pumps',pattern:/\b(bombas? de agua|water pumps?)\b/},
 {id:'construction-materials',category:'wholesale',pt:'Material de construção',en:'Construction materials',pattern:/\b(materiais? de construcao|construction materials?|building materials?)\b/},
 {id:'school-supplies',category:'wholesale',pt:'Material escolar',en:'School supplies',pattern:/\b(materiais? escolares?|material escolar|school supplies)\b/},
 {id:'affordable-meal',category:'food',pt:'Refeição económica',en:'Affordable meal',pattern:/\b(refeicao|refeicoes|almoco|jantar|meals?|lunch|dinner)\b/},
] as const;

export function detectDemand(title:string,body:string){
 const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const text=normalize(title+' '+body);
 const ordinaryRequest=/\b(procuro|procuramos|preciso|precisamos|looking for|need|seeking|where can i buy|onde posso comprar)\b/.test(text);
 if(/\b(nao|not|never|scam|fraude|vendemos|fornecemos|we sell|we supply|distribuimos|we distribute)\b/.test(text))return null;
 const items=demandItems.filter(i=>i.pattern.test(text));
 const cities=CITIES.filter(c=>[c.pt,c.en].some(n=>new RegExp('(?:^|[^a-z])'+normalize(n)+'(?:$|[^a-z])').test(text)));
 if(items.length!==1||cities.length>1)return null;
 const item=items[0];
 if(item.category==='finance'?!bankingRequest.test(text):!ordinaryRequest)return null;
 if(item.category==='finance'&&/\b(oferecemos|we offer)\b/.test(text))return null;
 const countries=COUNTRIES.filter(c=>[c.pt,c.en].some(n=>new RegExp('(?:^|[^a-z])'+normalize(n)+'(?:$|[^a-z])').test(text)));
 if(item.category==='finance'&&(countries.length>1||(countries.length===1&&countries[0].id!=='AO')||cities.some(c=>c.country!=='AO')))return null;
 const city=cities[0]??(item.category==='finance'&&countries.length===1&&countries[0].id==='AO'?angolaNationwide:undefined);
 if(!city)return null;
 if(item.id==='affordable-meal'&&!/\b(barat[oa]s?|economic[oa]s?|promocao|desconto|affordable|cheap|discount|offer)\b/.test(text))return null;
 return {item,city};
}
