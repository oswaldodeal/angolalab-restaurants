import {randomUUID} from 'node:crypto';
import {readTalentFiles} from '@/lib/talent-files';
import {revokeTalentFile} from '@/app/talent/file-actions';
import type {TalentLanguage} from '@/lib/talent-project-fields';
import TalentFileUploadCard from './TalentFileUploadCard';
export default async function TalentPrivateFiles({language,userId,requestId,open}:{language:TalentLanguage;userId:string;requestId:string;open:boolean}){
 const pt=language==='pt',rows=await readTalentFiles(userId,requestId).catch(()=>null),uploadId=randomUUID();
 return <section id="project-files" className="scroll-mt-24 rounded-xl border border-[#ded8c5] bg-[#f8f7f4] p-4 space-y-3">
  <h3 className="font-semibold text-[#76570f]"><span aria-hidden="true">📁 </span>{pt?'Ficheiros partilhados':'Shared files'}</h3>
  <p className="text-xs text-[#555]">{pt?'Privado para esta colaboração. O encerramento impede o acesso aos ficheiros do outro participante.':'Private to this collaboration. Closing it prevents access to the other participant’s files.'}</p>
  {rows===null?<p role="alert" className="text-sm">{pt?'Ficheiros temporariamente indisponíveis.':'Files temporarily unavailable.'}</p>:rows.length===0?<p className="text-sm text-[#555]">{pt?'Sem ficheiros partilhados.':'No shared files yet.'}</p>:<ul className="space-y-2">{rows.map(f=><li key={f.id} className="space-y-2 rounded-lg border bg-white p-3"><p className="break-all text-sm font-semibold">{f.filename}</p><p className="text-xs text-[#555]">{Number(f.bytes)<1024?Number(f.bytes)+' B':(Number(f.bytes)/1024).toFixed(1)+' KB'} · {f.mine==='1'?(pt?'Partilhado por ti':'Shared by you'):(pt?'Partilhado pelo colaborador':'Shared by collaborator')}</p><a href={'/api/talent/files/'+f.id} download className="inline-block text-sm font-semibold text-emerald-800 underline">{pt?'Descarregar':'Download'}</a>
  {f.mine==='1'&&<details className="text-xs"><summary className="cursor-pointer text-red-700">{pt?'Revogar partilha e eliminar ficheiro':'Revoke sharing and delete file'}</summary><form action={revokeTalentFile} className="mt-2 space-y-2"><input type="hidden" name="request_id" value={requestId}/><input type="hidden" name="file_id" value={f.id??''}/><input type="hidden" name="lang" value={language}/><label className="flex gap-2"><input type="checkbox" name="confirm" required/>{pt?'Confirmo a eliminação. Não é possível recuperar cópias já descarregadas.':'Confirm deletion. Previously downloaded copies cannot be recalled.'}</label><button className="rounded border border-red-700 px-3 py-2 text-red-700">{pt?'Revogar e eliminar':'Revoke and delete'}</button></form></details>}
  </li>)}</ul>}
  {open&&rows!==null&&<TalentFileUploadCard key={uploadId} language={language} requestId={requestId} fileId={uploadId}/>}
 </section>;
}
