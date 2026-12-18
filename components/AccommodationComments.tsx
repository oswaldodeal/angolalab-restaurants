import 'server-only';
import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { accountsConfigured } from '@/lib/account-auth';
import { accommodationCommentAccount, publicAccommodationComments } from '@/lib/accommodation-comments';
import { removeAccommodationComment } from '@/app/accommodation/comment-actions';
import AccommodationCommentForm from './AccommodationCommentForm';

export default async function AccommodationComments({id,language,showComments=false}:{id:string;language:'pt'|'en';showComments?:boolean}) {
  const pt=language==='pt';
  let comments:Awaited<ReturnType<typeof publicAccommodationComments>>=[];
  let account:Awaited<ReturnType<typeof accommodationCommentAccount>>|null=null;
  let userId:string|null=null,unavailable=false,accountUnavailable=false;
  const configured=accountsConfigured();
  try{comments=await publicAccommodationComments(id);}catch{unavailable=true;}
  if(configured){
    try{({userId}=await auth());if(userId)account=await accommodationCommentAccount(userId,id);}catch{accountUnavailable=true;}
  }
  const latest=account?.own[0];
  const recent=latest?.created_at ? Date.parse(latest.created_at)>Date.now()-86400000 : false;
  const statuses:Record<string,string>=pt?{pending:'Em análise',approved:'Publicado',rejected:'Não publicado',removed:'Removido'}:{pending:'Awaiting review',approved:'Published',rejected:'Not published',removed:'Removed'};
  return <details id="comments" open={showComments} className="group/comments rounded-xl border border-[#ded8c5] bg-white p-6">
    <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center justify-between gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 [&::-webkit-details-marker]:hidden">
      <h2 className="text-xl font-semibold">{pt?'04 · Comentários':'04 · Comments'}</h2>
      <span className="text-sm font-semibold text-emerald-700"><span className="group-open/comments:hidden">{pt?'Ler mais':'Read more'} +</span><span className="hidden group-open/comments:inline">{pt?'Ler menos':'Read less'} −</span></span>
    </summary>
    <p className="mt-3 text-sm text-[#555]">{pt?'Experiências de visitantes, analisadas pela equipa AngolaLab. Não são resultados de investigação independente.':'Visitor experiences, reviewed by AngolaLab staff. They are not independent research outcomes.'}</p>
    {unavailable?<p className="mt-4 text-sm">{pt?'Comentários temporariamente indisponíveis.':'Comments temporarily unavailable.'}</p>:comments.length===0?<p className="mt-4 text-sm text-[#555]">{pt?'Ainda não há comentários publicados.':'No published comments yet.'}</p>:<ul className="mt-4 divide-y divide-[#e9e5db]">{comments.map(c=><li key={c.id} className="py-4"><p className="font-semibold">{c.public_name}</p>{c.author_identity!=='personal'&&<span className="text-xs font-semibold text-emerald-800">{pt?'Conta empresarial verificada':'Verified business account'}</span>}<p className="mt-1 text-xs text-[#555]">{c.created_at?.slice(0,10)}{c.edited_at&&(' · '+(pt?'Editado':'Edited')+' '+c.edited_at.slice(0,10))}</p><p className="mt-2 whitespace-pre-line break-words text-sm">{c.body}</p></li>)}</ul>}
    {!configured||accountUnavailable?<p className="mt-4 text-sm text-[#555]">{pt?'O envio de comentários está indisponível.':'Comment submission is unavailable.'}</p>:account?.owns?<p className="mt-4 text-sm text-[#555]">{pt?'Os proprietários não podem comentar o próprio alojamento.':'Owners cannot review their own property.'}</p>:account?.permission?<>{recent?<p className="mt-3 text-sm text-[#555]">{pt?'Já enviou um comentário nas últimas 24 horas. Pode editar um comentário elegível em baixo.':'You already submitted a comment in the last 24 hours. You can edit an eligible comment below.'}</p>:<AccommodationCommentForm id={id} language={language} identities={account.identities}/>}</>:<Link href={userId?(pt?'/pt/conta':'/en/account')+'#comment-access':(pt?'/pt/entrar':'/en/signin')+'?accommodationReturn='+encodeURIComponent(id)} className="mt-4 inline-flex rounded-lg border border-emerald-700 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50">{userId?(pt?'Pedir autorização para comentar':'Request commenting access'):(pt?'Entrar para comentar':'Sign in to comment')}</Link>}
    {!!account?.own.length&&<div className="mt-5 border-t border-[#ded8c5] pt-4"><h3 className="font-semibold">{pt?'Os meus comentários neste alojamento':'My comments on this property'}</h3><ul className="mt-3 space-y-3">{account.own.map(c=><li key={c.id} className="rounded-lg border border-[#ded8c5] p-3 text-sm"><p className="font-semibold">{statuses[c.status??'']}</p><p className="mt-1 text-xs text-emerald-800">{c.public_name} · {c.author_identity==='personal'?(pt?'Conta pessoal':'Personal account'):(pt?'Conta empresarial':'Business account')}</p><p className="mt-2 break-words whitespace-pre-line">{c.body}</p>{account.permission&&!account.owns&&(['pending','approved'].includes(c.status??'')||(c.status==='removed'&&latest?.id===c.id))&&<details className="mt-3"><summary className="cursor-pointer font-semibold text-emerald-800 underline">{c.status==='removed'?(pt?'Editar e reenviar':'Edit and resubmit'):(pt?'Editar':'Edit')}</summary><AccommodationCommentForm key={c.id+':'+c.version} id={id} language={language} identities={account.identities} edit={{id:c.id??'',body:c.body??'',status:c.status??'',version:c.version??'',identity:c.author_identity??'personal'}}/></details>}{['pending','approved'].includes(c.status??'')&&<form action={removeAccommodationComment} className="mt-2"><input type="hidden" name="id" value={c.id??''}/><input type="hidden" name="accommodationId" value={id}/><button className="text-red-700 underline">{pt?'Remover o meu comentário':'Remove my comment'}</button></form>}</li>)}</ul></div>}
  </details>;
}
