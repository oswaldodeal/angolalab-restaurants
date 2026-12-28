import {bankId,bankWebsite} from './bank-institution-policy';

export const serviceTypes = [
 {id:'accounts',pt:'Contas bancárias',en:'Bank accounts'},
 {id:'cards',pt:'Cartões',en:'Cards'},
 {id:'payments',pt:'Pagamentos e transferências',en:'Payments & transfers'},
 {id:'credit',pt:'Crédito e financiamento',en:'Credit & finance'},
 {id:'savings',pt:'Poupança',en:'Savings'},
 {id:'business',pt:'Serviços empresariais',en:'Business banking'},
] as const;
export const SERVICE_SCHEMA = `CREATE TABLE IF NOT EXISTS bank_services_v1 (
 id TEXT PRIMARY KEY, bank_id TEXT NOT NULL REFERENCES bank_institutions_v1(id),
 category TEXT NOT NULL CHECK(category IN ('accounts','cards','payments','credit','savings','business')),
 title TEXT NOT NULL, description TEXT NOT NULL, offer TEXT NOT NULL, fees TEXT NOT NULL,
 eligibility TEXT NOT NULL, conditions TEXT NOT NULL, source_url TEXT NOT NULL,
 starts_on TEXT NOT NULL, expires_on TEXT NOT NULL CHECK(expires_on>=starts_on),
 language TEXT NOT NULL CHECK(language IN ('pt','en')),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','revoked','withdrawn')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, reviewed_at TEXT, review_note TEXT,
 version TEXT NOT NULL
)`;
export const SERVICE_INDEX = 'CREATE INDEX IF NOT EXISTS bank_services_v1_lookup ON bank_services_v1(bank_id,status,expires_on)';
export const SERVICE_SUSPENSION = `CREATE TRIGGER IF NOT EXISTS bank_services_v1_suspend AFTER UPDATE OF status ON bank_institutions_v1
 WHEN NEW.status='suspended' AND OLD.status!='suspended' BEGIN
 UPDATE bank_services_v1 SET status='revoked', review_note='Institution suspended', reviewed_at=CURRENT_TIMESTAMP
 WHERE bank_id=NEW.id AND status IN ('pending','approved'); END`;
export const serviceFields = [
 ['title','Nome do serviço','Service name',120],
 ['description','Descrição do serviço','Service description',1500],
 ['offer','Oferta concreta / benefício','Specific offer / benefit',1000],
 ['fees','Custos, taxas e moeda (incluindo eventuais custos adicionais)','Fees, charges and currency (including additional costs)',1200],
 ['eligibility','Elegibilidade e documentos necessários','Eligibility and documents required',1200],
 ['conditions','Condições e limitações da oferta','Offer terms and limitations',1600],
 ['source_url','Fonte oficial para análise (HTTPS)','Official evidence for review (HTTPS)',500],
] as const;
function validDate(v:unknown):v is string{return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;}
export function validateService(form:FormData,today=new Date().toISOString().slice(0,10)){
 const category=form.get('category'),lang=form.get('lang'),start=form.get('starts_on'),end=form.get('expires_on');
 if(!serviceTypes.some(t=>t.id===category)||(lang!=='pt'&&lang!=='en')||form.get('confirm')!=='on'||!validDate(start)||!validDate(end)||end<today||start>end)return null;
 const raw=serviceFields.map(([k,,,max])=>{const v=form.get(k);return typeof v==='string'&&v.trim()&&v.length<=max?v.trim():null;});
 if(raw.some(v=>v===null))return null;
 const source=bankWebsite(raw[6]!);if(!source)return null;
 return [String(category),...raw.slice(0,6) as string[],source,start,end,lang];
}
export function submitServiceSql(blocked:string){return `INSERT INTO bank_services_v1(id,bank_id,category,title,description,offer,fees,eligibility,conditions,source_url,starts_on,expires_on,language,version)
 SELECT ?,id,?,?,?,?,?,?,?,?,?,?,?,? FROM bank_institutions_v1 WHERE owner_id=? AND status IN ('verified','pro') AND NOT (${blocked})`;}
export function withdrawServiceSql(blocked:string){return `UPDATE bank_services_v1 SET status='withdrawn',version=? WHERE id=? AND status IN ('pending','approved') AND bank_id IN (SELECT id FROM bank_institutions_v1 WHERE owner_id=? AND NOT (${blocked}))`;}
export const activeServiceWhere="s.status='approved' AND b.status IN ('verified','pro') AND s.starts_on<=date('now') AND s.expires_on>=date('now')";
export const publicServiceSql="SELECT s.id,s.bank_id,s.category,s.title,s.description,s.offer,s.fees,s.eligibility,s.conditions,s.starts_on,s.expires_on,s.language FROM bank_services_v1 s JOIN bank_institutions_v1 b ON b.id=s.bank_id WHERE "+activeServiceWhere;
export function serviceReview(form:FormData){
 const id=form.get('id'),version=form.get('version'),decision=form.get('decision'),note=form.get('note');
 if(typeof id!=='string'||!bankId.test(id)||typeof version!=='string'||!bankId.test(version)||typeof note!=='string'||note.trim().length<20||note.length>2000||form.get('confirm')!=='on'||(decision!=='approve'&&decision!=='reject'&&decision!=='revoke'))return null;
 if(decision==='approve'&&['source_checked','terms_checked','promotion_checked'].some(k=>form.get(k)!=='on'))return null;
 return {id,version,decision:decision as 'approve'|'reject'|'revoke',note:note.trim()};
}
export function serviceDecisionSql(decision:'approve'|'reject'|'revoke'){
 const state=decision==='approve'?'approved':decision==='reject'?'rejected':'revoked';
 return `UPDATE bank_services_v1 SET status='${state}',version=?,review_note=?,reviewed_at=CURRENT_TIMESTAMP WHERE id=? AND version=? AND status='${decision==='revoke'?'approved':'pending'}'`+(decision==='approve'?" AND expires_on>=date('now') AND EXISTS (SELECT 1 FROM bank_institutions_v1 b WHERE b.id=bank_services_v1.bank_id AND b.status IN ('verified','pro'))":"");
}
