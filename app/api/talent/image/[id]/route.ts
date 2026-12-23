import { auth } from '@clerk/nextjs/server';
import { accountsConfigured } from '@/lib/account-auth';
import { staffAuthorized } from '@/lib/staff-auth';
import { talentId } from '@/lib/talent-project-fields';
import { prepareTalentProjects } from '@/lib/talent-projects';
import { executePrivateSql,sqlRows } from '@/lib/turso';
export const dynamic='force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 const id=(await params).id;
 if(!talentId(id)||!accountsConfigured())return new Response(null,{status:404});
 try{
  await prepareTalentProjects();
  let row=sqlRows(await executePrivateSql("SELECT image_mime,image_data FROM talent_projects WHERE id=? AND status='published' AND image_data IS NOT NULL",[id]))[0];
  if(!row){
   const staff=await staffAuthorized();
   const userId=staff?null:(await auth()).userId;
   if(!staff&&!userId)return new Response(null,{status:404});
   row=sqlRows(await executePrivateSql("SELECT image_mime,image_data FROM talent_projects WHERE id=? AND image_data IS NOT NULL AND "+(staff?"status IN ('pending','published','declined','removed')":"owner_id=?"),staff?[id]:[id,userId]))[0];
  }
  if(!row?.image_data||!row.image_mime||!['image/jpeg','image/png','image/webp'].includes(row.image_mime))return new Response(null,{status:404});
  return new Response(new Uint8Array(Buffer.from(row.image_data,'base64')),{headers:{'Content-Type':row.image_mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }catch{return new Response(null,{status:404});}
}
