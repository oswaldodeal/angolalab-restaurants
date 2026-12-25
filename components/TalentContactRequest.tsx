import Link from 'next/link';
import {talentContactState} from '@/lib/talent-collaboration';
import {collaborationReasons,collaborationInboxPath} from '@/lib/talent-collaboration-fields';
import {sendTalentCollaboration} from '@/app/talent/collaboration-actions';
import type {TalentLanguage} from '@/lib/talent-project-fields';
export default async function TalentContactRequest({language,projectId,userId,result}:{language:TalentLanguage;projectId:string;userId:string|null;result?:string}){
 const pt=language==='pt',state=userId?await talentContactState(projectId,userId).catch(()=>null):'guest';
 const message=result==='sent'?(pt?'Pedido enviado.':'Request sent.'):result==='not-eligible'?(pt?'Pedido não permitido, já enviado ou limite diário atingido.':'Request unavailable, already sent or daily limit reached.'):result==='invalid'?(pt?'Confirma os dados do pedido.':'Check the request details.'):result?(pt?'Não foi possível enviar o pedido.':'Unable to send the request.'):'';
 return <section id="contact" className="mt-4 scroll-mt-24 rounded-lg border border-[#ded8c5] bg-[#f8f7f4] p-4">
  <h3 className="font-semibold">{pt?'Contactar autor':'Contact author'}</h3>
  {message&&<p role="status" className="mt-2 text-sm font-semibold text-emerald-800">{message}</p>}
  {state==='guest'?<p className="mt-2 text-sm">{pt?'Entra na tua conta para enviar um pedido privado.':'Sign in to send a private request.'} <Link className="font-semibold text-emerald-800 underline" href={pt?'/pt/entrar':'/en/signin'}>{pt?'Entrar':'Sign in'}</Link></p>:
  state==='own'?<p className="mt-2 text-sm">{pt?'Este projecto é teu.':'This is your project.'}</p>:
  state==='sent'?<Link href={collaborationInboxPath(language)} className="mt-2 block text-sm font-semibold text-emerald-800 underline">{pt?'Consultar os meus pedidos':'View my requests'} →</Link>:
  state==='profile'?<Link href={(pt?'/pt/conta':'/en/account')+'#professional-profile'} className="mt-2 block text-sm font-semibold text-emerald-800 underline">{pt?'Configura o perfil profissional primeiro.':'Set up your professional profile first.'}</Link>:
  state==='eligible'?<form action={sendTalentCollaboration} className="mt-3 space-y-3">
   <input type="hidden" name="project_id" value={projectId}/><input type="hidden" name="lang" value={language}/>
   <label className="block text-sm font-semibold">{pt?'Motivo do contacto':'Reason for contact'}<select name="reason" required className="mt-1 block w-full rounded-lg border bg-white p-3 font-normal"><option value="">{pt?'Seleccionar':'Select'}</option>{Object.entries(collaborationReasons).map(([key,label])=><option key={key} value={key}>{label[language]}</option>)}</select></label>
   <label className="block text-sm font-semibold">{pt?'Mensagem privada':'Private message'}<textarea name="message" required minLength={20} maxLength={1000} rows={4} className="mt-1 block w-full rounded-lg border bg-white p-3 font-normal"/></label>
   <p className="text-xs text-[#555]">{pt?'Não incluas palavras-passe, documentos pessoais ou contactos privados. O teu nome de perfil será partilhado com o autor.':'Do not include passwords, personal documents or private contact details. Your profile name will be shared with the author.'}</p>
   <label className="flex gap-2 text-sm"><input type="checkbox" name="confirm" required/>{pt?'Confirmo que este pedido é profissional e autorizo o seu envio ao autor.':'I confirm this is a professional request and authorise sending it to the author.'}</label>
   <button className="rounded-lg bg-emerald-800 px-4 py-3 text-sm font-semibold text-white">{pt?'Enviar pedido':'Send request'}</button>
  </form>:<p className="mt-2 text-sm">{pt?'Contacto indisponível.':'Contact unavailable.'}</p>}
 </section>;
}
