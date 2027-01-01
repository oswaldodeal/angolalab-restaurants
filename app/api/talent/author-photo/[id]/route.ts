import { accountsConfigured } from '@/lib/account-auth';
import { talentId } from '@/lib/talent-project-fields';
import { getPublishedTalentAuthorPhoto } from '@/lib/talent-projects';

export const dynamic='force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
 const notFound=()=>new Response(null,{status:404,headers});
 if(!accountsConfigured()||!talentId(id))return notFound();
 const photo=await getPublishedTalentAuthorPhoto(id).catch(()=>null);
 const value=/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(photo??'');
 if(!value)return notFound();
 return new Response(Uint8Array.from(Buffer.from(value[2],'base64')),{headers:{...headers,'Content-Type':value[1]}});
}
