import Link from 'next/link';
import {auth} from '@clerk/nextjs/server';
import {randomUUID} from 'node:crypto';
import {accountsConfigured} from '@/lib/account-auth';
import {listTalentConversations,readTalentConversation} from '@/lib/talent-messages';
import {talentMessagesPath} from '@/lib/talent-message-fields';
import {collaborationInboxPath} from '@/lib/talent-collaboration-fields';
import {talentId,type TalentLanguage} from '@/lib/talent-project-fields';
import TalentPrivateFiles from './TalentPrivateFiles';
import {sendTalentMessage,closeTalentConversation} from '@/app/talent/message-actions';
export type MessagesQuery={conversation?:string;page?:string;result?:string};
export default async function TalentMessagesPage({language,query}:{language:TalentLanguage;query:MessagesQuery}){
 const pt=language==='pt',path=talentMessagesPath(language),userId=accountsConfigured()?(await auth()).userId:null;
 const id=talentId(query.conversation)?query.conversation:undefined;
 const page=typeof query.page==='string'&&/^\d{1,4}$/.test(query.page)?Math.max(1,Number(query.page)):1;
 const url=(n:number)=>path+'?'+new URLSearchParams({...(id?{conversation:id}:{}),page:String(n)}).toString();
 const data=userId&&id?await readTalentConversation(userId,id,page).catch(()=>null):null;
 const list=userId&&!query.conversation?await listTalentConversations(userId,page).catch(()=>null):null;
 const messages:Record<string,string>={'file-shared':pt?'Ficheiro partilhado.':'File shared.','file-revoked':pt?'Partilha revogada e ficheiro eliminado.':'Sharing revoked and file deleted.','file-invalid':pt?'Ficheiro inválido ou não autorizado. Usa TXT/MD em UTF-8 até 128 KB.':'Invalid file or permission missing. Use UTF-8 TXT/MD up to 128 KB.','file-limit':pt?'Conversa indisponível ou limite de ficheiros atingido.':'Conversation unavailable or file limit reached.','file-unavailable':pt?'Não foi possível concluir a acção sobre o ficheiro.':'Unable to complete file action.',sent:pt?'Mensagem enviada.':'Message sent.',closed:pt?'Conversa encerrada.':'Conversation closed.',invalid:pt?'Confirma os dados.':'Check the details.','not-eligible':pt?'Conversa indisponível, mensagem duplicada ou limite diário atingido.':'Conversation unavailable, duplicate message or daily limit reached.'};
 const stamp=(value:string|null)=>value?value.slice(0,16).replace('T',' ')+' UTC':'';
 return <main className="min-h-[65vh] bg-[#f3f2ef] text-[#222]"><section className="page-rail py-10">
  <Link href={pt?'/pt/conta':'/en/account'} className="text-sm font-semibold text-emerald-800 underline">← {pt?'A minha conta':'My account'}</Link>
  <h1 className="mt-4 text-3xl font-bold">{pt?'Mensagens':'Messages'}</h1>
  <p className="mt-2 text-sm text-[#555]">{pt?'Conversas privadas de colaboração aceites.':'Private conversations from accepted collaboration requests.'}</p>
  {query.result&&<p role="status" className="mt-4 text-sm font-semibold">{messages[query.result]??(pt?'Não foi possível concluir a acção.':'Unable to complete the action.')}</p>}
  {!userId?<p className="mt-5"><Link href={pt?'/pt/entrar':'/en/signin'} className="font-semibold text-emerald-800 underline">{pt?'Entrar para consultar mensagens':'Sign in to view messages'}</Link></p>:query.conversation?<>
   <Link href={path} className="mt-4 inline-block text-sm font-semibold text-emerald-800 underline">← {pt?'Todas as conversas':'All conversations'}</Link>
   {!data?<p className="mt-5 rounded-lg border bg-white p-4">{pt?'Conversa indisponível.':'Conversation unavailable.'}</p>:<article className="mt-4 max-w-3xl space-y-4 rounded-xl border border-[#ded8c5] bg-white p-4 sm:p-6">
    <header className="border-b border-[#ded8c5] pb-3"><h2 className="break-words text-xl font-semibold">{data.thread.counterpart}</h2><p className="mt-1 break-words text-sm text-[#555]">{data.thread.project_title}</p></header>
    <details className="rounded-lg border p-3 text-sm"><summary className="cursor-pointer font-semibold">{pt?'Pedido original':'Original request'}</summary><p className="mt-2 whitespace-pre-wrap break-words">{data.thread.message}</p></details>
    <div className="flex flex-wrap items-center justify-between gap-2"><nav className="flex gap-4 text-sm">{data.messages.length>50&&<Link href={url(page+1)} className="underline">{pt?'Mensagens anteriores':'Older messages'}</Link>}{page>1&&<Link href={url(page-1)} className="underline">{pt?'Mais recentes':'Newer messages'}</Link>}</nav><form method="get" action={path}><input type="hidden" name="conversation" value={id}/><button className="rounded-md border px-3 py-2 text-sm">{pt?'Actualizar':'Refresh'}</button></form></div>
    <div className="space-y-3">{data.messages.length===0&&<p className="text-sm text-[#555]">{pt?'Ainda não existem mensagens.':'No messages yet.'}</p>}{data.messages.slice(0,50).reverse().map(m=><div key={m.id} className={'flex '+(m.mine==='1'?'justify-end':'justify-start')}><div className={'max-w-[90%] rounded-xl px-4 py-3 sm:max-w-[80%] '+(m.mine==='1'?'bg-[#e3f2e9]':'bg-[#f3f2ef]')}><p className="break-words text-xs font-semibold text-emerald-800">{m.mine==='1'?(pt?'Tu':'You'):data.thread.counterpart}</p><p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">{m.body}</p><p className="mt-1 text-right text-[11px] text-[#555]">{stamp(m.created_at)}</p></div></div>)}</div>
    <div id="latest" className="scroll-mt-24"/>
    {data.thread.open==='1'?<>
     <form action={sendTalentMessage} className="space-y-3 border-t pt-4"><input type="hidden" name="request_id" value={id}/><input type="hidden" name="message_id" value={randomUUID()}/><input type="hidden" name="lang" value={language}/><label className="block text-sm font-semibold">{pt?'Escreve uma mensagem':'Write a message'}<textarea name="body" rows={4} maxLength={2000} required className="mt-1 block w-full rounded-lg border p-3 font-normal"/></label><p className="text-xs text-[#555]">{pt?'Não partilhes palavras-passe nem documentos pessoais. Usa a secção de ficheiros para partilhar documentos.':'Do not share passwords or personal documents. Use the files section to share documents.'}</p><button className="rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white">{pt?'Enviar mensagem':'Send message'}</button></form>
     <details className="border-t pt-3 text-sm"><summary className="cursor-pointer text-red-700">{pt?'Encerrar conversa':'Close conversation'}</summary><form action={closeTalentConversation} className="mt-3 space-y-3"><input type="hidden" name="request_id" value={id}/><input type="hidden" name="lang" value={language}/><label className="flex gap-2"><input type="checkbox" name="confirm" required/>{pt?'Confirmo que pretendo impedir novas mensagens de ambos os participantes. O histórico permanece privado e o acesso aos ficheiros do outro participante termina.':'Confirm that neither participant can send further messages. Private history remains available, and access to the other participant’s files ends.'}</label><button className="rounded-lg border border-red-700 px-3 py-2 text-red-700">{pt?'Encerrar definitivamente':'Close permanently'}</button></form></details>
    </>:<p className="rounded-lg border bg-[#f3f2ef] p-3 text-sm font-semibold">{pt?'Conversa encerrada ou projecto indisponível. Não é possível enviar novas mensagens.':'Conversation closed or project unavailable. New messages cannot be sent.'}</p>}
    {id&&userId&&<TalentPrivateFiles language={language} userId={userId} requestId={id} open={data.thread.open==='1'}/>}
   </article>}
  </>:list===null?<p className="mt-5">{pt?'Mensagens temporariamente indisponíveis.':'Messages temporarily unavailable.'}</p>:<div className="mt-6 max-w-3xl space-y-3">
    {list.length===0&&<p className="rounded-xl border bg-white p-5">{pt?'Ainda não tens conversas.':'You have no conversations yet.'}</p>}
    {list.slice(0,50).map(t=><Link key={t.id} href={path+'?conversation='+t.id} className="block rounded-xl border border-[#ded8c5] bg-white p-5 hover:border-[#b18d32]"><p className="break-words font-semibold text-emerald-800">{t.counterpart}</p><p className="mt-1 break-words text-sm">{t.project_title}</p><p className="mt-2 text-xs text-[#555]">{t.open==='1'?(pt?'Conversa aberta':'Open conversation'):(pt?'Conversa indisponível para envio':'Read-only conversation')}</p></Link>)}
    <nav className="flex gap-4 text-sm">{page>1&&<Link href={url(page-1)} className="underline">{pt?'Anterior':'Previous'}</Link>}{list.length>50&&<Link href={url(page+1)} className="underline">{pt?'Seguinte':'Next'}</Link>}</nav>
  </div>}
  <Link href={collaborationInboxPath(language)} className="mt-6 inline-block font-semibold text-emerald-800 underline">{pt?'Pedidos de colaboração':'Collaboration requests'} →</Link>
 </section></main>;
}
