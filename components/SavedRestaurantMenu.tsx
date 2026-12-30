'use client';
import { useMenuCategory } from '@/components/MenuCategoryProvider';
import { useRestaurantBasket } from '@/components/RestaurantBasket';
import type { SavedMenuItem } from '@/lib/store';

export default function SavedRestaurantMenu({ items, country, language }: { items: SavedMenuItem[]; country: string; language: 'en' | 'pt' }) {
  const { category, setCategory } = useMenuCategory();
  const basket = useRestaurantBasket();
  const pt = language === 'pt';
  const currency = country === 'GB' ? 'GBP' : country === 'PT' ? 'EUR' : 'AOA';
  const labels = [['all', pt ? 'Todos' : 'All'], ['mains', pt ? 'Pratos principais' : 'Main courses'], ['drinks', pt ? 'Bebidas' : 'Drinks'], ['desserts', pt ? 'Sobremesas' : 'Desserts']];
  const visible = items.filter(item => category === 'all' || item.category === category);
  return <div className="mt-5 rounded-xl border border-[#e9e5db] bg-white p-4 sm:p-6">
    <div role="group" aria-label={pt ? 'Categorias da ementa' : 'Menu categories'} className="flex flex-wrap gap-4 border-b border-[#e9e5db]">
      {labels.map(([key,label]) => <button key={key} type="button" aria-pressed={category === key} onClick={() => setCategory(key)} className={`border-b-2 px-1 pb-3 text-sm font-semibold ${category === key ? 'border-emerald-700 text-emerald-700' : 'border-transparent text-[#555]'}`}>{label}</button>)}
    </div>
    <div className="mt-5 grid gap-4 sm:grid-cols-2">{visible.map(item => {
      const name = !pt && item.nameEn ? item.nameEn : item.name;
      const reference = item.referenceCode;
      const canAdd = basket && reference && item.availability === 'available';
      const offer = item.availability === 'available' ? item.offerPrice : null;
      const photo = item.photo && <div className="relative overflow-hidden"><img src={item.photo} alt={name} loading="lazy" className="aspect-[4/3] w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover/menu:scale-105" />{offer && <span className="absolute bottom-3 right-3 rounded bg-[#76570f] px-3 py-1 font-bold text-white">{pt ? 'Promoção' : 'Offer'}</span>}</div>;
      return <article key={item.id} className="group/menu overflow-hidden rounded-xl border border-[#e9e5db] bg-white hover:border-[#b18d32] hover:shadow-md focus-within:border-[#b18d32] motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-300 motion-safe:ease-out motion-safe:hover:-translate-y-1">
      {canAdd && photo ? <button type="button" onClick={() => basket.add(reference)}
        aria-label={pt ? `Adicionar ${name} ao cesto` : `Add ${name} to basket`}
        className="block w-full cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700">{photo}</button> : photo}
      <div className="p-4"><h3 className="font-semibold">{language === 'en' && item.nameEn ? item.nameEn : item.name}</h3>
        {item.referenceCode && <p className="mt-2 text-sm text-[#555]">{pt ? 'Referência' : 'Reference'}: <code className="font-semibold tracking-wide text-[#242424]">{item.referenceCode}</code></p>}
        <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${item.availability === 'unavailable' ? 'bg-gray-100 text-gray-700' : 'bg-emerald-50 text-emerald-800'}`}>
          {item.availability === 'unavailable' ? (pt ? 'Indisponível' : 'Unavailable') : (pt ? 'Disponível' : 'Available')}
        </span>
        {item.photo?.startsWith('/demo/') && <p className="mt-1 text-xs text-[#555]">{pt ? 'Imagem ilustrativa' : 'Illustrative image'}</p>}
        {offer && <p className="mt-2 text-sm text-[#555] line-through">{new Intl.NumberFormat(pt ? 'pt-PT' : 'en-GB', { style: 'currency', currency }).format(Number(item.price))}</p>}
        <p className="mt-2 text-lg font-semibold text-emerald-800">{offer && !item.photo && <span className="mr-2 text-sm text-[#76570f]">{pt ? 'Promoção' : 'Offer'}</span>}{new Intl.NumberFormat(pt ? 'pt-PT' : 'en-GB', { style: 'currency', currency }).format(Number(offer ?? item.price))}</p>
        {item.confirmedAt && <p className="mt-2 text-xs font-medium text-[#76570f]"><span aria-hidden="true" className="mr-1">🧑‍🍳</span>{pt ? 'Preço e disponibilidade confirmados pelo restaurante em' : 'Price and availability confirmed by the restaurant on'} <time dateTime={item.confirmedAt}>{new Intl.DateTimeFormat(pt ? 'pt-PT' : 'en-GB', {dateStyle:'medium',timeZone:'UTC'}).format(new Date(item.confirmedAt))}</time>.</p>}
        {canAdd && <button type="button" onClick={() => basket.add(reference)} className="mt-2 text-sm font-semibold text-emerald-800 underline">
          {pt ? 'Adicionar ao cesto' : 'Add to basket'}{basket.basket[reference] ? ` (${basket.basket[reference]})` : ''}
        </button>}
      </div>
    </article>;
    })}</div>
    {visible.length === 0 && <p className="mt-4 text-sm text-[#555]">{pt ? 'Ainda não há itens nesta categoria.' : 'No items in this category yet.'}</p>}
  </div>;
}
