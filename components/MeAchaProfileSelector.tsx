'use client';
import {useActionState} from 'react';
import {switchMeAchaProfile,type ProfileSwitchResult} from '@/app/owner/meacha-profile-actions';
import type {MeAchaBusinessChoice,MeAchaIdentity} from '@/lib/meacha-identity-policy';
const kinds={restaurant:{pt:'Restaurante',en:'Restaurant'},travel:{pt:'Agência de viagens',en:'Travel agency'},accommodation:{pt:'Alojamento',en:'Accommodation'},bank:{pt:'Banco',en:'Bank'},industry:{pt:'Produtor',en:'Producer'}} as const;
export default function MeAchaProfileSelector({language,personal,businesses,activeKey,identity,compact=false}:{language:'pt'|'en';personal:MeAchaIdentity;businesses:MeAchaBusinessChoice[]|null;activeKey:string;identity:MeAchaIdentity;compact?:boolean}){
 const pt=language==='pt';
 const [result,action,pending]=useActionState(switchMeAchaProfile,'' as ProfileSwitchResult);
 const options=[{key:'personal',name:personal.name||(pt?'Perfil pessoal':'Personal profile'),label:pt?'Perfil pessoal':'Personal profile'},...(businesses??[]).map(b=>({key:b.key,name:b.name,label:kinds[b.kind][language]}))];
 const feedback=result==='updated'?(pt?'Perfil activo actualizado.':'Active profile updated.'):result==='invalid'?(pt?'Este perfil não está disponível para a sua conta.':'This profile is not available to your account.'):result==='signed-out'?(pt?'Entre novamente para alternar o perfil.':'Sign in again to switch profiles.'):result==='unavailable'?(pt?'Não foi possível alternar o perfil. Tente novamente.':'Unable to switch profiles. Try again.'):null;
 return <section id="active-profile" className={compact?"mt-2":"mt-6 scroll-mt-28 rounded-xl border border-[#ded8c5] bg-[#fffdf8] p-4 sm:p-5"}>
  {!compact&&<><h2 className="text-lg font-semibold">{pt?'Alternar perfil':'Switch profile'}</h2>
  <div className="mt-3 flex items-center gap-3">
   {identity.photo?<img src={identity.photo} alt="" className={'size-12 shrink-0 rounded-full bg-white '+(identity.business?'object-contain':'object-cover')}/>:<span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#252a32] font-semibold text-[#D2AC37]">{(identity.name|| (pt?'P':'M')).slice(0,1).toUpperCase()}</span>}
   <div className="min-w-0"><p className="break-words font-semibold">{identity.name||(pt?'Perfil pessoal':'Personal profile')}</p><p className="text-sm text-[#555]">{identity.business?(pt?'Perfil empresarial activo':'Active business profile'):(pt?'Perfil pessoal activo':'Active personal profile')}</p></div>
  </div>
  <p className="mt-3 text-sm text-[#555]">{pt?'Escolha a identidade apresentada no MeAcha. A titularidade e as permissões de gestão dos negócios não mudam.':'Choose the identity shown on FindMe. Business ownership and management permissions do not change.'}</p></>}
  {businesses===null&&<p role="status" className="mt-2 text-sm text-[#76570f]">{pt?'Os perfis empresariais estão temporariamente indisponíveis.':'Business profiles are temporarily unavailable.'}</p>}
  <form action={action} className={compact?"space-y-2":"mt-4 space-y-2"}>
   {options.map(option=><button key={option.key} type="submit" name="profile" value={option.key} disabled={pending||activeKey===option.key} className={'flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 '+(activeKey===option.key?'border-emerald-700 bg-emerald-50':'border-[#ded8c5] bg-white hover:border-[#b18d32]')}>
    <span className="min-w-0"><span className="block break-words font-semibold">{option.name}</span><span className="block text-xs text-[#555]">{option.label}</span></span>
    <span className={'shrink-0 text-sm font-semibold '+(activeKey===option.key?'text-emerald-800':'text-[#76570f]')}>{activeKey===option.key?(pt?'Activo':'Active'):(pt?'Alternar':'Switch')}</span>
   </button>)}
  </form>
  <p role="status" aria-live="polite" className={pending||feedback?"mt-2 text-sm":"sr-only"}>{pending?(pt?'A actualizar…':'Updating…'):feedback}</p>
 </section>;
}
