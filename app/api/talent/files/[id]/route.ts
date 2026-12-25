import {auth} from '@clerk/nextjs/server';
import {accountsConfigured} from '@/lib/account-auth';
import {verifiedContactKeys} from '@/lib/pilot-access-blocks';
import {talentId} from '@/lib/talent-project-fields';
import {downloadTalentFile,TALENT_FILE_MAX} from '@/lib/talent-files';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'X-Robots-Tag':'noindex, nofollow'};
const denied=()=>new Response(null,{status:404,headers});
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 const id=(await params).id;
 if(!accountsConfigured()||!talentId(id))return denied();
 try{
  const {userId}=await auth();if(!userId)return denied();
  const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return denied();
  const row=await downloadTalentFile(userId,id,keys);
  if(!row?.payload||!row.filename||!/^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,95}\.(txt|md)$/iu.test(row.filename)||row.filename.includes('..'))return denied();
  const data=Buffer.from(row.payload,'base64');
  if(data.length<1||data.length>TALENT_FILE_MAX||data.length!==Number(row.bytes))return denied();
  return new Response(new Uint8Array(data),{headers:{...headers,'Content-Type':'text/plain; charset=utf-8','Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(row.filename),'Content-Length':String(data.length)}});
 }catch{return denied();}
}
