import { catalogueImage } from '@/lib/talent-illustration-images';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;const image=catalogueImage(id);if(!image)return new Response(null,{status:404});
 return new Response(new Uint8Array(Buffer.from(image,'base64')),{headers:{'Content-Type':'image/jpeg','Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'}});
}
