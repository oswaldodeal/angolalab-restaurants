import { staffAuthorized } from '@/lib/staff-auth';
import { productPhotoResponse } from '@/lib/industry-photo-response';
export const dynamic='force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}) {
 if(!await staffAuthorized())return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
 return productPhotoResponse((await params).id,true);
}
