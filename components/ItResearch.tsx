import { studies } from '@/lib/it-research';
export default async function ItResearch({language}:{language:'en'|'pt'}) {
  const pt=language==='pt';
  const items=await studies().catch(()=>null);
  return <section className="mt-6 rounded-xl border border-[#ded8c5] border-t-4 border-t-[#b18d32] bg-[#fffdf8] p-5">
    <p className="text-xs font-semibold uppercase tracking-wide text-[#76570f]">{pt?'Investigação oficial da AngolaLab':'Official AngolaLab research'}</p>
    <h2 className="mt-2 text-xl font-semibold">{pt?'Investigação e Inteligência Tecnológica':'AngolaLab IT Intelligence Research'}</h2>
    <p className="mt-2 text-sm">{pt?'Compreender a tecnologia. Verificar a informação. Tomar decisões informadas.':'Understand technology. Verify information. Make informed decisions.'}</p>
    {items===null ? <p role="status" className="mt-4">{pt?'Investigação temporariamente indisponível.':'Research temporarily unavailable.'}</p> : items.length===0 ? <div className="mt-4 border-t border-[#D2AC37] pt-4"><p className="text-sm font-semibold">{pt?'Primeiro estudo de caso em preparação':'First case study in preparation'}</p><h3 className="mt-2 font-semibold">{pt?'Uma bateria interna significa que o portátil não pode ser reparado?':'Does an internal laptop battery mean the laptop cannot be repaired?'}</h3></div> : <>
      {items.map((s,i)=><details key={s.id} open={i===0} className="mt-4 border-t border-[#D2AC37] pt-4"><summary className="cursor-pointer font-semibold">{i===0?(pt?'Último estudo · ':'Latest study · '):''}{pt?s.title_pt:s.title_en}</summary><p className="mt-2 text-xs">{s.published_at?.slice(0,10)}</p><p className="mt-3 whitespace-pre-wrap break-words">{pt?s.body_pt:s.body_en}</p><h4 className="mt-3 font-semibold">{pt?'Referências':'References'}</h4><p className="whitespace-pre-wrap break-words text-sm">{s.sources}</p></details>)}
    </>}
    <p className="mt-4 text-xs text-[#555]">{pt?'As conclusões de investigação são independentes dos serviços comerciais.':'Research conclusions are independent of commercial services.'}</p>
  </section>;
}
