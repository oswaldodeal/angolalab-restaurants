import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {BANK_SCHEMA,BANK_UNIQUE,publicBankSql,bankId} from '@/lib/bank-institution-policy';
export async function prepareBankInstitutions(){
 if(process.env.VERCEL_ENV==='production')throw new Error('BANK_PILOT_DISABLED');
 await executePrivateSql(BANK_SCHEMA);await executePrivateSql(BANK_UNIQUE);
}
export async function publishedBanks(){if(process.env.VERCEL_ENV==='production')return [];await prepareBankInstitutions();return sqlRows(await executePrivateSql(publicBankSql+' ORDER BY legal_name LIMIT 100'));}
export async function publishedBank(id:string){if(!bankId.test(id)||process.env.VERCEL_ENV==='production')return null;await prepareBankInstitutions();return sqlRows(await executePrivateSql(publicBankSql+' AND id=? LIMIT 1',[id]))[0]??null;}
export async function myBank(userId:string){await prepareBankInstitutions();return sqlRows(await executePrivateSql('SELECT id,legal_name,country,city,status,request FROM bank_institutions_v1 WHERE owner_id=?',[userId]))[0]??null;}
export async function bankReviewQueue(){await prepareBankInstitutions();return sqlRows(await executePrivateSql('SELECT id,legal_name,country,city,regulator,licence,register_url,website,representative,representative_email,status,request,consent_at,version,review_note FROM bank_institutions_v1 ORDER BY consent_at DESC LIMIT 100'));}
