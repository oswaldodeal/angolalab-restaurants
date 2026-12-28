import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {prepareBankInstitutions} from '@/lib/bank-institutions-v1';
import {prepareBankServices} from '@/lib/bank-services-v1';
import {prepareBusinessFollowTable} from '@/lib/community-follows';
import {bankFollowStateSql,followedBanksSql,followedBankOffersSql} from '@/lib/bank-follow-policy';
export async function prepareBankFollows(){await prepareBankInstitutions();await prepareBusinessFollowTable();}
export async function bankFollowState(userId:string,id:string){await prepareBankFollows();return sqlRows(await executePrivateSql(bankFollowStateSql,[userId,userId,id]))[0];}
export async function followedBanks(userId:string){await prepareBankFollows();return sqlRows(await executePrivateSql(followedBanksSql,[userId]));}
export async function followedBankOffers(userId:string,city?:{id:string;country:string}){
 await prepareBankServices();await prepareBusinessFollowTable();
 return sqlRows(await executePrivateSql(followedBankOffersSql+(city?' AND b.city=? AND b.country=?':'')+' ORDER BY s.reviewed_at DESC,s.id LIMIT 100',city?[userId,city.id,city.country]:[userId]));
}
