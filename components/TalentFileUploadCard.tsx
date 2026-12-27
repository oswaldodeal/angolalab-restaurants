'use client';
import {useState} from 'react';
import {useFormStatus} from 'react-dom';
import {shareTalentFile} from '@/app/talent/file-actions';
import type {TalentLanguage} from '@/lib/talent-project-fields';
function ShareButton({pt,ready}:{pt:boolean;ready:boolean}){
 const {pending}=useFormStatus();
 return <button type="submit" disabled={!ready||pending} className="min-h-12 w-full rounded-lg bg-[#006047] px-5 py-3 text-base font-semibold text-white hover:bg-[#004c39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006047] disabled:cursor-not-allowed disabled:bg-[#dedfd9] disabled:text-[#555] sm:w-auto">{pending?(pt?'A partilhar…':'Sharing…'):(pt?'Partilhar ficheiro':'Share file')}</button>;
}
export default function TalentFileUploadCard({language,requestId,fileId}:{language:TalentLanguage;requestId:string;fileId:string}){
 const pt=language==='pt',[file,setFile]=useState<File|null>(null),[confirmed,setConfirmed]=useState(false);
 const valid=!!file&&file.size>0&&file.size<=128*1024&&/\.(txt|md)$/i.test(file.name);
 const inputId='choose-'+fileId;
 return <form action={shareTalentFile} className="mt-4 space-y-4 rounded-xl border border-[#b18d32] bg-white p-4 sm:p-5">
  <input type="hidden" name="request_id" value={requestId}/><input type="hidden" name="file_id" value={fileId}/><input type="hidden" name="lang" value={language}/>
  <h4 className="text-lg font-semibold text-[#252a32]">{pt?'Partilhar ficheiro':'Share a file'}</h4>
  <label htmlFor={inputId} className="block text-sm font-semibold text-[#76570f]">{pt?'Escolher ficheiro':'Choose file'}</label>
  <input id={inputId} type="file" name="file" accept=".txt,.md,text/plain,text/markdown" required onChange={event=>{setFile(event.target.files?.[0]??null);setConfirmed(false)}} className="block min-h-12 w-full max-w-full rounded-lg border border-[#b18d32] bg-[#fffcf4] p-2 text-sm text-[#252a32] file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#252a32] file:px-4 file:py-3 file:font-semibold file:text-white hover:file:bg-[#3a414b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#927018]"/>
  {file&&!valid?<p role="alert" className="text-sm font-semibold text-red-700">{pt?'Selecciona um ficheiro TXT ou MD com até 128 KB.':'Choose a TXT or MD file up to 128 KB.'}</p>:file&&<p role="status" className="break-all text-sm font-semibold text-emerald-800">{pt?'Seleccionado: ':'Selected: '}{file.name}</p>}
  <p className="text-xs text-[#555]">{pt?'Piloto: TXT ou MD em UTF-8, até 128 KB. Sem análise antivírus; não partilhes dados pessoais ou confidenciais.':'Pilot: UTF-8 TXT or MD, up to 128 KB. No antivirus scanning; do not share personal or confidential data.'}</p>
  <label className="flex items-start gap-2 rounded-lg bg-[#f3f2ef] p-3 text-sm"><input type="checkbox" name="confirm" required checked={confirmed} onChange={event=>setConfirmed(event.target.checked)} className="mt-0.5"/>{pt?'Tenho autorização para partilhar este ficheiro com o colaborador.':'I have permission to share this file with the collaborator.'}</label>
  <ShareButton pt={pt} ready={valid&&confirmed}/>
 </form>;
}
