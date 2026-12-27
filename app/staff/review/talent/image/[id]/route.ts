import { staffAuthorized } from '@/lib/staff-auth';
import { accountsConfigured } from '@/lib/account-auth';
import { talentId } from '@/lib/talent-project-fields';
import { prepareTalentProjects } from '@/lib/talent-projects';
import { executePrivateSql,sqlRows } from '@/lib/turso';
export const dynamic='force-dynamic';
export const runtime='nodejs';
const notFound=()=>new Response(null,{status:404,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 // The staff session cookie is intentionally scoped to /staff.
 // Do not serve pending images through the public image endpoint.
 if(!await staffAuthorized()||!accountsConfigured())return notFound();
 const id=(await params).id;
 if(!talentId(id))return notFound();
 try{
  await prepareTalentProjects();
  const row=sqlRows(await executePrivateSql("SELECT image_mime,image_data FROM talent_projects WHERE id=? AND status IN ('pending','published','declined','removed') AND image_data IS NOT NULL",[id]))[0];
  if(!row?.image_data||!row.image_mime||!['image/jpeg','image/png','image/webp'].includes(row.image_mime))return notFound();
  return new Response(new Uint8Array(Buffer.from(row.image_data,'base64')),{headers:{'Content-Type':row.image_mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }catch{return notFound();}
}
