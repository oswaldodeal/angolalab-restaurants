import 'server-only';
import Link from 'next/link';
import {auth} from '@clerk/nextjs/server';
import {activeCommunityIdentity} from '@/lib/active-community-identity';
import {relationshipContext} from '@/lib/community-relationships';
import {connectionRows} from '@/lib/community-connections';
import ConnectionControl from './ConnectionControl';
export default async function ProfessionalConnections({route,language}:{route:string;language:'pt'|'en'}){
 const pt=language==='pt',base=pt?'/pt/profissionais/perfil/':'/en/professionals/profile/';
 try{const {userId}=await auth();if(!userId)return null;
 const profiles=await relationshipContext(),target=profiles.find(p=>p.route===route);if(!target)return null;
 const own=target.owners.includes(userId);
 const active=await activeCommunityIdentity(userId,profiles);
 const actors=active&&active.key!==target.key&&!active.owners.some(o=>target.owners.includes(o))?[active]:[];
 if(!own&&!actors.length)return null;
 const rows=await connectionRows(target.key);
 return <section className="mt-5 rounded-xl border border-[#ded8c5] p-4"><h2 className="font-semibold">{pt?'Conexões profissionais':'Professional connections'}</h2><p className="mt-1 text-sm">{pt?'As conexões exigem aceitação e não partilham contactos privados.':'Connections require acceptance and do not share private contacts.'}</p>{own?<div className="mt-3 space-y-3">{rows.filter(r=>r.status==='pending'||r.status==='accepted').map(r=>{const other=profiles.find(p=>p.key===(r.sender===target.key?r.recipient:r.sender));if(!other)return null;return <div key={other.key} className="border-t pt-2"><Link href={base+other.route} className="font-semibold text-emerald-800 underline">{other.name}</Link>{active?.key===target.key?<ConnectionControl key={r.status+':'+r.sender} source={route} target={other.route} status={r.status==='accepted'?'accepted':r.sender===target.key?'outgoing':'incoming'} language={language}/>:<p className="text-sm">{pt?'Alterne para este perfil para gerir a conexão.':'Switch to this profile to manage the connection.'}</p>}</div>})}{!rows.some(r=>r.status==='pending'||r.status==='accepted')&&<p className="text-sm">{pt?'Sem pedidos ou conexões.':'No requests or connections.'}</p>}</div>:actors.map(a=>{const row=rows.find(r=>r.sender===a.key||r.recipient===a.key);const status=!row?'none':row.status==='pending'?(row.sender===a.key?'outgoing':'incoming'):row.status??'closed';return <div key={a.route} className="mt-3 border-t pt-2"><p className="text-sm font-medium">{pt?'Perfil activo':'Active profile'}: {a.name}</p><ConnectionControl key={status} source={a.route} target={route} status={status} language={language}/></div>})}</section>;
 }catch{return <p className="mt-3 text-sm">{pt?'Conexões temporariamente indisponíveis.':'Connections temporarily unavailable.'}</p>;}
}
