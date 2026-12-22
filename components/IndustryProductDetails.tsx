import type { ProductRow } from '@/lib/industry-products';
import type { IndustryLanguage } from '@/lib/industry-sectors';
import { numberLabel,unitLabel } from '@/lib/industry-product-labels';
export default function IndustryProductDetails({row,language}:{row:ProductRow;language:IndustryLanguage}){
 const pt=language==='pt',forecast=row.availability==='forecast';
 return <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
   <div><dt className="font-semibold">{pt?'Tipo de disponibilidade':'Availability type'}</dt><dd>{forecast?(pt?'Previsão de produção / colheita':'Production / harvest forecast'):(pt?'Disponível segundo o produtor':'Available as reported by producer')}</dd></div>
   <div><dt className="font-semibold">{forecast?(pt?'Quantidade prevista':'Forecast quantity'):(pt?'Quantidade declarada disponível':'Reported available quantity')}</dt><dd>{numberLabel(row.quantity,language)} {unitLabel(row.unit,language)}</dd></div>
   <div><dt className="font-semibold">{forecast?(pt?'Data prevista':'Expected date'):(pt?'Disponível desde':'Available since')}</dt><dd>{row.available_on?.split('-').reverse().join('/')}</dd></div>
   <div><dt className="font-semibold">{pt?'Informação válida até':'Information valid until'}</dt><dd>{row.expires_on?.split('-').reverse().join('/')}</dd></div>
   {row.price_aoa&&<div><dt className="font-semibold">{pt?'Preço indicativo':'Indicative price'}</dt><dd>{numberLabel(row.price_aoa,language)} AOA / {unitLabel(row.unit,language)}</dd></div>}
 </dl>;
}
