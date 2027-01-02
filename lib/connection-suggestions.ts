import 'server-only';
import {activeCommunityIdentity} from '@/lib/active-community-identity';
import {relationshipContext} from '@/lib/community-relationships';
import {connectionRows} from '@/lib/community-connections';
import {getFppDirectory} from '@/lib/fpp-community';
import {auth} from '@clerk/nextjs/server';
export type ConnectionSuggestion={route:string;name:string;reasonPt:string;reasonEn:string};
const topics=[
 {pt:'Hotelaria e restauração',en:'Hospitality and catering',pattern:/\b(hotelaria|restauracao|hospitality|catering|restaurant|restaurante|cozinha|culinary)\b/},
 {pt:'Tecnologia e desenvolvimento web',en:'Technology and web development',pattern:/\b(tecnologia|technology|web design|software|programacao|programming|informatica)\b/},
 {pt:'Viagens e turismo',en:'Travel and tourism',pattern:/\b(viagens|travel|turismo|tourism)\b/},
 {pt:'Educação e formação',en:'Education and training',pattern:/\b(educacao|education|formacao|training|ensino|teaching)\b/}
];
export async function connectionSuggestions():Promise<Record<string,ConnectionSuggestion[]>>{
 const {userId}=await auth();if(!userId)return {};
 const identities=await relationshipContext(),directory=await getFppDirectory();
 const route=(p:typeof directory[number])=>(p.travelAgency?'travel-':'')+p.id;
 const data=new Map(directory.map(p=>[route(p),p]));
 const text=(p:typeof directory[number])=>[p.profession,p.skills,p.services,p.travelAgency?'travel':p.business?'restaurant':''].join(' ').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 const result:Record<string,ConnectionSuggestion[]>={};
 const active=await activeCommunityIdentity(userId,identities);
 for(const actor of active?[active]:[]){
 const source=data.get(actor.route);if(!source)continue;
 const existing=await connectionRows(actor.key);
 result[actor.route]=identities.flatMap(target=>{
 if(target.key===actor.key||target.owners.some(o=>actor.owners.includes(o))||existing.some(e=>e.sender===target.key||e.recipient===target.key))return [];
 const p=data.get(target.route);if(!p||(!p.business&&!p.introductions))return [];
 const shared=topics.find(t=>t.pattern.test(text(source))&&t.pattern.test(text(p)));
 if(!shared)return [];
 return [{route:target.route,name:p.name,reasonPt:'Área profissional em comum: '+shared.pt,reasonEn:'Shared professional area: '+shared.en}];
 }).slice(0,5);
 }
 return result;
}
