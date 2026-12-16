'use server';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { accountsConfigured } from '@/lib/account-auth';
import { prepareAccommodations } from '@/lib/accommodations';
import { executePrivateSql } from '@/lib/turso';
import { verifiedContactKeys, pilotContactBlocked } from '@/lib/pilot-access-blocks';

export async function saveAccommodationProfile(_previous:string|null,form:FormData):Promise<string> {
  if(!accountsConfigured())return 'unavailable';
  const id=String(form.get('id')??'');
  if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id))return 'invalid';
  const description=form.get('description'),rooms=form.get('rooms_services'),hours=form.get('check_in_out');
  if(typeof description!=='string'||description.length>1200||typeof rooms!=='string'||rooms.length>2000||typeof hours!=='string'||hours.length>250||form.get('consent')!=='on')return 'invalid';
  try {
    const {userId}=await auth();if(!userId)return 'sign-in';
    const keys=await verifiedContactKeys(userId);if(!JSON.parse(keys).length)return 'sign-in';
    const updates=['description=?','rooms_services=?','check_in_out=?','profile_updated_at=?'];
    const values:Array<string|null>=[description.trim(),rooms.trim(),hours.trim(),new Date().toISOString()];
    for(const [field,column] of [['logo','logo_image'],['cover','cover_image']]){
      const file=form.get(field),remove=form.get('remove_'+field)==='on';
      if(file instanceof File&&file.size>0){
        if(remove||file.size>250000||!['image/jpeg','image/png','image/webp'].includes(file.type))return 'invalid-image';
        const bytes=Buffer.from(await file.arrayBuffer());
        const valid=file.type==='image/jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:file.type==='image/png'?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
        if(!valid)return 'invalid-image';
        updates.push(column+'=?');values.push('data:'+file.type+';base64,'+bytes.toString('base64'));
      }else if(remove){updates.push(column+'=?');values.push(null);}
    }
    await prepareAccommodations();
    const result=await executePrivateSql(`UPDATE accommodation_submissions SET ${updates.join(', ')} WHERE id=? AND owner_id=? AND status='basic' AND NOT (${pilotContactBlocked})`,[...values,id,userId,keys]);
    if(result.affected_row_count!==1)return 'not-eligible';
    for(const path of ['/pt/alojamentos','/en/accommodation','/pt/alojamentos/'+id,'/en/accommodation/'+id,'/pt/alojamentos/'+id+'/gerir','/en/accommodation/'+id+'/manage'])revalidatePath(path);
    return 'saved';
  }catch{return 'unavailable';}
}
