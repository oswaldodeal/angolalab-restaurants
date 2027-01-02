import type {IndustryLanguage} from './industry-sectors';
export const industryRecruitmentReferral=(value:unknown)=>typeof value==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value)?value:undefined;
export function industryRecruitmentPath(language:IndustryLanguage,id:unknown){
 const producer=industryRecruitmentReferral(id);
 return producer?(language==='pt'?'/pt/conta':'/en/account')+'?producerJob='+encodeURIComponent(producer)+'#industry-recruitment':null;
}
