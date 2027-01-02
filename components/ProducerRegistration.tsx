'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useActionState } from 'react';
import {changeIndustryPublisher} from '@/app/industry/publisher-actions';
import { changeProducerEmployment } from '@/app/industry/employment-actions';
import { changeProducerPro } from '@/app/industry/pro-actions';
import { submitProducer, requestProducerVerification } from '@/app/industry/actions';
import { industryPath, industrySectors, industryRegistrationPath, type IndustryLanguage } from '@/lib/industry-sectors';
import type { ProducerRow } from '@/lib/industry-producers';

const inputClass='mt-1 block w-full rounded-lg border border-[#d9d5c9] bg-white px-4 py-3 text-[#222] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b38b23]';
export default function ProducerRegistration({language, rows, loadFailed, requestResult, children,publisherChoices,publisherSettings}:{language:IndustryLanguage;rows:ProducerRow[];loadFailed:boolean;requestResult?:string;children?:ReactNode;publisherChoices:{key:string;name:string}[];publisherSettings:Record<string,string|null>}) {
  const pt=language==='pt';
  const [result,action,pending]=useActionState(submitProducer,null);
  const fields = [
    ['name',pt?'Nome do produtor, fazenda ou empresa (público)':'Producer, farm or business name (public)','text'],
    ['representative',pt?'Nome do responsável (privado)':'Representative name (private)','text'],
    ['province',pt?'Província':'Province','text'],
    ['municipality',pt?'Município / localidade':'Municipality / locality','text'],
    ['address',pt?'Morada ou localização da exploração (privada até verificação)':'Business or farm address (private until verification)','text'],
    ['phone',pt?'Telefone comercial':'Business phone','tel'],
    ['email',pt?'Email comercial (privado)':'Business email (private)','email'],
  ];
  const messages:Record<string,string>={
    'publisher-saved':pt?'Identidade pública actualizada.':'Public publisher identity updated.',
    'publisher-invalid':pt?'Confirma a publicação da identidade.':'Confirm the publisher identity.',
    saved:pt?'Perfil Básico publicado. Pode pedir verificação quando estiver preparado.':'Basic profile published. Request verification when you are ready.',
    'employment-saved':pt?'Estado de recrutamento actualizado.':'Recruitment status updated.',
    'employment-invalid':pt?'Pedido de recrutamento inválido.':'Invalid recruitment request.',
    'pro-requested':pt?'Pedido Pro Verificado enviado.':'Pro Verified request submitted.',
    'pro-withdrawn':pt?'Participação Pro retirada.':'Pro participation withdrawn.',
    'pro-invalid':pt?'Confirme a autorização.':'Confirm consent.',
    'verification-requested':pt?'Pedido de verificação enviado.':'Verification request submitted.',
    invalid:pt?'Verifique os dados, telefone, email e autorização.':'Check the details, phone, email and consent.',
    'sign-in':pt?'Entre com uma conta AngolaLab com contacto verificado.':'Sign in with an AngolaLab account with a verified contact.',
    'not-eligible':pt?'O registo já existe ou a conta não está elegível para esta acção.':'The registration already exists or the account is not eligible for this action.',
    'product-withdrawn':pt?'Produto retirado.':'Product withdrawn.',
    'product-invalid':pt?'Confirme a retirada do produto.':'Confirm product withdrawal.',
    'product-not-eligible':pt?'Produto já alterado ou não elegível.':'Product already changed or not eligible.',
    'product-sign-in':pt?'Entre na sua conta.':'Sign in to your account.',
    unavailable:pt?'Não foi possível guardar. Tente novamente mais tarde.':'Unable to save. Please try again later.',
  };
  return <div className="min-h-screen bg-[#f3f2ef] text-[#222]"><section className="page-rail py-10 sm:py-14">
    <h1 className="text-3xl font-bold">{pt?'Registar produtor':'Register producer'}</h1>
    <p className="mt-3 max-w-3xl text-[#555]">{pt?'Regista uma exploração ou empresa em Angola. O perfil Básico é publicado após validação dos dados e autorização, sem análise manual. A verificação é uma etapa separada.':'Register a farm or business in Angola. Basic profiles are published after data and consent checks, without manual review. Verification is a separate step.'}</p>
    <section className="mt-6 rounded-xl border border-[#ded8c5] bg-white p-5 sm:p-6">
      <h2 className="text-xl font-semibold">{pt?'Os meus produtores':'My producers'}</h2>
      {requestResult&&<p role="status" className="mt-3 font-semibold">{messages[requestResult]??messages.unavailable}</p>}
      {loadFailed?<p role="alert" className="mt-3">{pt?'Não foi possível carregar os seus registos.':'Unable to load your registrations.'}</p>:rows.length===0?<p className="mt-3 text-sm text-[#555]">{pt?'Ainda não tem produtores registados.':'You have no producer registrations yet.'}</p>:<ul className="mt-3 divide-y divide-[#ded8c5]">{rows.map(row=>{
        const sector=industrySectors.find(item=>item.id===row.sector);
        return <li key={row.id} className="py-4">
          <p className="font-semibold">{row.name}</p><p className="mt-1 text-sm text-[#555]">{sector?.title[language]} · {row.municipality}, {row.province}</p>
          <p className="mt-1 text-sm font-semibold text-[#76570f]">{row.status==='pending'?(pt?'Aguarda análise da equipa AngolaLab':'Awaiting AngolaLab staff review'):row.status==='rejected'?(pt?'Registo não aprovado':'Registration not approved'):row.verified_at?(row.pro_status==='active'?(pt?'Pro Verificado':'Pro Verified'):(pt?'Verificado':'Verified')):row.verification_requested_at?(pt?'Verificação a aguardar análise':'Verification awaiting review'):(pt?'Perfil Básico publicado':'Basic profile published')}</p>
          {row.status==='basic'&&sector&&<Link href={industryPath(language,sector)+'/'+row.id} className="mt-3 inline-block text-sm font-semibold text-emerald-800 underline">{pt?'Ver perfil':'View profile'} →</Link>}
          {row.status==='basic'&&!row.verified_at&&!row.verification_requested_at&&<form action={requestProducerVerification} className="mt-4 space-y-3 rounded-lg border border-[#ded8c5] p-4">
            <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="lang" value={language}/>
            <label className="flex items-start gap-2 text-sm"><input required type="checkbox" name="confirm" className="mt-1"/> {pt?'Autorizo a análise da identidade e a publicação da morada comercial e do telefone se a verificação for aprovada.':'I consent to identity review and publication of the business address and phone if verification is approved.'}</label>
            <button type="submit" className="rounded-lg border border-[#b18a23] px-4 py-2 font-semibold text-[#75570d] hover:bg-[#fff6df]">{pt?'Pedir verificação':'Request verification'}</button>
          </form>}
          {row.status==='basic'&&row.verified_at&&<form action={changeIndustryPublisher} className="mt-4 space-y-3 rounded-lg border border-[#ded8c5] p-4">
            <h3 className="font-semibold">{pt?'Identidade pública do responsável':'Public publisher identity'}</h3>
            <p className="text-sm text-[#555]">{pt?'Selecciona o teu nome de apresentação ou uma empresa Pro Verificada que geres. Apenas o nome seleccionado será mostrado com os produtos. A ligação não certifica propriedade legal.':'Select your display name or a Pro Verified business you manage. Only the selected name will be shown with products. This link does not certify legal ownership.'}</p>
            <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="lang" value={language}/>
            <label className="block text-sm font-medium">{pt?'Publicado por':'Published by'}<select name="publisher" defaultValue={publisherSettings[row.id??'']??''} className={inputClass}><option value="">{pt?'Não mostrar':'Do not display'}</option>{publisherSettings[row.id??'']&&!publisherChoices.some(c=>c.key===publisherSettings[row.id??''])&&<option value={publisherSettings[row.id??'']??''} disabled>{pt?'Identidade indisponível':'Identity unavailable'}</option>}{publisherChoices.filter(c=>c.key!=='producer:'+row.id).map(c=><option key={c.key} value={c.key}>{c.name}</option>)}</select></label>
            <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" required className="mt-1"/>{pt?'Autorizo esta alteração da identidade pública.':'I authorise this public identity change.'}</label>
            <button type="submit" className="rounded-lg border border-[#b18a23] px-4 py-2 font-semibold text-[#75570d]">{pt?'Guardar identidade':'Save identity'}</button>
          </form>}
          {row.status==='basic'&&row.verified_at&&<form action={changeProducerPro} className="mt-4 space-y-3 rounded-lg border border-[#ded8c5] p-4"><h3 className="font-semibold">{pt?'Pro Verificado · MeAcha':'Pro Verified · FindMe'}</h3><p className="text-sm text-[#555]">{row.pro_status==='active'?(pt?'A participação está activa. Apenas produtos com verificação válida aparecem no MeAcha.':'Participation is active. Only currently verified products appear on FindMe.'):row.pro_status==='pending'?(pt?'Pedido a aguardar análise.':'Request awaiting review.'):(pt?'Peça a inclusão de produtos verificados no MeAcha. Piloto sem pagamentos.':'Request inclusion of verified products on FindMe. Pilot without payments.')}</p><input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="lang" value={language}/><input type="hidden" name="request_id" value={row.pro_request_id??''}/><label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirm" required className="mt-1"/>{row.pro_status==='active'||row.pro_status==='pending'?(pt?'Confirmo a retirada da participação Pro.':'I confirm withdrawal of Pro participation.'):(pt?'Autorizo a apresentação dos meus produtos verificados no MeAcha após aprovação.':'I authorise discovery of my verified products on FindMe after approval.')}</label><button name="decision" value={row.pro_status==='active'||row.pro_status==='pending'?'withdraw':'request'} className="rounded-lg border border-[#b18a23] px-4 py-2 font-semibold text-[#75570d]">{row.pro_status==='active'||row.pro_status==='pending'?(pt?'Retirar participação Pro':'Withdraw Pro participation'):(pt?'Pedir Pro Verificado':'Request Pro Verified')}</button></form>}
          {row.status==='basic'&&row.verified_at&&row.pro_status==='active'&&<form action={changeProducerEmployment} className="mt-4 space-y-3 rounded-lg border border-[#b18a23] p-4">
            <h3 className="font-semibold">{pt?'Oportunidades de emprego':'Job opportunities'}</h3>
            <p className="text-sm text-[#555]">{pt?'Mostra as vagas nos teus produtos verificados e no MeAcha. Os interessados contactam-te pelo telefone comercial.':'Display job vacancies on your verified products and FindMe. Interested people contact you via your business phone.'}</p>
            <input type="hidden" name="id" value={row.id??''}/><input type="hidden" name="lang" value={language}/><input type="hidden" name="request_id" value={row.pro_request_id??''}/>
            <label className="block text-sm font-medium">{pt?'Estado de recrutamento':'Recruitment status'}<select name="status" defaultValue={row.hiring==='1'?'hiring':'not-hiring'} className={inputClass}><option value="not-hiring">{pt?'Sem vagas disponíveis':'No vacancies available'}</option><option value="hiring">{pt?'Vagas de emprego disponíveis':'Job vacancies available'}</option></select></label>
            <button type="submit" className="rounded-lg bg-emerald-800 px-4 py-2 font-semibold text-white">{pt?'Guardar estado':'Save status'}</button>
          </form>}
        </li>
      })}</ul>}
    </section>
    {children}
    <form action={action} className="mt-6 rounded-xl border border-[#ded8c5] bg-white p-5 sm:p-6">
      <fieldset disabled={pending||result==='saved'} className="space-y-4">
        <legend className="mb-4 text-xl font-semibold">{pt?'Dados do produtor':'Producer details'}</legend>
        <p className="text-sm text-[#555]">{pt?'País: Angola':'Country: Angola'}</p>
        <label className="block text-sm font-medium">{pt?'Sector de produção':'Production sector'}<select required name="sector" defaultValue="" className={inputClass}><option value="" disabled>{pt?'Seleccionar sector':'Select sector'}</option>{industrySectors.map(item=><option key={item.id} value={item.id}>{item.title[language]}</option>)}</select></label>
        <p className="text-sm text-[#555]">{pt?'Indique o nome do produtor, da fazenda ou da empresa, não o nome do produto. Os produtos são registados separadamente.':'Enter the producer, farm or business name, not the product name. Products are registered separately.'}</p>
        <div className="grid gap-4 sm:grid-cols-2">{fields.map(([name,label,type])=><label key={name} className="block text-sm font-medium">{label}<input required type={type} name={name} maxLength={250} className={inputClass} placeholder={name==='phone'?'+244 …':undefined}/></label>)}</div>
        <label className="flex items-start gap-2 text-sm"><input required name="consent" type="checkbox" className="mt-1"/> {pt?'Confirmo que tenho autorização para registar este produtor e publicar imediatamente o nome, sector e localidade. Os restantes dados ficam privados até à verificação, conforme aplicável.':'I confirm I am authorised to register this producer and publish its name, sector and location immediately. Other details remain private until verification, where applicable.'}</label>
        <button type="submit" className="rounded-lg bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900 disabled:opacity-60">{pending?(pt?'A guardar…':'Saving…'):(pt?'Publicar perfil Básico':'Publish Basic profile')}</button>
      </fieldset>
      {result&&<p role="status" className="mt-4 font-semibold">{messages[result]??messages.unavailable}</p>}
      {result==='saved'&&<Link href={industryRegistrationPath(language)} onClick={event=>{event.preventDefault();window.location.reload()}} className="mt-4 inline-block font-semibold text-emerald-800 underline">{pt?'Actualizar os meus registos':'Refresh my registrations'} →</Link>}
    </form>
  </section></div>
}
