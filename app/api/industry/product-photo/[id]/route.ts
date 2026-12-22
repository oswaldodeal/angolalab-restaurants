import { productPhotoResponse } from '@/lib/industry-photo-response';
export const dynamic='force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}) {
 return productPhotoResponse((await params).id,false);
}
