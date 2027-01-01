export default function MenuConfirmationMark({confirmedAt,language,variant='text'}:{confirmedAt?:string|null;language:'pt'|'en';variant?:'text'|'badge'}){
 if(!confirmedAt)return null;
 const date=new Date(confirmedAt);
 if(!Number.isFinite(date.getTime()))return null;
 const label=language==='pt'?'Preço e disponibilidade confirmados pelo restaurante em':'Price and availability confirmed by the restaurant on';
 const formatted=new Intl.DateTimeFormat(language==='pt'?'pt-PT':'en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(date);
 return variant==='badge'
  ? <span className="absolute right-2 top-2 z-10 flex size-9 items-center justify-center rounded-full border border-[#b18d32] bg-white text-lg shadow-sm" title={label+' '+formatted}><span aria-hidden="true">🧑‍🍳</span><span className="sr-only">{label} {formatted}</span></span>
  : <p className="mt-2 text-xs font-medium text-[#76570f]"><span aria-hidden="true" className="mr-1">🧑‍🍳</span>{label} <time dateTime={confirmedAt}>{formatted}</time>.</p>;
}
