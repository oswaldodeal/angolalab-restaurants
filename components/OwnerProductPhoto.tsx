'use client';
import { illustrationImagePath } from '@/lib/talent-illustrations';
import { useActionState,useState } from 'react';
import { submitProductPhoto,withdrawProductPhoto } from '@/app/industry/photo-actions';
import type { ProductRow } from '@/lib/industry-products';
import type { IndustryLanguage } from '@/lib/industry-sectors';
import { industryIllustrations } from '@/lib/industry-illustrations';
import IndustryProductImage from '@/components/IndustryProductImage';
export default function OwnerProductPhoto({row,language}:{row:ProductRow;language:IndustryLanguage}){
 const pt=language==='pt';
 const [result,upload,pending]=useActionState(submitProductPhoto,null);
 const [removed,withdraw,removing]=useActionState(withdrawProductPhoto,null);
 const [source,setSource]=useState('own');
 const [chosen,setChosen]=useState('');
 const choices=industryIllustrations.filter(item=>item.category===row.sector);
 const selected=choices.find(item=>item.id===chosen);
 const active=row.photo_status==='pending'||row.photo_status==='approved';
 const illustration=Boolean(row.photo_illustration_id);
 const messages:Record<string,string>={
  saved:pt?'Imagem enviada para análise.':'Image submitted for review.',
  withdrawn:pt?'Imagem retirada.':'Image withdrawn.',
  invalid:pt?'Selecciona uma imagem válida e confirma a autorização e, se aplicável, o uso ilustrativo.':'Choose a valid image and confirm permission and, if applicable, illustrative use.',
  'not-eligible':pt?'Imagem já registada ou produto não elegível.':'Image already registered or product not eligible.',
  'sign-in':pt?'Entra com uma conta com contacto verificado.':'Sign in with a verified contact.',
  unavailable:pt?'Não foi possível guardar a imagem.':'Unable to save the image.'
 };
 return <div className="mt-4 space-y-3 border-t border-[#ded8c5] pt-4">
  <h4 className="font-semibold">{pt?'Imagem do produto':'Product image'}</h4>
  {active&&row.photo_id&&((row.photo_status==='approved'&&row.status==='approved')||illustration)&&<div className="max-w-xs overflow-hidden rounded-lg"><IndustryProductImage src={row.photo_status==='approved'&&row.status==='approved'?'/api/industry/product-photo/'+row.photo_id:illustrationImagePath(row.photo_illustration_id??'')} name={row.name??''} language={language} illustration={illustration}/></div>}
  {active?<><p className="text-sm text-[#555]">{illustration?(pt?'Ilustração AngolaLab IA':'AngolaLab AI illustration'):(pt?'Fotografia do produto':'Product photograph')} · {row.photo_status==='pending'?(pt?'A aguardar análise':'Awaiting review'):(pt?'Aprovada':'Approved')}</p>
   <form action={withdraw} className="space-y-2">
    <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="photo_id" value={row.photo_id??''}/>
    <label className="flex gap-2 text-sm"><input type="checkbox" required name="confirm"/>{pt?'Confirmo a retirada da imagem.':'I confirm removal of the image.'}</label>
    <button disabled={removing||removed==='withdrawn'} className="rounded-lg border border-[#b18a23] px-3 py-2 text-sm font-semibold">{pt?'Retirar imagem':'Remove image'}</button>
   </form>
  </>:row.producer_current==='1'&&(row.status==='pending'||row.status==='approved')&&Boolean(row.expires_on&&row.expires_on>=new Date().toISOString().slice(0,10))?<form action={upload} className="space-y-3">
    <input type="hidden" name="id" value={row.id??''}/>
    <fieldset disabled={pending||result==='saved'} className="space-y-3">
    <label className="block text-sm font-semibold">{pt?'Origem da imagem':'Image source'}<select name="photo_source" value={source} onChange={event=>{setSource(event.target.value);setChosen('')}} className="mt-1 block w-full rounded-lg border border-[#ded8c5] bg-white p-3"><option value="own">{pt?'Carregar fotografia própria':'Upload own photograph'}</option>{choices.length>0&&<option value="catalogue">{pt?'Escolher imagem AngolaLab IA':'Choose AngolaLab AI image'}</option>}</select></label>
    {source==='catalogue'?<div className="space-y-3">
     <label className="block text-sm font-semibold">{pt?'Escolhe uma imagem para o produto':'Choose an image for the product'}<select name="illustration_id" value={chosen} onChange={event=>setChosen(event.target.value)} required className="mt-1 block w-full rounded-lg border border-[#ded8c5] bg-white p-3"><option value="">{pt?'Seleccionar ilustração':'Select illustration'}</option>{choices.map(item=><option key={item.id} value={item.id}>{item[language]}</option>)}</select></label>
     {selected&&<div className="max-w-sm overflow-hidden rounded-lg"><IndustryProductImage src={illustrationImagePath(selected.id)} name={selected[language]} language={language} illustration/></div>}
     <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="illustrative_confirm" required className="mt-1"/>{pt?'Confirmo que a imagem é apenas ilustrativa, adequada ao produto, e não representa stock, qualidade ou instalações reais.':'I confirm the image is illustrative only, suitable for the product, and does not depict actual stock, quality or facilities.'}</label>
    </div>:<><label className="block text-sm font-semibold">{pt?'Adicionar fotografia (JPEG, PNG ou WebP, até 250 KB)':'Add photograph (JPEG, PNG or WebP, up to 250 KB)'}<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required className="mt-2 block w-full rounded-lg border border-[#ded8c5] p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-[#252a32] file:px-3 file:py-2 file:font-semibold file:text-white"/></label>
    <p className="text-sm text-[#555]">{pt?'Usa uma fotografia real do produto. Não inclua documentos pessoais nem dados de localização nos metadados.':'Use a real photograph of the product. Do not include personal documents or location metadata.'}</p></>}
    <label className="flex gap-2 text-sm"><input type="checkbox" name="consent" required/>{pt?'Tenho autorização para publicar esta imagem após análise.':'I have permission to publish this image after review.'}</label>
    <button disabled={pending} className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{pending?(pt?'A enviar…':'Submitting…'):(pt?'Enviar imagem para análise':'Submit image for review')}</button>
    </fieldset>
   </form>:null}
   {(removed??result)&&<p role="status" className="text-sm font-semibold">{messages[(removed??result)??'']??''}</p>}
   {(removed==='withdrawn'||result==='saved')&&<button type="button" onClick={()=>window.location.reload()} className="text-sm font-semibold text-emerald-800 underline">{pt?'Actualizar produtos':'Refresh products'}</button>}
 </div>;
}
