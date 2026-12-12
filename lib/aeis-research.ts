import 'server-only';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import { randomUUID } from 'node:crypto';
export const streams=['markets','banking','logistics','tourism','business','technology'] as const;
let ready:Promise<unknown>|undefined;
function prepare(){return ready ??= executePrivateSql(`CREATE TABLE IF NOT EXISTS aeis_research (
id TEXT PRIMARY KEY, stream TEXT NOT NULL, title_en TEXT NOT NULL,title_pt TEXT NOT NULL,summary_en TEXT NOT NULL,summary_pt TEXT NOT NULL,sources TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('draft','published','withdrawn')),created_at TEXT NOT NULL,published_at TEXT)`).catch(e=>{ready=undefined;throw e;});}
export type Publication={id:string;stream:string;title_en:string;title_pt:string;summary_en:string;summary_pt:string;sources:string;status:string;published_at:string|null};
export async function publications(stream?:string){await prepare();return sqlRows(await executePrivateSql(stream?"SELECT * FROM aeis_research WHERE stream=? AND status='published' ORDER BY published_at DESC":"SELECT * FROM aeis_research ORDER BY created_at DESC",stream?[stream]:[])) as unknown as Publication[];}
export async function saveDraft(values:string[]){await prepare();await executePrivateSql("INSERT INTO aeis_research (id,stream,title_en,title_pt,summary_en,summary_pt,sources,status,created_at) VALUES (?,?,?,?,?,?,?,'draft',?)",[randomUUID(),...values,new Date().toISOString()]);}
export async function decide(id:string,publish:boolean){await prepare();const result=await executePrivateSql(publish?"UPDATE aeis_research SET status='published',published_at=? WHERE id=? AND status='draft'":"UPDATE aeis_research SET status='withdrawn' WHERE id=? AND status='published'",publish?[new Date().toISOString(),id]:[id]);return result.affected_row_count===1;}
