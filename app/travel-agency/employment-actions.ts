'use server';
import {auth} from '@clerk/nextjs/server';
import {revalidatePath} from 'next/cache';
import {prepareTravelAgencies} from '@/lib/travel-agencies';
import {executePrivateSql} from '@/lib/turso';
import {verifiedContactKeys,pilotContactBlocked} from '@/lib/pilot-access-blocks';
export async function saveTravelEmployment(_previous:string,form:FormData):Promise<string>{
 try{
 const {userId}=await auth();if(!userId)return 'denied';
 const id=String(form.get('id')??''),status=String(form.get('status')??'');
 if(!['hidden','hiring','not_hiring'].includes(status))return 'invalid';
 const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'denied';
 await prepareTravelAgencies();
 const result=await executePrivateSql(`UPDATE travel_agency_submissions SET employment_status=? WHERE id=? AND owner_id=? AND status='basic' AND verified_at IS NOT NULL AND pro_at IS NOT NULL AND NOT (${pilotContactBlocked})`,[status,id,userId,keys]);
 if(result.affected_row_count!==1)return 'denied';
 revalidatePath('/pt/conta');revalidatePath('/en/account');revalidatePath('/pt/viagens/'+id);revalidatePath('/en/travelling/'+id);
 return 'saved';
 }catch{return 'unavailable';}
}
