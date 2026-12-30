export const industryProvinceOptions={
 luanda:{pt:'Luanda',en:'Luanda'},
 huambo:{pt:'Huambo',en:'Huambo'},
 benguela:{pt:'Benguela',en:'Benguela'},
 uige:{pt:'Uíge',en:'Uíge'},
 other:{pt:'Outras províncias',en:'Other provinces'},
} as const;
export type IndustryProvinceFilter=keyof typeof industryProvinceOptions;
export const industryProvinceFilter=(value:unknown):value is IndustryProvinceFilter=>typeof value==='string'&&Object.hasOwn(industryProvinceOptions,value);
const provinceNames={luanda:['luanda'],huambo:['huambo'],benguela:['benguela'],uige:['uige','uíge','uÍge']} as const;
// Filter by the producer's recorded province, not the municipality, before limiting/paginating.
export function industryProvinceSql(value?:IndustryProvinceFilter){
 if(!industryProvinceFilter(value))return {clause:'',params:[] as string[]};
 const params:string[]=value==='other'?Object.values(provinceNames).flat():[...provinceNames[value]];
 return {clause:' AND lower(trim(p.province)) '+(value==='other'?'NOT IN':'IN')+' ('+params.map(()=>'?').join(',')+')',params};
}
