import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {bankSchema,bankPublic,bankId} from '@/lib/bank-profile-policy';
export function bankPilotEnabled(){return process.env.VERCEL_ENV!=='production';}
export async function prepareBanks(){
 if(!bankPilotEnabled())throw new Error('BANK_PILOT_DISABLED');
 await executePrivateSql(bankSchema);
 await executePrivateSql("CREATE UNIQUE INDEX IF NOT EXISTS bank_licence_identity ON bank_institution_submissions(lower(trim(country)),lower(trim(regulator)),lower(trim(licence)))");
}
export async function publicBanks(){if(!bankPilotEnabled())return [];await prepareBanks();return sqlRows(await executePrivateSql(bankPublic+' ORDER BY legal_name LIMIT 100'));}
export async function publicBank(id:string){if(!bankId.test(id)||!bankPilotEnabled())return null;await prepareBanks();return sqlRows(await executePrivateSql(bankPublic+' AND id=? LIMIT 1',[id]))[0]??null;}
export async function ownerBank(userId:string){await prepareBanks();return sqlRows(await executePrivateSql('SELECT id,legal_name,country,city,status,verification_requested_at,verified_at,pro_requested_at,pro_at FROM bank_institution_submissions WHERE owner_id=? LIMIT 1',[userId]))[0]??null;}
export async function staffBanks(){await prepareBanks();return sqlRows(await executePrivateSql('SELECT id,legal_name,country,city,regulator,licence,register_url,website,representative,email,status,created_at,basic_at,basic_note,verification_requested_at,verified_at,verification_note,pro_requested_at,pro_at,pro_note,withdrawn_at,withdrawal_note FROM bank_institution_submissions ORDER BY created_at DESC LIMIT 100'));}
