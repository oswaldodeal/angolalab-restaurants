import 'server-only';
import Link from 'next/link';
import {auth} from '@clerk/nextjs/server';
import {relationshipContext,relationshipEdges} from '@/lib/community-relationships';
import ProfessionalConnections from './ProfessionalConnections';
import CommunityRelationshipForm from './CommunityRelationshipForm';
export default async function CommunityRelationships({route,language}:{route:string;language:'pt'|'en'}){
 const pt=language==='pt',base=pt?'/pt/profissionais/perfil/':'/en/professionals/profile/';
 try{const profiles=await relationshipContext();const target=profiles.find(p=>p.route===route);if(!target)return null;
 const {userId}=await auth();const own=Boolean(userId&&target.owners.includes(userId));const edges=await relationshipEdges(target.key);
 const followers=profiles.filter(p=>edges.some(e=>e.source===p.key&&e.target===target.key));const following=profiles.filter(p=>edges.some(e=>e.target===p.key&&e.source===target.key));
 const actors=userId?profiles.filter(p=>p.owners.includes(userId)&&p.key!==target.key).map(p=>({route:p.route,name:p.name,following:followers.some(x=>x.key===p.key),back:following.some(x=>x.key===p.key)})):[];
 return <><section className="mt-5 rounded-xl border border-[#ded8c5] p-4"><h2 className="font-semibold">{pt?'Relações na Comunidade':'Community relationships'}</h2><p className="mt-2 text-sm">{followers.length} {pt?'Seguidores':'Followers'} · {following.length} {pt?'A seguir':'Following'}</p>{own&&<div className="mt-3 space-y-3">{[{label:pt?'Seguidores':'Followers',items:followers},{label:pt?'A seguir':'Following',items:following}].map(group=><details key={group.label}><summary className="cursor-pointer font-semibold">{group.label}</summary>{group.items.map(p=><p key={p.route}><Link className="text-emerald-800 underline" href={base+p.route}>{p.name}</Link></p>)}</details>)}</div>}{actors.length>0?<CommunityRelationshipForm target={route} actors={actors} language={language}/>:!userId?<Link href={pt?'/pt/entrar':'/en/signin'}>{pt?'Inicie sessão para seguir':'Sign in to follow'}</Link>:!own?<p className="text-sm">{pt?'Publique primeiro o seu perfil na Comunidade.':'Publish your Community profile first.'}</p>:null}</section><ProfessionalConnections route={route} language={language}/></>;
 }catch{return <p className="mt-3 text-sm">{pt?'Relações temporariamente indisponíveis.':'Relationships temporarily unavailable.'}</p>;}
}
