import Link from 'next/link';
import {auth} from '@clerk/nextjs/server';
import {accountsConfigured} from '@/lib/account-auth';
import {readTalentCollaborations} from '@/lib/talent-collaboration';
import {collaborationReason,collaborationReasons} from '@/lib/talent-collaboration-fields';
import {talentPath,type TalentLanguage} from '@/lib/talent-project-fields';
import {talentMessagesPath} from '@/lib/talent-message-fields';
import {decideTalentCollaboration} from '@/app/talent/collaboration-actions';
const statuses:Record<string,{pt:string;en:string}>={pending:{pt:'Pendente',en:'Pending'},accepted:{pt:'Aceite',en:'Accepted'},declined:{pt:'Recusado',en:'Declined'},withdrawn:{pt:'Retirado',en:'Withdrawn'}};
export default async function TalentCollaborationInbox({language,result}:{language:TalentLanguage;result?:string}){
 const pt=language==='pt',userId=accountsConfigured()?(await auth()).userId:null;
 const rows=userId?await readTalentCollaborations(userId).catch(()=>null):null;
 return <main className="min-h-[65vh] bg-[#f3f2ef] text-[#222]"><section className="page-rail py-10">
  <Link href={pt?'/pt/conta':'/en/account'} className="font-semibold text-emerald-800 underline">← {pt?'A minha conta':'My account'}</Link>
  <h1 className="mt-4 text-3xl font-bold">{pt?'Pedidos de colaboração':'Collaboration requests'}</h1>
  <p className="mt-2 text-sm text-[#555]">{pt?'Pedidos privados relacionados com os teus projectos. Aceitar não partilha contactos nem ficheiros.':'Private project-related requests. Acceptance does not share contact details or files.'}</p>
  {result&&<p role="status" className="mt-4 font-semibold">{result==='saved'?(pt?'Decisão guardada.':'Decision saved.'):(pt?'Não foi possível concluir a acção.':'Unable to complete the action.')}</p>}
  {!userId?<p className="mt-5"><Link href={pt?'/pt/entrar':'/en/signin'} className="font-semibold text-emerald-800 underline">{pt?'Entrar para consultar pedidos':'Sign in to view requests'}</Link></p>:rows===null?<p role="alert" className="mt-5">{pt?'Pedidos temporariamente indisponíveis.':'Requests temporarily unavailable.'}</p>:<div className="mt-6 grid gap-6 lg:grid-cols-2">{(['incoming','outgoing'] as const).map(direction=><section key={direction} className="min-w-0 space-y-3">
   <h2 className="text-xl font-semibold">{direction==='incoming'?(pt?'Recebidos':'Received'):(pt?'Enviados':'Sent')}</h2>
   {!rows.some(r=>r.direction===direction)&&<p className="rounded-lg border bg-white p-4 text-sm">{pt?'Sem pedidos.':'No requests.'}</p>}
   {rows.filter(r=>r.direction===direction).map(r=><article key={r.id} className="space-y-2 rounded-xl border border-[#ded8c5] bg-white p-5">
    <h3 className="break-words font-semibold">{r.project_title}</h3><p className="break-words text-sm text-emerald-800">{direction==='incoming'?(pt?'De: ':'From: ')+(r.sender_name??''):(pt?'Para: ':'To: ')+(r.recipient_name??'')}</p>
    <p className="text-sm font-semibold">{collaborationReason(r.reason)?collaborationReasons[r.reason][language]:''} · {statuses[r.status??'']?.[language]}</p>
    <p className="whitespace-pre-wrap break-words text-sm leading-6">{r.message}</p>
    {r.project_open==='1'&&<Link href={talentPath(language)+'?project='+r.project_id} className="text-sm font-semibold text-emerald-800 underline">{pt?'Ver projecto':'View project'} →</Link>}
    {r.status==='accepted'&&<Link href={talentMessagesPath(language)+'?conversation='+r.id} className="mt-3 block rounded-lg border border-[#b18d32] px-3 py-2 text-center text-sm font-semibold text-emerald-800">{pt?'Abrir conversa':'Open conversation'} →</Link>}
    {r.status==='pending'&&<form action={decideTalentCollaboration} className="flex flex-wrap gap-2 border-t pt-3"><input type="hidden" name="id" value={r.id??''}/><input type="hidden" name="lang" value={language}/>
     {direction==='incoming'?<>{r.project_open==='1'&&<button name="decision" value="accepted" className="rounded-lg bg-emerald-800 px-3 py-2 text-sm font-semibold text-white">{pt?'Aceitar':'Accept'}</button>}<button name="decision" value="declined" className="rounded-lg border border-red-700 px-3 py-2 text-sm text-red-700">{pt?'Recusar':'Decline'}</button></>:<button name="decision" value="withdrawn" className="rounded-lg border border-red-700 px-3 py-2 text-sm text-red-700">{pt?'Retirar pedido':'Withdraw request'}</button>}
    </form>}
   </article>)}
  </section>)}</div>}
  <Link href={talentPath(language)} className="mt-6 inline-block font-semibold text-emerald-800 underline">{pt?'Explorar projectos':'Explore projects'} →</Link>
 </section></main>;
}
