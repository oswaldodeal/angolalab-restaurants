import 'server-only';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import { randomUUID } from 'node:crypto';
export const streams=['markets','banking','logistics','tourism','business','technology'] as const;
let ready:Promise<unknown>|undefined;
function prepare(){return ready ??= (async()=>{await executePrivateSql(`CREATE TABLE IF NOT EXISTS aeis_research (
id TEXT PRIMARY KEY, stream TEXT NOT NULL, title_en TEXT NOT NULL,title_pt TEXT NOT NULL,summary_en TEXT NOT NULL,summary_pt TEXT NOT NULL,sources TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('draft','published','withdrawn')),created_at TEXT NOT NULL,published_at TEXT, topic TEXT, scope TEXT, institutions TEXT, responses TEXT, private_contacts TEXT) `);const columns=sqlRows(await executePrivateSql('PRAGMA table_info(aeis_research)')) as unknown as {name:string}[];for(const column of ['topic','scope','institutions','responses','private_contacts'])if(!columns.some(c=>c.name===column)){try{await executePrivateSql('ALTER TABLE aeis_research ADD COLUMN '+column+' TEXT');}catch(e){const current=sqlRows(await executePrivateSql('PRAGMA table_info(aeis_research)')) as unknown as {name:string}[];if(!current.some(c=>c.name===column))throw e;}}})().catch(e=>{ready=undefined;throw e;});}
export type Publication={id:string;stream:string;topic:string|null;scope:string|null;institutions:string|null;responses:string|null;title_en:string;title_pt:string;summary_en:string;summary_pt:string;sources:string;status:string;published_at:string|null};
export async function publications(stream?:string){await prepare();return sqlRows(await executePrivateSql(stream?"SELECT id,stream,topic,scope,institutions,responses,title_en,title_pt,summary_en,summary_pt,sources,status,published_at FROM aeis_research WHERE stream=? AND status='published' ORDER BY published_at DESC":"SELECT * FROM aeis_research ORDER BY created_at DESC",stream?[stream]:[])) as unknown as Publication[];}
export async function saveDraft(values:string[]){await prepare();await executePrivateSql("INSERT INTO aeis_research (id,stream,title_en,title_pt,summary_en,summary_pt,sources,topic,scope,institutions,status,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,'draft',?)",[randomUUID(),...values,new Date().toISOString()]);}
export async function decide(id:string,publish:boolean){await prepare();const result=await executePrivateSql(publish?"UPDATE aeis_research SET status='published',published_at=? WHERE id=? AND status='draft'":"UPDATE aeis_research SET status='withdrawn' WHERE id=? AND status='published'",publish?[new Date().toISOString(),id]:[id]);return result.affected_row_count===1;}

export const responseStatuses=['not_required','not_contacted','awaiting','received','no_response'] as const;
export function responseMap(raw:string|null|undefined):Record<string,string>{try{return JSON.parse(raw||'{}')||{};}catch{return {};}}
export async function recordContact(id:string,institution:string,status:string,note:string){
 await prepare();
 const rows=sqlRows(await executePrivateSql("SELECT institutions,responses,private_contacts FROM aeis_research WHERE id=? AND status IN ('draft','published')",[id])) as unknown as {institutions:string|null;responses:string|null;private_contacts:string|null}[];
 const row=rows[0];if(!row||!row.institutions?.split('\n').map(s=>s.trim()).includes(institution)||!responseStatuses.some(s=>s===status))return false;
 const responses={...responseMap(row.responses),[institution]:status};
 const history=(row.private_contacts||'')+'\n'+JSON.stringify({date:new Date().toISOString(),institution,status,note});
 const result=await executePrivateSql("UPDATE aeis_research SET responses=?,private_contacts=? WHERE id=? AND responses IS ? AND private_contacts IS ? AND status IN ('draft','published')",[JSON.stringify(responses),history,id,row.responses,row.private_contacts]);return result.affected_row_count===1;
}
