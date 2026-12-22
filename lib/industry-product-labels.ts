import type { IndustryLanguage } from '@/lib/industry-sectors';
export const productionUnits={kg:{pt:'kg',en:'kg'},tonne:{pt:'toneladas',en:'tonnes'},unit:{pt:'unidades',en:'units'},dozen:{pt:'dúzias',en:'dozens'},litre:{pt:'litros',en:'litres'}} as const;
export function unitLabel(unit:string|null,lang:IndustryLanguage) {
  return productionUnits[unit as keyof typeof productionUnits]?.[lang]??'';
}
export function numberLabel(value:string|null,lang:IndustryLanguage) {
  return new Intl.NumberFormat(lang==='pt'?'pt-PT':'en-GB',{maximumFractionDigits:3}).format(Number(value));
}
export function productState(status:string|null,lang:IndustryLanguage) {
  const labels:Record<string,{pt:string;en:string}>={pending:{pt:'Aguarda análise',en:'Awaiting review'},approved:{pt:'Produto verificado',en:'Verified product'},rejected:{pt:'Não aprovado',en:'Not approved'},withdrawn:{pt:'Retirado',en:'Withdrawn'},revoked:{pt:'Verificação revogada',en:'Verification revoked'}};
  return labels[status??'']?.[lang]??'';
}
