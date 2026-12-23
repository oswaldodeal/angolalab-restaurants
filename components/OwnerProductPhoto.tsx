'use client';
import { useActionState } from 'react';
import { submitProductPhoto,withdrawProductPhoto } from '@/app/industry/photo-actions';
import type { ProductRow } from '@/lib/industry-products';
import type { IndustryLanguage } from '@/lib/industry-sectors';
export default function OwnerProductPhoto({row,language}:{row:ProductRow;language:IndustryLanguage}){
 const pt=language==='pt';
 const [result,upload,pending]=useActionState(submitProductPhoto,null);
 const [removed,withdraw,removing]=useActionState(withdrawProductPhoto,null);
 const active=row.photo_status==='pending'||row.photo_status==='approved';
 const messages:Record<string,string>={
  saved:pt?'Fotografia enviada para análise.':'Photograph submitted for review.',
  withdrawn:pt?'Fotografia retirada.':'Photograph withdrawn.',
  invalid:pt?'Seleccione uma fotografia JPEG, PNG ou WebP até 250 KB e confirme a autorização.':'Select a JPEG, PNG or WebP photograph up to 250 KB and confirm consent.',
  'not-eligible':pt?'Fotografia já registada ou produto não elegível.':'Photograph already registered or product not eligible.',
  'sign-in':pt?'Entre com uma conta com contacto verificado.':'Sign in with a verified contact.',
  unavailable:pt?'Não foi possível guardar a fotografia.':'Unable to save the photograph.'
 };
 return <div className="mt-4 space-y-3 border-t border-[#ded8c5] pt-4">
  <h4 className="font-semibold">{pt?'Fotografia do produto':'Product photograph'}</h4>
  {row.photo_status==='approved'&&row.status==='approved'&&row.photo_id&&<img src={'/api/industry/product-photo/'+row.photo_id} alt={row.name??''} className="aspect-video w-full max-w-xs rounded-lg object-cover"/>}
  {active?<><p className="text-sm text-[#555]">{row.photo_status==='pending'?(pt?'Fotografia a aguardar análise.':'Photograph awaiting review.'):(pt?'Fotografia aprovada.':'Photograph approved.')}</p>
   <form action={withdraw} className="space-y-2">
    <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="photo_id" value={row.photo_id??''}/>
    <label className="flex gap-2 text-sm"><input type="checkbox" required name="confirm"/>{pt?'Confirmo a retirada da fotografia.':'I confirm removal of the photograph.'}</label>
    <button disabled={removing} className="rounded-lg border border-[#b18a23] px-3 py-2 text-sm font-semibold">{pt?'Retirar fotografia':'Remove photograph'}</button>
   </form>
  </>:row.producer_current==='1'&&(row.status==='pending'||row.status==='approved')&&Boolean(row.expires_on&&row.expires_on>=new Date().toISOString().slice(0,10))?<form action={upload} className="space-y-3">
    <input type="hidden" name="id" value={row.id??''}/>
    <label className="block text-sm">{pt?'Adicionar fotografia (JPEG, PNG ou WebP, até 250 KB)':'Add photograph (JPEG, PNG or WebP, up to 250 KB)'}<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required className="mt-2 block w-full rounded-lg border border-[#ded8c5] p-2 text-sm"/></label>
    <p className="text-sm text-[#555]">{pt?'Use uma fotografia do produto ou uma imagem ilustrativa AngolaLab IA, claramente identificada como tal. Não inclua documentos pessoais nem dados de localização nos metadados.':'Use a product photograph or an AngolaLab AI illustrative image, clearly labelled as such. Do not include personal documents or location metadata.'}</p>
    <label className="flex gap-2 text-sm"><input type="checkbox" name="consent" required/>{pt?'Tenho autorização para publicar esta fotografia após análise.':'I have permission to publish this photograph after review.'}</label>
    <button disabled={pending} className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{pending?(pt?'A enviar…':'Submitting…'):(pt?'Enviar fotografia para análise':'Submit photograph for review')}</button>
   </form>:null}
   {(active?result:removed??result)&&<p role="status" className="text-sm font-semibold">{messages[(active?result:removed??result)??'']??''}</p>}
 </div>;
}
