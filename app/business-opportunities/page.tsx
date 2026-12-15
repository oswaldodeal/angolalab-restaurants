import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { staffAuthorized } from '@/lib/staff-auth';
import { prepareFppCommunity } from '@/lib/fpp-community';
import { prepareRestaurantDatabase } from '@/lib/restaurant-data';
import { prepareTravelAgencies } from '@/lib/travel-agencies';
import { matchPostIntent } from '@/lib/fpp-matching';
import { executePrivateSql,sqlRows } from '@/lib/turso';
import { revalidatePath } from 'next/cache';

async function prepare(){
 await Promise.all([prepareFppCommunity(),prepareRestaurantDatabase(),prepareTravelAgencies()]);
 await executePrivateSql("CREATE TABLE IF NOT EXISTS business_opportunities (post_id TEXT NOT NULL, sector TEXT NOT NULL, business_id TEXT NOT NULL, summary TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY(post_id,sector,business_id))");
}
const eligible = `SELECT l.id,l.name,'restaurant' AS sector FROM restaurant_listings l JOIN restaurant_verified_contacts v ON v.id=l.id WHERE v.is_active=1 AND COALESCE(v.verified_at,'')<>'' AND COALESCE(v.public_address,'')<>'' AND COALESCE(v.public_phone,'')<>'' AND EXISTS(SELECT 1 FROM restaurant_owners o WHERE o.restaurant_id=l.id)
 UNION ALL SELECT id,agency_name,'travel' FROM travel_agency_submissions WHERE status='basic' AND verified_at IS NOT NULL`;
async function send(form:FormData){
 'use server';
 if(!await staffAuthorized()) throw Error('Unauthorized');
 const post=String(form.get('post')??''), business=String(form.get('business')??''), sector=String(form.get('sector')??''), summary=String(form.get('summary')??'').trim();
 if(!summary||summary.length>1500) throw Error('Invalid summary');
 await prepare();
 const [p]=sqlRows(await executePrivateSql("SELECT title,body FROM fpp_posts WHERE id=? AND status='published'",[post]));
 const intent=p?matchPostIntent(p.title??'',p.body??''):null;
 if(!((intent==='offers'&&sector==='restaurant')||(intent==='travel-offers'&&sector==='travel'))) throw Error('Invalid match');
 await executePrivateSql(`INSERT OR IGNORE INTO business_opportunities SELECT ?,sector,id,?,? FROM (${eligible}) WHERE id=? AND sector=?`,[post,summary,new Date().toISOString(),business,sector]);
 revalidatePath('/business-opportunities');
}
export default async function Opportunities({searchParams}:{searchParams:Promise<{lang?:string;post?:string}>}){
 const params=await searchParams,pt=params.lang!=='en',lang=pt?'pt':'en';
 const staff=await staffAuthorized(),user=await auth();
 let posts:ReturnType<typeof sqlRows>=[],businesses:ReturnType<typeof sqlRows>=[],inbox:ReturnType<typeof sqlRows>=[],failed=false;
 try{
 if(staff||user.userId){
 await prepare();
 if(staff){
 posts=sqlRows(await executePrivateSql("SELECT id,title,body FROM fpp_posts WHERE status='published' ORDER BY published_at DESC LIMIT 200")).filter(p=>['offers','travel-offers'].includes(matchPostIntent(p.title??'',p.body??'')??''));
 businesses=sqlRows(await executePrivateSql(eligible));
 }
 if(user.userId) inbox=sqlRows(await executePrivateSql(`SELECT n.*,b.name FROM business_opportunities n JOIN (${eligible}) b ON b.id=n.business_id AND b.sector=n.sector JOIN fpp_posts p ON p.id=n.post_id AND p.status='published' WHERE (n.sector='restaurant' AND EXISTS(SELECT 1 FROM restaurant_owners o WHERE o.restaurant_id=n.business_id AND o.clerk_user_id=?)) OR (n.sector='travel' AND EXISTS(SELECT 1 FROM travel_agency_submissions t WHERE t.id=n.business_id AND t.owner_id=?)) ORDER BY n.created_at DESC LIMIT 100`,[user.userId,user.userId]));
 }
 }catch{failed=true;}
 const community=pt?'/pt/profissionais':'/en/professionals';
 return <main className="min-h-[65vh] bg-white px-5 py-10 text-[#222] [color-scheme:light]"><div className="mx-auto max-w-4xl">
 <Link href={community} className="underline">{pt?'Comunidade AngolaLab':'AngolaLab Community'}</Link>
 <h1 className="mt-5 text-2xl font-semibold">{pt?'Oportunidades de negócio':'Business opportunities'}</h1>
 {failed&&<p role="alert">{pt?'Temporariamente indisponível.':'Temporarily unavailable.'}</p>}
 {!user.userId&&!staff&&<Link href={pt?'/pt/entrar':'/en/signin'}>{pt?'Iniciar sessão':'Sign in'}</Link>}
 {user.userId&&!failed&&!inbox.length&&<p className="mt-4">{pt?'Sem notificações de oportunidades.':'No opportunity notifications.'}</p>}
 {inbox.map(n=><article key={JSON.stringify([n.sector,n.business_id,n.post_id])} className="mt-4 rounded-xl border border-[#ded8c5] p-5"><h2 className="font-semibold">AngolaLab · {pt?'Oportunidade de negócio':'Business opportunity'}</h2><p className="text-sm text-gray-600">FindMe Potential Matches</p><p className="mt-4 font-semibold">{pt?'Olá':'Hello'}, {n.name}!</p><p className="mt-3 whitespace-pre-wrap">{n.summary}</p><Link className="mt-4 block underline" href={pt?'/pt/conta':'/en/account'}>{pt?'Gerir ofertas na minha conta':'Manage offers in my account'}</Link></article>)}
 {staff&&<section className="mt-8"><h2 className="font-semibold">{pt?'Enviar oportunidade (equipa)':'Send opportunity (staff)'}</h2>{posts.filter(p=>!params.post||p.id===params.post).map(p=>{const sector=matchPostIntent(p.title??'',p.body??'')==='offers'?'restaurant':'travel';return <article key={p.id} className="mt-4 rounded-xl border p-4"><h3 className="font-semibold">{p.title}</h3><p>{p.body}</p><form action={send} className="mt-3 grid gap-3"><input type="hidden" name="post" value={p.id??''}/><input type="hidden" name="sector" value={sector}/><select required name="business" className="rounded border bg-white p-2"><option value="">{pt?'Seleccionar empresa relevante':'Select relevant business'}</option>{businesses.filter(b=>b.sector===sector).map(b=><option key={b.id} value={b.id??''}>{b.name}</option>)}</select><label>{pt?'Resumo anonimizado (sem dados pessoais)':'Anonymised summary (no personal data)'}<textarea required maxLength={1500} name="summary" className="block w-full rounded border bg-white p-2"/></label><button className="rounded bg-[#252930] p-2 text-white">{pt?'Enviar notificação':'Send notification'}</button></form></article>})}</section>}
 </div></main>;
}
