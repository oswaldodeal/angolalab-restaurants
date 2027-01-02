import {getIndustryPublisherPhoto} from '@/lib/industry-publisher';
import {accountsConfigured} from '@/lib/account-auth';
export const dynamic='force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params,headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
 const notFound=()=>new Response(null,{status:404,headers});
 if(!accountsConfigured())return notFound();
 const photo=await getIndustryPublisherPhoto(id).catch(()=>null);
 const value=/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(photo??'');
 if(!value)return notFound();
 return new Response(Uint8Array.from(Buffer.from(value[2],'base64')),{headers:{...headers,'Content-Type':value[1]}});
}
