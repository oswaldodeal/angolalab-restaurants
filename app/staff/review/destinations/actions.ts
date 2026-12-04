'use server';
import { staffAuthorized } from '@/lib/staff-auth';
import { destinations } from '@/lib/destinations';
import { prepareDestinationImages, destinationCatalogue } from '@/lib/destination-images';
import { executePrivateSql } from '@/lib/turso';
import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
export async function manageDestinationImage(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const id=form.get('id'),action=form.get('action'),revision=form.get('revision');
 if(typeof id!=='string'||typeof revision!=='string')redirect('/staff/review/destinations?result=invalid');
 let result='error';
 try{
 await prepareDestinationImages();
 if(!(await destinationCatalogue()).some(d=>d.id===id))throw new Error('Unknown destination');
 if(action==='upload'){
 const file=form.get('image'),kind=form.get('kind'),credit=form.get('credit'),rights=form.get('rights');
 if(!(file instanceof File)||file.size<12||file.size>250000||!['image/jpeg','image/png','image/webp'].includes(file.type)||(kind!=='photograph'&&kind!=='illustration')||typeof credit!=='string'||!credit.trim()||credit.length>250||typeof rights!=='string'||!rights.trim()||rights.length>500)result='invalid';
 else{
 const bytes=Buffer.from(await file.arrayBuffer());
 const valid=file.type==='image/jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:file.type==='image/png'?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
 if(!valid)result='invalid';
 else{const data='data:'+file.type+';base64,'+bytes.toString('base64');const values=[data,kind,credit.trim(),rights.trim(),randomUUID()];
 const write=revision?await executePrivateSql("UPDATE destination_images SET image_data=?,kind=?,credit=?,rights=?,revision=?,status='pending',updated_at=CURRENT_TIMESTAMP WHERE destination_id=? AND revision=?",[...values,id,revision]):await executePrivateSql("INSERT INTO destination_images (image_data,kind,credit,rights,revision,destination_id,status) VALUES (?,?,?,?,?,?,'pending') ON CONFLICT(destination_id) DO NOTHING",[...values,id]);
 result=write.affected_row_count===1?'saved':'stale';}
 }
 }else if(action==='approve'||action==='withdraw'){
 if(form.get('confirm')!=='on')result='invalid';
 else{const write=await executePrivateSql("UPDATE destination_images SET status=?,revision=?,updated_at=CURRENT_TIMESTAMP WHERE destination_id=? AND revision=? AND status=?",[action==='approve'?'approved':'withdrawn',randomUUID(),id,revision,action==='approve'?'pending':'approved']);result=write.affected_row_count===1?'saved':'stale';}
 }else result='invalid';
 }catch{}
 revalidatePath('/pt/viagens');revalidatePath('/en/travelling');revalidatePath('/staff/review/destinations');
 redirect('/staff/review/destinations?result='+result);
}

export async function addDestination(form:FormData){
 if(!await staffAuthorized())redirect('/staff/review/login');
 const fields=['slug','pt','en','countryPt','countryEn'].map(k=>form.get(k));
 if(fields.some(v=>typeof v!=='string'||!v.trim()||v.length>100))redirect('/staff/review/destinations?result=invalid');
 const [slug,pt,en,countryPt,countryEn]=fields.map(v=>String(v).trim());
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||destinations.some(d=>d.slug===slug||d.id===slug))redirect('/staff/review/destinations?result=invalid');
 let result='error';
 try{await destinationCatalogue();const write=await executePrivateSql("INSERT INTO destination_catalogue (id,slug,pt,en,country_pt,country_en) VALUES (?,?,?,?,?,?) ON CONFLICT(slug) DO NOTHING",[randomUUID(),slug,pt,en,countryPt,countryEn]);result=write.affected_row_count===1?'saved':'stale';}catch{}
 revalidatePath('/pt/viagens');revalidatePath('/en/travelling');revalidatePath('/staff/review/destinations');redirect('/staff/review/destinations?result='+result);
}
