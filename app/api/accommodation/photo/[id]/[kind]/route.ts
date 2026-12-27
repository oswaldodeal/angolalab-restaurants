import { publishedAccommodationPhoto } from '@/lib/accommodations';
export const dynamic='force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{id:string;kind:string}>}){
  const {id,kind}=await params;
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
  const photo=await publishedAccommodationPhoto(id,kind).catch(()=>null);
  const value=/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(photo??'');
  if(!value)return new Response(null,{status:404,headers});
  return new Response(Uint8Array.from(Buffer.from(value[2],'base64')),{headers:{...headers,'Content-Type':value[1]}});
}
