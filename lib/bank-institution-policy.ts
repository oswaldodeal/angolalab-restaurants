import { CITIES, COUNTRIES } from './store';
export const BANK_SCHEMA = `CREATE TABLE IF NOT EXISTS bank_institutions_v1 (
 id TEXT PRIMARY KEY, owner_id TEXT NOT NULL UNIQUE, legal_name TEXT NOT NULL,
 country TEXT NOT NULL, city TEXT NOT NULL, regulator TEXT NOT NULL, licence TEXT NOT NULL,
 register_url TEXT NOT NULL, website TEXT NOT NULL, representative TEXT NOT NULL, representative_email TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','basic','verified','pro','rejected','suspended')),
 request TEXT CHECK(request IS NULL OR request IN ('verified','pro')),
 consent_at TEXT NOT NULL, version TEXT NOT NULL, review_note TEXT,
 CHECK(request IS NULL OR (request='verified' AND status='basic') OR (request='pro' AND status='verified'))
)`;
export const BANK_UNIQUE = "CREATE UNIQUE INDEX IF NOT EXISTS bank_institutions_v1_licence ON bank_institutions_v1(country,lower(trim(regulator)),lower(trim(licence)))";
export const publicBankSql = "SELECT id,legal_name,country,city,status,CASE WHEN status IN ('verified','pro') THEN website END AS website FROM bank_institutions_v1 WHERE status IN ('basic','verified','pro')";
export const bankId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export function bankWebsite(raw:string) {
 try {const url=new URL(raw);return url.protocol==='https:'&&url.hostname.includes('.')&&!url.username&&!url.password&&!url.hash?url.href:null;}catch{return null;}
}
export const bankFields = [
 ['legal_name','Denominação legal','Legal name'],['regulator','Autoridade supervisora','Regulator'],['licence','Referência da autorização','Licence reference'],
 ['register_url','Registo oficial do regulador (HTTPS)','Official regulator register (HTTPS)'],['website','Website oficial (HTTPS)','Official website (HTTPS)'],
 ['representative','Representante autorizado (privado)','Authorised representative (private)'],['representative_email','Email institucional (privado)','Institutional email (private)']
] as const;
export function validateBank(form:FormData) {
 if(form.get('consent')!=='on')return null;
 const country=form.get('country'),city=form.get('city');
 if(!COUNTRIES.some(c=>c.id===country)||!CITIES.some(c=>c.id===city&&c.country===country))return null;
 const raw=bankFields.map(([key])=>form.get(key));
 if(raw.some(v=>typeof v!=='string'||!v.trim()||v.length>250))return null;
 const [legal,regulator,licence,register,website,representative,email]=raw.map(v=>String(v).trim());
 const r=bankWebsite(register),w=bankWebsite(website);
 if(!r||!w||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email))return null;
 return [legal,String(country),String(city),regulator,licence,r,w,representative,email];
}
export function bankInsert(blocked:string){return `INSERT INTO bank_institutions_v1
 (id,owner_id,legal_name,country,city,regulator,licence,register_url,website,representative,representative_email,consent_at,version)
 SELECT ?,?,?,?,?,?,?,?,?,?,?,?,? WHERE NOT (${blocked}) ON CONFLICT DO NOTHING`;}
export function bankRequest(blocked:string){return `UPDATE bank_institutions_v1 SET request=?,version=? WHERE owner_id=? AND status=? AND request IS NULL AND NOT (${blocked})`;}
export const bankDecisions = {
 publish: "status='basic',request=NULL WHERE status='pending'",
 reject: "status='rejected',request=NULL WHERE status='pending'",
 verify: "status='verified',request=NULL WHERE status='basic' AND request='verified'",
 pro: "status='pro',request=NULL WHERE status='verified' AND request='pro'",
 decline: "request=NULL WHERE request IS NOT NULL AND status IN ('basic','verified')",
 suspend: "status='suspended',request=NULL WHERE status IN ('basic','verified','pro')",
 reopen: "status='pending',request=NULL WHERE status IN ('rejected','suspended')"
} as const;
export type BankDecision=keyof typeof bankDecisions;
export function bankReview(form:FormData) {
 const id=form.get('id'),version=form.get('version'),decision=form.get('decision'),note=form.get('note');
 if(typeof id!=='string'||!bankId.test(id)||typeof version!=='string'||!bankId.test(version)||typeof decision!=='string'||!Object.hasOwn(bankDecisions,decision)||typeof note!=='string'||note.trim().length<20||note.length>2000||form.get('confirm')!=='on')return null;
 if(['publish','verify','pro'].includes(decision)&&['licence_checked','authority_checked','website_checked'].some(k=>form.get(k)!=='on'))return null;
 return {id,version,note:note.trim(),decision:decision as BankDecision};
}
export function reviewSql(decision:BankDecision){return "UPDATE bank_institutions_v1 SET version=?,review_note=?,"+bankDecisions[decision]+" AND id=? AND version=?";}
