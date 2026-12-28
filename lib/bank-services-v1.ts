import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {prepareBankInstitutions} from '@/lib/bank-institutions-v1';
import {SERVICE_SCHEMA,SERVICE_INDEX,SERVICE_SUSPENSION,publicServiceSql,activeServiceWhere} from '@/lib/bank-service-policy';
export async function prepareBankServices(){
 await prepareBankInstitutions();
 await executePrivateSql(SERVICE_SCHEMA);await executePrivateSql(SERVICE_INDEX);await executePrivateSql(SERVICE_SUSPENSION);
}
export async function publicBankServices(id:string){await prepareBankServices();return sqlRows(await executePrivateSql(publicServiceSql+' AND s.bank_id=? ORDER BY s.created_at DESC,s.id',[id]));}
export async function activeBankCategories(){await prepareBankServices();return sqlRows(await executePrivateSql('SELECT DISTINCT s.bank_id,s.category FROM bank_services_v1 s JOIN bank_institutions_v1 b ON b.id=s.bank_id WHERE '+activeServiceWhere));}
export async function ownerBankServices(userId:string){await prepareBankServices();return sqlRows(await executePrivateSql("SELECT s.id,s.title,s.category,s.status,s.starts_on,s.expires_on,CASE WHEN s.status IN ('pending','approved') AND s.expires_on<date('now') THEN 'expired' WHEN s.status='approved' AND s.starts_on>date('now') THEN 'scheduled' ELSE s.status END AS lifecycle FROM bank_services_v1 s JOIN bank_institutions_v1 b ON b.id=s.bank_id WHERE b.owner_id=? ORDER BY s.created_at DESC LIMIT 100",[userId]));}
export async function staffBankServices(){await prepareBankServices();return sqlRows(await executePrivateSql("SELECT s.*,b.legal_name,b.status AS bank_status,b.website FROM bank_services_v1 s JOIN bank_institutions_v1 b ON b.id=s.bank_id ORDER BY CASE s.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,s.created_at DESC LIMIT 200"));}
