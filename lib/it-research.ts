import 'server-only';
import { executePrivateSql, sqlRows } from '@/lib/turso';
import { randomUUID } from 'node:crypto';
let ready: Promise<unknown> | undefined;
function prepare() {
  ready ??= executePrivateSql(`CREATE TABLE IF NOT EXISTS it_research (
    id TEXT PRIMARY KEY, title_en TEXT NOT NULL, title_pt TEXT NOT NULL,
    body_en TEXT NOT NULL, body_pt TEXT NOT NULL, sources TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('draft','published','withdrawn')),
    created_at TEXT NOT NULL, published_at TEXT
  )`).catch(e => { ready = undefined; throw e; });
  return ready;
}
export type Study = { id:string; title_en:string; title_pt:string; body_en:string; body_pt:string; sources:string; status:'draft'|'published'|'withdrawn'; published_at:string|null };
export async function studies(publicOnly = true) {
  await prepare();
  return sqlRows(await executePrivateSql('SELECT * FROM it_research '+(publicOnly ? "WHERE status = 'published' " : '')+'ORDER BY published_at DESC, created_at DESC, id DESC')) as unknown as Study[];
}
export async function createStudy(values: string[]) {
  await prepare();
  await executePrivateSql("INSERT INTO it_research (id,title_en,title_pt,body_en,body_pt,sources,status,created_at) VALUES (?,?,?,?,?,?,'draft',?)",[randomUUID(),...values,new Date().toISOString()]);
}
export async function changeStudy(id:string, publish:boolean) {
  await prepare();
  const result = await executePrivateSql(publish ? "UPDATE it_research SET status='published',published_at=? WHERE id=? AND status='draft'" : "UPDATE it_research SET status='withdrawn' WHERE id=? AND status='published'",publish?[new Date().toISOString(),id]:[id]);
  return result.affected_row_count === 1;
}
