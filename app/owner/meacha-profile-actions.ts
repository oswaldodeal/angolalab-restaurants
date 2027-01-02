'use server';
import {auth} from '@clerk/nextjs/server';
import {cookies} from 'next/headers';
import {revalidatePath} from 'next/cache';
import {accountsConfigured} from '@/lib/account-auth';
import {ownedMeAchaBusinesses} from '@/lib/meacha-identity';
import {identityCookie,maySelectProfile} from '@/lib/meacha-identity-policy';

export type ProfileSwitchResult=''|'updated'|'invalid'|'unavailable'|'signed-out';
export async function switchMeAchaProfile(_previous:ProfileSwitchResult,form:FormData):Promise<ProfileSwitchResult>{
 if(!accountsConfigured())return 'unavailable';
 try{
  const {userId}=await auth();
  if(!userId)return 'signed-out';
  const key=form.get('profile');
  // Personal selection never depends on the business registry. Business selection is owner-checked.
  const businesses=key==='personal'?[]:await ownedMeAchaBusinesses(userId);
  if(businesses===null)return 'unavailable';
  if(!maySelectProfile(key,businesses))return 'invalid';
  const jar=await cookies();
  jar.set(identityCookie,JSON.stringify({userId,key}),{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:60*60*24*30});
  revalidatePath('/findme');revalidatePath('/pt/conta');revalidatePath('/en/account');revalidatePath('/pt/profissionais','layout');revalidatePath('/en/professionals','layout');
  return 'updated';
 }catch{return 'unavailable';}
}
