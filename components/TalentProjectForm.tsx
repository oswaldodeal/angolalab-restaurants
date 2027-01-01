'use client';
import { useActionState,useState } from 'react';
import AngolaLabIllustrationMark from './AngolaLabIllustrationMark';
import { createTalentProject } from '@/app/talent/actions';
import { talentTypes,talentStages,talentWorkAvailabilityLabel,type TalentLanguage } from '@/lib/talent-project-fields';
import { illustrationImagePath,talentIllustrations,illustrationCategories } from '@/lib/talent-illustrations';
const field='mt-1 block w-full rounded-lg border border-[#ded8c5] bg-white p-3 font-normal';
export default function TalentProjectForm({language,initialIllustration}:{language:TalentLanguage;initialIllustration?:string}){
 const pt=language==='pt',[result,action,pending]=useActionState(createTalentProject,null),[source,setSource]=useState(initialIllustration?'catalogue':'none'),[chosen,setChosen]=useState(initialIllustration??''),[category,setCategory]=useState('all');
 const saved=result==='saved'||result==='submitted';
 const messages:Record<string,string>={
 saved:pt?'Rascunho privado guardado.':'Private draft saved.',
 submitted:pt?'Projecto enviado para análise.':'Project submitted for review.',
 invalid:pt?'Verifica os dados do projecto.':'Check the project details.',
 consent:pt?'Confirma a autorização de publicação.':'Confirm permission to publish.',
 image:pt?'Selecciona uma ilustração ou uma imagem JPEG, PNG ou WebP até 250 KB e confirma a autorização.':'Select an illustration or a JPEG, PNG or WebP image up to 250 KB and confirm permission.',
 'not-eligible':pt?'Conta não elegível, perfil em falta ou limite de 30 projectos activos.':'Account not eligible, profile missing or 30 active project limit.',
 'sign-in':pt?'Entra com um contacto verificado.':'Sign in with a verified contact.',
 unavailable:pt?'Não foi possível guardar.':'Unable to save.'
 };
 return <form action={action} className="mt-5 rounded-xl border border-[#ded8c5] bg-white p-5">
  <fieldset disabled={pending||saved} className="space-y-4">
   <legend className="mb-3 text-xl font-semibold">{pt?'Criar projecto':'Create project'}</legend>
   <div className="grid gap-4 sm:grid-cols-2">
    <label className="text-sm font-semibold">{pt?'Tipo':'Type'}<select name="kind" className={field}>{Object.entries(talentTypes).map(([v,l])=><option key={v} value={v}>{l[language]}</option>)}</select></label>
    <label className="text-sm font-semibold">{pt?'Fase':'Stage'}<select name="stage" className={field}>{Object.entries(talentStages).map(([v,l])=><option key={v} value={v}>{l[language]}</option>)}</select></label>
   </div>
   <label className="block text-sm font-semibold">{pt?'Idioma original do projecto':'Original project language'}<select name="source_language" defaultValue={language} className={field}><option value="pt">Português</option><option value="en">English</option></select></label>
   <label className="block text-sm font-semibold">{pt?'Título':'Title'}<input name="title" required minLength={3} maxLength={120} className={field}/></label>
   <label className="block text-sm font-semibold">{pt?'Descrição e objectivos':'Description and objectives'}<textarea name="description" required minLength={10} maxLength={3000} rows={5} className={field}/></label>
   <label className="block text-sm font-semibold">{pt?'Interesse em colaboração':'Collaboration interest'}<select name="collaboration" className={field}><option value="none">{pt?'Não indicado':'Not specified'}</option><option value="employment">{pt?'Emprego':'Employment'}</option><option value="university">{pt?'Universidades':'Universities'}</option><option value="research">{pt?'Investigação':'Research'}</option><option value="general">{pt?'Colaboração geral':'General collaboration'}</option></select></label>
   <label className="flex gap-2 text-sm font-semibold"><input type="checkbox" name="available_for_work"/>{talentWorkAvailabilityLabel[language]}</label>
   <p className="text-xs text-[#555]">{pt?'Indicação pública voluntária após aprovação do projecto. Permite pedidos de contacto profissional; não certifica qualificações.':'Voluntary public status after project approval. Enables professional contact requests; does not certify qualifications.'}</p>
   <label className="block text-sm font-semibold">{pt?'Imagem de apresentação (opcional)':'Presentation image (optional)'}<select name="image_source" value={source} onChange={e=>setSource(e.target.value)} className={field}><option value="none">{pt?'Sem imagem':'No image'}</option><option value="catalogue">{pt?'Escolher ilustração AngolaLab IA':'Choose AngolaLab AI illustration'}</option><option value="own">{pt?'Imagem própria':'My own image'}</option><option value="angolalab-ai">{pt?'Imagem ilustrativa AngolaLab IA':'AngolaLab AI illustrative image'}</option></select></label>
   {source!=='none'&&<div className="space-y-3 rounded-lg border border-[#ded8c5] p-4">
    {source==='catalogue'?<fieldset className="space-y-3"><legend className="font-semibold">{pt?'Escolhe uma ilustração':'Choose an illustration'}</legend><label className="block text-sm font-semibold">{pt?'Categoria':'Category'}<select value={category} onChange={e=>{setCategory(e.target.value);setChosen('')}} className={field}><option value="all">{pt?'Todas':'All'}</option>{Object.entries(illustrationCategories).map(([key,label])=><option key={key} value={key}>{label[language]}</option>)}</select></label><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{talentIllustrations.filter(item=>category==='all'||item.category===category).map(item=><label key={item.id} className="cursor-pointer overflow-hidden rounded-lg border border-[#ded8c5] hover:border-[#b18d32]"><div className="relative aspect-video overflow-hidden"><img src={illustrationImagePath(item.id)} alt="" loading="lazy" className="block h-full w-full object-cover scale-[1.1] origin-top"/><AngolaLabIllustrationMark language={language}/></div><span className="flex items-center gap-2 p-3 text-sm font-semibold"><input type="radio" name="illustration_id" value={item.id} checked={chosen===item.id} onChange={()=>setChosen(item.id)} required/>{item[language]}</span></label>)}</div><p className="text-sm text-[#555]">{pt?'Imagem ilustrativa · AngolaLab IA. Não comprova a execução do projecto.':'Illustrative image · AngolaLab AI. Not evidence of project completion.'}</p></fieldset>:<label className="block text-sm font-semibold">{pt?'Carregar imagem (até 250 KB)':'Upload image (up to 250 KB)'}<input name="image" type="file" accept="image/jpeg,image/png,image/webp" required className={field}/></label>}
    {source==='angolalab-ai'&&<p className="text-sm text-[#555]">{pt?'Carrega uma ilustração fornecida pela AngolaLab. Será identificada como imagem ilustrativa, não como prova da execução do projecto.':'Upload an illustration supplied by AngolaLab. It will be identified as illustrative, not proof of project completion.'}</p>}
    <label className="flex gap-2 text-sm"><input type="checkbox" name="image_permission" required/>{pt?'Tenho autorização para usar esta imagem; não contém dados pessoais nem metadados de localização.':'I have permission to use this image; it contains no personal information or location metadata.'}</label>
   </div>}
   <p className="text-sm text-[#555]">{pt?'Não incluas contactos pessoais, documentos privados ou informações confidenciais. O teu nome público, conteúdo e imagem serão visíveis após aprovação.':'Do not include personal contact information, private documents or confidential information. Your public name, content and image will be visible after approval.'}</p>
   <label className="flex gap-2 text-sm"><input type="checkbox" name="consent"/>{pt?'Autorizo a publicação deste projecto e de uma tradução fiel após análise.':'I authorise publication of this project and a faithful translation after review.'}</label>
   <div className="flex flex-wrap gap-3"><button name="decision" value="draft" className="rounded-lg border border-[#b18d32] px-4 py-3 font-semibold">{pt?'Guardar rascunho':'Save draft'}</button><button name="decision" value="pending" className="rounded-lg bg-emerald-800 px-4 py-3 font-semibold text-white">{pt?'Enviar para análise':'Submit for review'}</button></div>
  </fieldset>
  {result&&<p role="status" className="mt-3 font-semibold">{messages[result]??messages.unavailable}</p>}
  {saved&&<button type="button" onClick={()=>window.location.reload()} className="mt-3 font-semibold text-emerald-800 underline">{pt?'Actualizar os meus projectos':'Refresh my projects'}</button>}
 </form>;
}
