'use client';
import { useActionState, useState } from 'react';
import { restaurantIllustrations,restaurantIllustrationPath } from '@/lib/restaurant-illustrations';
import type { SavedMenuItem } from '@/lib/store';

type Props = { id: string; currency: string; verified: boolean; photoCount: number; photoIndex: string; item?: Omit<SavedMenuItem, 'photo'>; language: 'en' | 'pt'; allowTranslation?: boolean; action: (previous: string, form: FormData) => Promise<string>; confirmAction?: (previous: string, form: FormData) => Promise<string> };
export default function MenuItemForm({ id, currency, verified, photoCount, photoIndex, item, language, allowTranslation = false, action, confirmAction }: Props) {
  const [result, formAction, pending] = useActionState(action, '');
  const [dirty, setDirty] = useState(false);
  const [selectedPhoto,setSelectedPhoto]=useState(photoIndex);
  const [category,setCategory]=useState(item?.category??"mains");
  const pt = language === 'pt';
  const saved = !dirty && result === 'item-saved';
  const error = !dirty && result && !['item-saved','item-removed'].includes(result);
  return <div className="rounded-lg bg-[#faf9f6]"><form action={formAction} onChange={() => setDirty(true)} onSubmit={() => setDirty(false)} className="space-y-3 rounded-lg bg-[#faf9f6] p-4 text-sm">
    <input type="hidden" name="restaurantId" value={id} /><input type="hidden" name="itemId" value={item?.id ?? ''} /><input type="hidden" name="version" value={item?.updated_at ?? ''} />
    {item?.referenceCode && <p className="text-sm text-[#555]">{pt ? 'Referência' : 'Reference'}: <code className="font-semibold tracking-wide text-[#242424]">{item.referenceCode}</code></p>}
    {!item && <p className="text-xs text-[#555]">{pt ? 'A referência será atribuída ao guardar o novo item.' : 'A reference will be assigned when the new item is saved.'}</p>}
    <fieldset disabled={pending} className="space-y-3">
      <label className="block">{allowTranslation ? 'Dish or drink · Portuguese original' : (pt ? 'Prato ou bebida' : 'Dish or drink')}
        <input name="name" required minLength={2} maxLength={100} defaultValue={item?.name} className="mt-1 w-full rounded border bg-white p-2" />
      </label>
      {allowTranslation && <label className="block">English name · staff reviewed
        <input lang="en" name="nameEn" maxLength={100} defaultValue={item?.nameEn ?? ''} className="mt-1 w-full rounded border bg-white p-2" />
        <span className="mt-1 block text-xs text-[#555]">Check the English name against the Portuguese original. If blank, the original name is shown.</span>
      </label>}
      {!allowTranslation && <p className="text-xs text-[#555]">{pt ? 'Se alterar o nome do prato, a equipa poderá preparar uma nova tradução inglesa.' : 'If you change the item name, staff can prepare a new English translation.'}</p>}
      <div className="grid gap-3 sm:grid-cols-2">
        <label>{pt ? 'Categoria' : 'Category'}
          <select name="category" value={category} onChange={e=>{setCategory(e.target.value as SavedMenuItem["category"]);if(selectedPhoto.startsWith("gallery:"))setSelectedPhoto("");}} className="mt-1 w-full rounded border bg-white p-2">
            <option value="mains">{pt ? 'Pratos principais' : 'Main courses'}</option>
            <option value="drinks">{pt ? 'Bebidas' : 'Drinks'}</option>
            {verified && <option value="desserts">{pt ? 'Sobremesas' : 'Desserts'}</option>}
          </select>
        </label>
        <label>{pt ? 'Preço' : 'Price'} ({currency})
          <input name="price" type="number" required min="0" max="9999999.99" step="0.01" defaultValue={item?.price} className="mt-1 w-full rounded border bg-white p-2" />
        </label>
      </div>
      <label className="block">{pt ? 'Preço promocional (opcional)' : 'Offer price (optional)'} ({currency})
        <input name="offerPrice" type="number" min="0" max="9999999.99" step="0.01" defaultValue={item?.offerPrice ?? ''} className="mt-1 w-full rounded border bg-white p-2" />
        <span className="mt-1 block text-xs text-[#555]">{pt ? 'Inferior ao preço normal. Deixe vazio para terminar a promoção.' : 'Must be below the normal price. Clear to end the offer.'}</span>
      </label>
      <label className="block">{pt ? 'Disponibilidade' : 'Availability'}
        <select key={item?.availability ?? 'available'} name="availability" defaultValue={item?.availability ?? 'available'} className="mt-1 w-full rounded border bg-white p-2">
          <option value="available">{pt ? 'Disponível' : 'Available'}</option>
          <option value="unavailable">{pt ? 'Indisponível' : 'Unavailable'}</option>
        </select>
        <span className="mt-1 block text-xs text-[#555]">{pt ? 'Os itens indisponíveis continuam visíveis na ementa.' : 'Unavailable items remain visible on the menu.'}</span>
      </label>
      <label className="block">{pt ? 'Fotografia da ementa · opcional' : 'Menu photo · optional'}
        <select key={`${photoIndex}:${photoCount}`} name="photo" value={selectedPhoto} onChange={e=>setSelectedPhoto(e.target.value)} className="mt-1 w-full rounded border bg-white p-2">
          <option value="">{pt ? 'Sem fotografia' : 'No photo'}</option>
          {Array.from({length: photoCount}, (_, index) => <option key={index} value={index}>{pt ? 'Fotografia' : 'Photo'} {index + 1}</option>)}
          {restaurantIllustrations.some(i=>i.category===category)&&<optgroup label={pt?'IA Galeria da AngolaLab':'AngolaLab AI Gallery'}>{restaurantIllustrations.filter(i=>i.category===category).map(i=><option key={i.id} value={'gallery:'+i.id}>{i[language]}</option>)}</optgroup>}
        </select>
        {selectedPhoto.startsWith('gallery:')&&<div className="mt-2"><img src={restaurantIllustrationPath(selectedPhoto.slice(8),category)??undefined} alt="" className="h-24 w-24 rounded object-cover"/><p className="text-xs text-[#555]">{pt?'Imagem ilustrativa · AngolaLab IA':'Illustrative image · AngolaLab AI'}</p></div>}
        <span className="mt-1 block text-xs text-[#555]">{pt ? 'Pode publicar apenas o nome, preço e disponibilidade, sem fotografia.' : 'You can publish the name, price and availability without a photo.'}</span>
      </label>
      <div className="flex flex-wrap gap-3">
        <button disabled={pending} className={`rounded-lg px-4 py-2 font-semibold text-white transition-colors ${pending ? 'bg-amber-700' : saved ? 'bg-emerald-700' : 'bg-[#252a32]'}`}>
          {pending ? (pt ? 'A guardar…' : 'Saving…') : saved ? (pt ? 'Guardado ✓' : 'Saved ✓') : item ? (pt ? 'Guardar' : 'Save item') : (pt ? 'Adicionar' : 'Add item')}
        </button>
        {item && <button name="intent" value="remove" formNoValidate className="rounded-lg border border-red-200 px-4 py-2 text-red-700">{pt ? 'Remover' : 'Remove'}</button>}
      </div>
    </fieldset>
    <p role="status" aria-live="polite" className={error ? 'text-red-700' : dirty ? 'text-amber-800' : 'text-emerald-700'}>
      {pending ? (pt ? 'A guardar alterações…' : 'Saving changes…') : dirty ? (pt ? 'Alterações por guardar.' : 'Unsaved changes.') : error ? (pt ? 'Não foi possível guardar. Verifique os dados ou atualize a página e tente novamente.' : 'Could not save. Check the details or refresh the page and try again.') : result === 'item-saved' ? (pt ? 'Prato guardado. Perfil atualizado.' : 'Item saved. Profile updated.') : null}
    </p>
  </form>
    {item && confirmAction && <MenuConfirmation key={`${item.id}:${item.updated_at}`} item={item} id={id} language={language} disabled={dirty || pending || Boolean(error)} action={confirmAction} />}
  </div>;
}

function MenuConfirmation({item,id,language,disabled,action}: {item: Omit<SavedMenuItem,'photo'>; id:string; language:'en'|'pt'; disabled:boolean; action:(previous:string,form:FormData)=>Promise<string>}) {
  const [result, formAction, pending] = useActionState(action, '');
  const pt = language === 'pt';
  const date = item.confirmedAt ? new Intl.DateTimeFormat(pt ? 'pt-PT' : 'en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(item.confirmedAt)) : null;
  return <form action={formAction} className="mx-4 border-t border-[#ded8c5] pb-4 pt-3 text-sm space-y-2">
    <input type="hidden" name="restaurantId" value={id}/><input type="hidden" name="itemId" value={item.id}/><input type="hidden" name="version" value={item.updated_at}/>
    <p className="text-xs text-[#555]">{date ? (pt ? `Última confirmação: ${date}` : `Last confirmed: ${date}`) : (pt ? 'Preço e disponibilidade ainda por confirmar.' : 'Price and availability not yet confirmed.')}</p>
    <button type="submit" disabled={disabled || pending} className="rounded-lg border border-emerald-700 px-3 py-2 font-semibold text-emerald-800 disabled:opacity-50">{pending ? (pt ? 'A confirmar…' : 'Confirming…') : (pt ? 'Confirmar preço e disponibilidade' : 'Confirm price and availability')}</button>
    {disabled && <p className="text-xs text-[#555]">{pt ? 'Guarde as alterações antes de confirmar.' : 'Save changes before confirming.'}</p>}
    <p role="status" aria-live="polite" className="text-xs">{result === 'item-confirmed' ? (pt ? 'Informação confirmada.' : 'Information confirmed.') : result ? (pt ? 'Não foi possível confirmar. Atualize a página e tente novamente.' : 'Could not confirm. Refresh and try again.') : null}</p>
  </form>;
}
