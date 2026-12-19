// MP01: conservative, bilingual pilot. No free-text extraction or personal identifiers.
import { CITIES } from '@/lib/store';

export const demandItems = [
 {id:'solar-panels',category:'technology',pt:'Painéis solares',en:'Solar panels',pattern:/\b(paineis solares|painel solar|solar panels?)\b/},
 {id:'water-pumps',category:'wholesale',pt:'Bombas de água',en:'Water pumps',pattern:/\b(bombas? de agua|water pumps?)\b/},
 {id:'construction-materials',category:'wholesale',pt:'Material de construção',en:'Construction materials',pattern:/\b(materiais? de construcao|construction materials?|building materials?)\b/},
 {id:'school-supplies',category:'wholesale',pt:'Material escolar',en:'School supplies',pattern:/\b(materiais? escolares?|material escolar|school supplies)\b/},
 {id:'affordable-meal',category:'food',pt:'Refeição económica',en:'Affordable meal',pattern:/\b(refeicao|refeicoes|almoco|jantar|meals?|lunch|dinner)\b/},
] as const;

export function detectDemand(title:string,body:string){
 const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const text=normalize(title+' '+body);
 if(!/\b(procuro|procuramos|preciso|precisamos|looking for|need|seeking|where can i buy|onde posso comprar)\b/.test(text))return null;
 if(/\b(nao|not|never|scam|fraude|vendemos|fornecemos|we sell|we supply|distribuimos|we distribute)\b/.test(text))return null;
 const items=demandItems.filter(i=>i.pattern.test(text));
 const cities=CITIES.filter(c=>[c.pt,c.en].some(n=>new RegExp('(?:^|[^a-z])'+normalize(n)+'(?:$|[^a-z])').test(text)));
 if(items.length!==1||cities.length!==1)return null;
 const item=items[0],city=cities[0];
 if(item.id==='affordable-meal'&&!/\b(barat[oa]s?|economic[oa]s?|promocao|desconto|affordable|cheap|discount|offer)\b/.test(text))return null;
 return {item,city};
}
