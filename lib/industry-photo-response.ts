import 'server-only';
import { producerId } from '@/lib/industry-producers';
import { prepareIndustryProducts } from '@/lib/industry-products';
import { executePrivateSql,sqlRows } from '@/lib/turso';
const missing=()=>new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
export async function productPhotoResponse(id:string,staff:boolean){
 if(!producerId(id))return missing();
 try{
  await prepareIndustryProducts();
  const guard=staff?"ph.status IN ('pending','approved')":"ph.status='approved' AND i.status='approved' AND i.expires_on>=? AND p.status='basic' AND p.verified_at=i.producer_verified_at";
  const row=sqlRows(await executePrivateSql(`SELECT ph.mime,ph.data_base64 FROM industry_product_photos ph JOIN industry_products i ON i.id=ph.product_id JOIN industry_producers p ON p.id=i.producer_id WHERE ph.photo_id=? AND ${guard} LIMIT 1`,staff?[id]:[id,new Date().toISOString().slice(0,10)]))[0];
  if(!row?.mime||!row.data_base64||!['image/jpeg','image/png','image/webp'].includes(row.mime))return missing();
  const bytes=new Uint8Array(Buffer.from(row.data_base64,'base64'));
  return new Response(bytes,{headers:{'Content-Type':row.mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}});
 }catch{return missing();}
}
