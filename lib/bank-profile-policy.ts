// BBC01: institution-only, no service or offer publication.
export const bankId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export const bankFields = [
 ['legalName','Denominação legal','Legal name'], ['country','País','Country'],
 ['city','Cidade','City'], ['regulator','Autoridade supervisora','Regulator'],
 ['licence','Número de autorização','Licence reference'], ['registerUrl','Registo oficial do regulador (HTTPS)','Official regulator register (HTTPS)'],
 ['website','Website oficial (HTTPS)','Official website (HTTPS)'], ['representative','Representante autorizado','Authorised representative'],
 ['email','Email institucional do representante (privado)','Representative institutional email (private)']
] as const;
export function officialUrl(value:string) {
 try {const u=new URL(value); return u.protocol==='https:' && !!u.hostname.includes('.') && !u.username && !u.password && !u.hash ? u.href : null;} catch {return null;}
}
export function bankSubmission(form:FormData) {
 if(form.get('consent')!=='on')return null;
 const data=bankFields.map(([key])=>form.get(key));
 if(data.some(v=>typeof v!=='string'||!v.trim()||v.length>250))return null;
 const values=data.map(v=>String(v).trim());
 const register=officialUrl(values[5]), website=officialUrl(values[6]);
 if(!register||!website||!/^\S+@[^\s@]+\.[^\s@]+$/.test(values[8]))return null;
 values[5]=register;values[6]=website;
 return values;
}
export function bankReview(form:FormData) {
 const id=form.get('id'),note=form.get('note'),decision=form.get('decision');
 if(typeof id!=='string'||!bankId.test(id)||typeof note!=='string'||note.trim().length<20||note.length>2000)return null;
 if(decision!=='basic'&&decision!=='verified'&&decision!=='pro'&&decision!=='withdrawn')return null;
 if(form.get('confirm')!=='on')return null;
 if((decision==='basic'||decision==='verified')&&['licenceChecked','authorityChecked','contactsChecked'].some(k=>form.get(k)!=='on'))return null;
 return {id,note:note.trim(),decision} as const;
}
export const bankSchema = `CREATE TABLE IF NOT EXISTS bank_institution_submissions (
 id TEXT PRIMARY KEY, owner_id TEXT NOT NULL UNIQUE, legal_name TEXT NOT NULL,
 country TEXT NOT NULL, city TEXT NOT NULL, regulator TEXT NOT NULL,
 licence TEXT NOT NULL, register_url TEXT NOT NULL, website TEXT NOT NULL,
 representative TEXT NOT NULL, email TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','basic','withdrawn')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, basic_at TEXT, basic_note TEXT,
 verification_requested_at TEXT, verified_at TEXT, verification_note TEXT,
 pro_requested_at TEXT, pro_at TEXT, pro_note TEXT, withdrawn_at TEXT, withdrawal_note TEXT,
 CHECK(status!='basic' OR basic_at IS NOT NULL),
 CHECK(verified_at IS NULL OR (basic_at IS NOT NULL AND verification_requested_at IS NOT NULL)),
 CHECK(pro_at IS NULL OR (verified_at IS NOT NULL AND pro_requested_at IS NOT NULL))
 )`;
export const bankInsert = (blocked:string)=>`INSERT INTO bank_institution_submissions
 (id,owner_id,legal_name,country,city,regulator,licence,register_url,website,representative,email)
 SELECT ?,?,?,?,?,?,?,?,?,?,? WHERE NOT (${blocked}) ON CONFLICT DO NOTHING`;
export const bankRequest = (tier:'verified'|'pro',blocked:string)=>tier==='verified'
 ? `UPDATE bank_institution_submissions SET verification_requested_at=CURRENT_TIMESTAMP WHERE owner_id=? AND status='basic' AND verification_requested_at IS NULL AND verified_at IS NULL AND NOT (${blocked})`
 : `UPDATE bank_institution_submissions SET pro_requested_at=CURRENT_TIMESTAMP WHERE owner_id=? AND status='basic' AND verified_at IS NOT NULL AND pro_requested_at IS NULL AND pro_at IS NULL AND NOT (${blocked})`;
export const bankDecisions = {
 basic: "UPDATE bank_institution_submissions SET status='basic',basic_at=CURRENT_TIMESTAMP,basic_note=? WHERE id=? AND status='pending'",
 verified: "UPDATE bank_institution_submissions SET verified_at=CURRENT_TIMESTAMP,verification_note=? WHERE id=? AND status='basic' AND verification_requested_at IS NOT NULL AND verified_at IS NULL",
 pro: "UPDATE bank_institution_submissions SET pro_at=CURRENT_TIMESTAMP,pro_note=? WHERE id=? AND status='basic' AND verified_at IS NOT NULL AND pro_requested_at IS NOT NULL AND pro_at IS NULL",
 withdrawn: "UPDATE bank_institution_submissions SET status='withdrawn',withdrawn_at=CURRENT_TIMESTAMP,withdrawal_note=? WHERE id=? AND status IN ('pending','basic')"
};
export const bankPublic = `SELECT id,legal_name,country,city,verified_at,pro_at,
 CASE WHEN verified_at IS NOT NULL THEN regulator END AS regulator,
 CASE WHEN verified_at IS NOT NULL THEN licence END AS licence,
 CASE WHEN verified_at IS NOT NULL THEN website END AS website
 FROM bank_institution_submissions WHERE status='basic'`;
