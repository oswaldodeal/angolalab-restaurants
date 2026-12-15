import Link from 'next/link';
import { matchPostIntent } from '@/lib/fpp-matching';
import { staffAuthorized } from '@/lib/staff-auth';
import { prepareFppCommunity } from '@/lib/fpp-community';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import { revalidatePath } from 'next/cache';

const categories = ['markets','banking','logistics','tourism','business','technology'] as const;
const labels = {markets:['Mercados','Markets'],banking:['Banca','Banking'],logistics:['Logística','Logistics'],tourism:['Turismo','Tourism'],business:['Negócios','Business'],technology:['Tecnologia','Technology']};
async function prepare() {
  await prepareFppCommunity();
  await executePrivateSql(`CREATE TABLE IF NOT EXISTS pio_answers (
    post_id TEXT PRIMARY KEY NOT NULL REFERENCES fpp_posts(id),
    category TEXT NOT NULL, question TEXT NOT NULL, answer TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`);
}
async function save(form: FormData) {
  'use server';
  if (!await staffAuthorized()) throw new Error('Unauthorized');
  const id = String(form.get('post') ?? '');
  const category = String(form.get('category') ?? '');
  const question = String(form.get('question') ?? '').trim();
  const answer = String(form.get('answer') ?? '').trim();
  if (!/^[a-f0-9-]{36}$/.test(id) || !categories.some(c=>c===category) || !question || question.length>2000 || !answer || answer.length>6000) throw new Error('Invalid answer');
  await prepare();
  await executePrivateSql(`INSERT INTO pio_answers(post_id,category,question,answer,updated_at)
    SELECT id,?,?,?,? FROM fpp_posts WHERE id=? AND status='published'
    ON CONFLICT(post_id) DO UPDATE SET category=excluded.category,question=excluded.question,answer=excluded.answer,updated_at=excluded.updated_at`,[category,question,answer,new Date().toISOString(),id]);
  revalidatePath('/pio');
}
async function remove(form: FormData) {
  'use server';
  if (!await staffAuthorized()) throw new Error('Unauthorized');
  await prepare();
  await executePrivateSql('DELETE FROM pio_answers WHERE post_id=?',[String(form.get('post')??'')]);
  revalidatePath('/pio');
}
export default async function Pio({searchParams}:{searchParams:Promise<{lang?:string;category?:string;post?:string}>}) {
  const params=await searchParams;
  const pt=params.lang!=='en';
  const lang=pt?'pt':'en';
  const staff=await staffAuthorized();
  const category=categories.find(c=>c===params.category);
  const post=typeof params.post==='string'&&/^[a-f0-9-]{36}$/.test(params.post)?params.post:undefined;
  const community=pt?'/pt/profissionais':'/en/professionals';
  let records:ReturnType<typeof sqlRows>=[];
  let source:ReturnType<typeof sqlRows>[number]|undefined;
  let candidates: ReturnType<typeof sqlRows>=[];
  let failed=false;
  try {
    await prepare();
    records=sqlRows(await executePrivateSql(`SELECT a.* FROM pio_answers a JOIN fpp_posts p ON p.id=a.post_id WHERE p.status='published' AND (? IS NULL OR a.category=?) ORDER BY a.updated_at DESC LIMIT 100`,[category??null,category??null]));
    if(staff) candidates=sqlRows(await executePrivateSql(`SELECT p.id,p.title,p.body FROM fpp_posts p WHERE p.status='published' AND NOT EXISTS (SELECT 1 FROM pio_answers a WHERE a.post_id=p.id) ORDER BY p.published_at DESC LIMIT 200`)).filter(p=>{const intent=matchPostIntent(p.title??'',p.body??'');return intent==='offers'||intent==='travel-offers';});
    if(staff&&post) [source]=sqlRows(await executePrivateSql("SELECT p.id,p.title,p.body,a.question,a.answer,a.category FROM fpp_posts p LEFT JOIN pio_answers a ON a.post_id=p.id WHERE p.id=? AND p.status='published'",[post]));
  } catch {failed=true;}
  const sourceIntent=source?matchPostIntent(source.title??'',source.body??''):null;
  return <main className="mx-auto min-h-[65vh] max-w-4xl bg-white px-5 py-10 text-[#222] [color-scheme:light]">
    <div className="flex flex-wrap justify-between gap-3"><Link href={community} className="underline">{pt?'Comunidade AngolaLab':'AngolaLab Community'}</Link><Link href={'/pio?lang='+(pt?'en':'pt')}>{pt?'EN':'PT'}</Link></div>
    <h1 className="mt-6 text-2xl font-semibold">{pt?'Perfil Institucional Oficial':'Official Institutional Profile'}</h1>
    <p className="mt-2 text-sm text-gray-600">{pt?'Respostas seleccionadas da comunidade. Perfil de consulta.':'Selected community answers. Read-only profile.'}</p>
    {failed&&<p role="alert">{pt?'Arquivo temporariamente indisponível.':'Archive temporarily unavailable.'}</p>}
    {staff&&<section className="mt-5 rounded-xl border border-[#ded8c5] p-4">
      <h2 className="font-semibold">{pt?'Pedidos identificados na comunidade':'Requests identified in the community'}</h2>
      <p className="mt-1 text-sm text-gray-600">{pt?'Possíveis pedidos de clientes nas últimas 200 publicações não arquivadas. Confirme a intenção antes de responder.':'Potential customer requests among the latest 200 unarchived posts. Confirm intent before responding.'}</p>
      {!failed&&!candidates.length&&<p className="mt-3 text-sm">{pt?'Nenhum pedido identificado.':'No requests identified.'}</p>}
      {candidates.map(p=>{const intent=matchPostIntent(p.title??'',p.body??'');return <article key={p.id} className="mt-3 rounded-lg border p-3">
        <p className="text-xs font-semibold text-[#76570f]">{intent==='offers'?(pt?'Alimentação · Restaurantes':'Food · Restaurants'):(pt?'Viagens':'Travel')}</p>
        <h3 className="mt-1 font-semibold break-words">{p.title}</h3><p className="mt-1 whitespace-pre-wrap break-words text-sm">{p.body}</p>
        <div className="mt-2 flex flex-wrap gap-3 text-sm"><Link className="underline" href={community+'?post='+p.id}>{pt?'Ver publicação':'View post'}</Link><Link className="underline" href={'/findme?lang='+lang+'&category='+intent+'&post='+p.id+'#findme-results'}>{pt?'Possíveis correspondências':'Potential matches'}</Link><Link className="font-semibold text-[#76570f] underline" href={'/pio?lang='+lang+'&post='+p.id}>{pt?'Analisar e responder':'Review and answer'}</Link></div>
      </article>})}
    </section>}
    {staff&&source&&<form action={save} className="mt-5 grid gap-3 rounded-xl border p-4">
      <h2 className="font-semibold">{pt?'Registar resposta institucional':'Record institutional answer'}</h2>
      <p className="whitespace-pre-wrap">{source.title}: {source.body}</p>
      <input type="hidden" name="post" value={source.id??''}/>
      <select className="rounded border bg-white p-2 text-[#222]" name="category" defaultValue={source.category??(sourceIntent==='travel-offers'?'tourism':'business')}>{categories.map(c=><option key={c} value={c}>{labels[c][pt?0:1]}</option>)}</select>
      <label>{pt?'Pergunta anonimizada (sem dados pessoais)':'Anonymised question (no personal details)'}<textarea required name="question" maxLength={2000} defaultValue={source.question??''} className="block w-full rounded border bg-white p-2 text-[#222]"/></label>
      <label>{pt?'Resposta AngolaLab':'AngolaLab answer'}<textarea required name="answer" maxLength={6000} defaultValue={source.answer??''} className="block w-full rounded border bg-white p-2 text-[#222]"/></label>
      <button className="rounded bg-[#252930] p-2 text-white">{pt?'Guardar resposta':'Save answer'}</button>
    </form>}
    <form method="get" className="mt-6 flex gap-2"><input type="hidden" name="lang" value={lang}/><select name="category" defaultValue={category??''} className="rounded border bg-white p-2 text-[#222]"><option value="">{pt?'Todas as categorias':'All categories'}</option>{categories.map(c=><option key={c} value={c}>{labels[c][pt?0:1]}</option>)}</select><button className="rounded border px-3">{pt?'Filtrar':'Filter'}</button></form>
    {!failed&&!records.length&&<p className="mt-6">{pt?'Ainda não existem respostas arquivadas.':'No archived answers yet.'}</p>}
    {records.map(a=><article key={a.post_id} className="mt-5 rounded-2xl border border-[#ded8c5] bg-white p-5">
      <header className="flex items-center gap-3 border-b pb-4"><span className="grid h-12 w-12 place-items-center rounded-full bg-[#252930] font-bold text-[#D4AF37]">AL</span><div><strong>AngolaLab <span className="text-[#987521]">✓</span></strong><p className="text-sm text-gray-600">{pt?'Perfil Institucional Oficial':'Official Institutional Profile'}</p></div></header>
      <p className="mt-3 text-xs text-gray-600">{labels[a.category as keyof typeof labels]?.[pt?0:1]}</p>
      <div className="ml-auto mt-3 max-w-[88%] whitespace-pre-wrap break-words rounded-2xl bg-gray-100 p-4">{a.question}</div>
      <div className="mt-4"><strong>AngolaLab</strong><p className="mt-2 whitespace-pre-wrap break-words">{a.answer}</p></div>
      <footer className="mt-4 border-t pt-3 text-sm text-gray-600">{pt?'Origem: Comunidade AngolaLab':'Source: AngolaLab Community'} · {a.updated_at?.slice(0,10)}</footer>
      {staff&&<div className="mt-3 flex gap-4"><Link href={'/pio?lang='+lang+'&post='+a.post_id}>{pt?'Editar':'Edit'}</Link><form action={remove}><input type="hidden" name="post" value={a.post_id??''}/><button className="text-red-700">{pt?'Retirar':'Remove'}</button></form></div>}
    </article>)}
  </main>;
}
