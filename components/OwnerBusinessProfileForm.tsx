'use client';

import { useActionState, useState } from 'react';
import { saveBusinessProfile } from '@/app/owner/business-profile-actions';
import type { BusinessProfile } from '@/lib/fpp-business-profile';
import { countryCodes } from '@/lib/fpp-visitor-settings';

export default function OwnerBusinessProfileForm({ id, language, profile }: {
  id: string;
  language: 'en' | 'pt';
  profile?: BusinessProfile;
}) {
  const pt = language === 'pt';
  const countries = new Intl.DisplayNames([language], { type: 'region' });
  const [draft, setDraft] = useState(profile ?? { description: '', services: '', markets: [], published: false });
  const [result, action, pending] = useActionState(saveBusinessProfile, '');
  const [dirty, setDirty] = useState(false);
  const saved = result === 'saved' || result === 'published';
  const inputClass = 'mt-1 block w-full rounded-lg border border-[#ded8c5] bg-white p-3';

  return (
    <details className="mt-6 rounded-lg border border-[#ded8c5] p-4">
      <summary className="cursor-pointer font-semibold text-emerald-800">
        {pt ? 'Perfil Empresarial na Comunidade' : 'Community Business Profile'}
      </summary>
      <form action={action} onChange={() => setDirty(true)} onSubmit={() => setDirty(false)} className="mt-4 space-y-4">
        <input type="hidden" name="id" value={id} />
        <fieldset disabled={pending} className="space-y-4">
          <label className="block">
            {pt ? 'Sobre o restaurante' : 'About the restaurant'}
            <textarea name="description" rows={4} maxLength={2000} className={inputClass} value={draft.description}
              onChange={event => setDraft({ ...draft, description: event.target.value })} />
          </label>
          <label className="block">
            {pt ? 'Serviços' : 'Services'}
            <textarea name="services" rows={3} maxLength={1000} className={inputClass} value={draft.services}
              onChange={event => setDraft({ ...draft, services: event.target.value })} />
          </label>
          <fieldset>
            <legend className="font-semibold">{pt ? 'Países onde queremos colaborar' : 'Countries where we want to collaborate'}</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {countryCodes.map(code => (
                <label key={code} className="flex items-start gap-2">
                  <input type="checkbox" name="markets" value={code} checked={draft.markets.includes(code)}
                    className="mt-1 accent-[#927018]" onChange={event => {
                      const checked = event.target.checked;
                      setDraft(current => ({
                        ...current, markets: checked ? [...current.markets, code] : current.markets.filter(market => market !== code),
                      }));
                    }} />
                  {countries.of(code)}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex items-start gap-2">
            <input type="checkbox" name="published" checked={draft.published} className="mt-1 accent-[#927018]"
              onChange={event => setDraft({ ...draft, published: event.target.checked })} />
            {pt ? 'Mostrar estes detalhes no Perfil Empresarial' : 'Show these details on the Business Profile'}
          </label>
          <button className="rounded-lg bg-[#252a32] px-4 py-2 font-semibold text-white disabled:opacity-60">
            {pending ? (pt ? 'A guardar…' : 'Saving…') : (pt ? 'Guardar detalhes' : 'Save details')}
          </button>
        </fieldset>
        {result && !dirty && !pending && <p role="status" className={saved ? 'text-emerald-800' : 'text-red-700'}>
          {result === 'published' ? (pt ? 'Detalhes guardados e partilhados.' : 'Details saved and shared.')
            : saved ? (pt ? 'Detalhes guardados em privado.' : 'Details saved privately.')
            : (pt ? 'Não foi possível guardar os detalhes. Verifique os dados e tente novamente.' : 'Could not save the details. Check the fields and try again.')}
        </p>}
      </form>
    </details>
  );
}
