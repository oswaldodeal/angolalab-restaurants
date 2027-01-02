import Link from 'next/link';
import {industryRecruitmentPath} from '@/lib/industry-recruitment-path';
import IndustryPublisherIdentity from '@/components/IndustryPublisherIdentity';
import IndustryProducerIdentity from '@/components/IndustryProducerIdentity';
import type { ProductRow } from '@/lib/industry-products';
import type { IndustryLanguage } from '@/lib/industry-sectors';
import { industryProductName } from '@/lib/industry-product-labels';
import IndustryProductImage from '@/components/IndustryProductImage';
import IndustryProductDetails from '@/components/IndustryProductDetails';

export default function IndustryPublicProductCard({row,language,hidePublisher=false}:{row:ProductRow;language:IndustryLanguage;hidePublisher?:boolean}){
 const pt=language==='pt',name=industryProductName(row.name,language),recruitment=industryRecruitmentPath(language,row.producer_id);
 return <article id={row.id??undefined} className="scroll-mt-24 overflow-hidden rounded-xl border border-[#ded8c5] bg-white">
  {row.photo_id&&<IndustryProductImage src={'/api/industry/product-photo/'+row.photo_id} name={name} language={language} illustration={Boolean(row.photo_illustration_id)}/>}
  <div className="p-5 sm:p-6">
   <h3 className="text-xl font-semibold">{name}</h3>
   <p className="mt-1 text-sm font-semibold text-emerald-800">{pt?'Produto Verificado':'Verified product'}</p>
   <IndustryProductDetails row={row} language={language}/>
   <div className="mt-4 border-t border-[#ded8c5] pt-4 text-sm">
    <p className="font-semibold text-emerald-800">{row.pro_active==='1'?(pt?'Produtor Pro Verificado':'Pro Verified producer'):(pt?'Produtor Verificado':'Verified producer')}</p>
    <p className="mt-3 text-xs font-semibold text-[#555]">{pt?'Nome do produtor, fazenda ou empresa':'Producer, farm or business name'}</p>
    <p className="mt-1"><IndustryProducerIdentity name={row.producer_name} producerId={row.producer_id} sector={row.sector} language={language}/></p>
    {!hidePublisher&&<div className="mt-2"><IndustryPublisherIdentity name={row.publisher_name} producerId={row.producer_id} profileId={row.publisher_profile_id} hasPhoto={row.publisher_has_photo==='1'} language={language}/></div>}
    <p className="mt-1">{[row.public_address,row.municipality,row.province,'Angola'].filter(Boolean).join(', ')}</p>
    {row.public_phone&&<p className="mt-2"><span className="font-semibold">{pt?'Telefone comercial':'Business phone'}: </span><a href={'tel:'+row.public_phone.replace(/[^+0-9]/g,'')} className="font-semibold text-emerald-800 underline">{row.public_phone}</a></p>}
    {row.pro_active==='1'&&row.hiring==='1'&&<div className="mt-4 rounded-lg border border-[#b18d32] bg-[#fffaf0] p-3">
      <p className="text-sm font-bold text-[#76570f]">{pt?'VAGAS DE EMPREGO DISPONÍVEIS':'JOB VACANCIES AVAILABLE'}</p>
      {recruitment&&<Link href={recruitment} className="mt-2 inline-block font-semibold text-emerald-800 underline">{pt?'Pergunta sobre vagas':'Ask about vacancies'} →</Link>}
    </div>}
   </div>
  </div>
 </article>
}
