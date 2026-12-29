'use client';
import Link from 'next/link';
import { galleryPath } from '@/lib/talent-illustrations';
import { useActionState } from 'react';
import { submitProduct,withdrawProduct } from '@/app/industry/product-actions';
import type { ProductRow } from '@/lib/industry-products';
import type { ProducerRow } from '@/lib/industry-producers';
import type { IndustryLanguage } from '@/lib/industry-sectors';
import { productionUnits,productState } from '@/lib/industry-product-labels';
import OwnerProductPhoto from '@/components/OwnerProductPhoto';
import IndustryProductDetails from '@/components/IndustryProductDetails';
const input='mt-1 block w-full rounded-lg border border-[#d9d5c9] bg-white px-3 py-2 text-[#222]';
export default function OwnerProduction({language,producers,products,failed}:{language:IndustryLanguage;producers:ProducerRow[];products:ProductRow[];failed:boolean}){
 const pt=language==='pt',eligible=producers.filter(p=>p.status==='basic'&&p.verified_at),[result,action,pending]=useActionState(submitProduct,null);
 const messages:Record<string,string>={saved:pt?'Produto enviado para análise.':'Product submitted for review.',invalid:pt?'Verifique os dados, datas e autorização.':'Check the details, dates and consent.','sign-in':pt?'Entre com uma conta com contacto verificado.':'Sign in with a verified contact.','not-eligible':pt?'Produtor não elegível ou produto activo já registado.':'Producer not eligible or an active product already exists.',unavailable:pt?'Não foi possível guardar.':'Unable to save.'};
 const today=new Date().toISOString().slice(0,10);
 return <section id="production" className="mt-6 scroll-mt-24 rounded-xl border border-[#ded8c5] bg-white p-5 sm:p-6">
  <h2 className="text-xl font-semibold">{pt?'Produção e colheitas':'Production and harvests'}</h2>
  <p className="mt-2 text-sm text-[#555]">{pt?'Cada produto é analisado separadamente. Uma previsão não representa stock disponível.':'Each product is reviewed separately. A forecast is not available stock.'}</p>
  <div className="mt-4 flex flex-wrap items-center gap-3"><Link href={galleryPath(language)} className="rounded-lg border border-[#b18a23] px-4 py-2 text-sm font-semibold text-[#76570f]">{pt?'IA Galeria da AngolaLab':'AngolaLab AI Gallery'}</Link><p className="text-sm text-[#555]">{pt?'Todas as contas podem explorar a galeria. Escolhe uma ilustração na secção de imagem de um produto elegível.':'All accounts can explore the gallery. Choose an illustration in the image section of an eligible product.'}</p></div>
  {failed?<p role="alert" className="mt-4">{pt?'Não foi possível carregar os produtos.':'Unable to load products.'}</p>:<>
   {products.length>0&&<div className="mt-4 space-y-3">{products.map(row=><article key={row.id} className="rounded-lg border border-[#ded8c5] p-4">
     <h3 className="font-semibold">{row.name} · {row.producer_name}</h3>
     <p className="mt-1 text-sm font-semibold text-[#76570f]">{productState(row.status,language)}{row.producer_current!=='1'?(pt?' · Produtor não elegível nesta verificação':' · Producer verification no longer current'):row.expires_on&&row.expires_on<today?(pt?' · Expirado':' · Expired'):''}</p>
     <IndustryProductDetails row={row} language={language}/>
     <OwnerProductPhoto row={row} language={language}/>
     {(row.status==='pending'||row.status==='approved')&&<form action={withdrawProduct} className="mt-4 space-y-2">
       <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="expected" value={row.updated_at??''}/><input type="hidden" name="lang" value={language}/>
       <label className="flex gap-2 text-sm"><input required name="confirm" type="checkbox"/>{pt?'Confirmo a retirada deste produto.':'I confirm withdrawal of this product.'}</label>
       <button className="rounded-lg border border-red-700 px-3 py-2 text-sm text-red-700">{pt?'Retirar produto':'Withdraw product'}</button>
     </form>}
   </article>)}</div>}
   {eligible.length===0?<p className="mt-4 text-sm">{pt?'Pode publicar produtos após a verificação do produtor.':'You can publish products after producer verification.'}</p>:<form action={action} className="mt-5 border-t border-[#ded8c5] pt-5">
    <fieldset disabled={pending||result==='saved'} className="space-y-4">
     <legend className="font-semibold">{pt?'Publicar produto':'Publish product'}</legend>
     <label className="block text-sm">{pt?'Produtor verificado':'Verified producer'}<select name="producer" required className={input}>{eligible.map(p=><option key={p.id} value={p.id??''}>{p.name} · {p.province}</option>)}</select></label>
     <label className="block text-sm">{pt?'Nome do produto':'Product name'}<input name="name" required minLength={2} maxLength={120} placeholder={pt?'Ex.: Laranja':'E.g. Orange'} className={input}/></label>
     <label className="block text-sm">{pt?'Disponibilidade':'Availability'}<select name="availability" required className={input}><option value="forecast">{pt?'Previsão de produção / colheita':'Production / harvest forecast'}</option><option value="available">{pt?'Disponível agora':'Available now'}</option></select></label>
     <div className="grid gap-3 sm:grid-cols-2">
       <label className="block text-sm">{pt?'Quantidade':'Quantity'}<input name="quantity" required type="number" min="0.001" max="999999999" step="0.001" className={input}/></label>
       <label className="block text-sm">{pt?'Unidade':'Unit'}<select name="unit" required className={input}>{Object.entries(productionUnits).map(([key,label])=><option key={key} value={key}>{label[language]}</option>)}</select></label>
       <label className="block text-sm">{pt?'Data prevista ou início da disponibilidade':'Expected date or availability start'}<input name="available_on" type="date" required className={input}/></label>
       <label className="block text-sm">{pt?'Informação válida até':'Information valid until'}<input name="expires_on" type="date" required className={input}/></label>
       <label className="block text-sm">{pt?'Preço indicativo por unidade (AOA, opcional)':'Indicative price per unit (AOA, optional)'}<input name="price_aoa" type="number" min="0.001" max="999999999" step="0.001" className={input}/></label>
     </div>
     <p className="text-sm text-[#555]">{pt?'A previsão deve ter uma data futura ou de hoje. O produto disponível deve ter uma data de início de hoje ou anterior.':'A forecast must be dated today or later. Available products must have a start date of today or earlier.'}</p>
     <label className="flex items-start gap-2 text-sm"><input type="checkbox" required name="consent" className="mt-1"/>{pt?'Confirmo a exactidão dos dados declarados, a autorização para publicação após análise e o dever de retirar informação desactualizada.':'I confirm the accuracy of the declared data, permission to publish after review, and responsibility to withdraw outdated information.'}</label>
     <button className="rounded-lg bg-emerald-800 px-4 py-3 font-semibold text-white disabled:opacity-60">{pending?(pt?'A enviar…':'Submitting…'):(pt?'Enviar produto para análise':'Submit product for review')}</button>
    </fieldset>
    {result&&<p role="status" className="mt-3 font-semibold">{messages[result]??messages.unavailable}</p>}
    {result==='saved'&&<button type="button" onClick={()=>window.location.reload()} className="mt-3 font-semibold text-emerald-800 underline">{pt?'Actualizar produtos':'Refresh products'}</button>}
   </form>}
  </>}
 </section>;
}
