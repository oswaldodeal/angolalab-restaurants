import 'server-only';
import {executePrivateSql,sqlRows} from '@/lib/turso';
import {prepareDirectoryLinks,prepareFppCommunity,getFppVisitorProfile} from '@/lib/fpp-community';
import {prepareVisitorSettings} from '@/lib/fpp-visitor-storage';
import {getPublishedRestaurant} from '@/lib/restaurant-data';
import {publicTravelAgency} from '@/lib/travel-agencies';
import {publicAccommodation} from '@/lib/accommodations';
import {publishedBank} from '@/lib/bank-institutions-v1';
import {publicProducer} from '@/lib/industry-producers';
import {industrySectors,industryPath} from '@/lib/industry-sectors';
import type {MeAchaBusinessChoice} from '@/lib/meacha-identity-policy';

export async function activePublicProfilePath(userId:string,activeKey:string,businesses:MeAchaBusinessChoice[]|null,language:'pt'|'en'):Promise<string|null>{
 const pt=language==='pt';
 try{
  if(activeKey==='personal'){
   await Promise.all([prepareFppCommunity(),prepareVisitorSettings(),prepareDirectoryLinks()]);
   const post=sqlRows(await executePrivateSql("SELECT p.id FROM fpp_posts p JOIN professional_profiles a ON a.user_id=p.user_id WHERE p.user_id=? AND p.status='published' AND COALESCE(p.restaurant_id,'')='' ORDER BY p.published_at DESC,p.id DESC LIMIT 1",[userId]))[0];
   const directory=post?null:sqlRows(await executePrivateSql("SELECT d.id FROM fpp_directory_links d JOIN fpp_visitor_settings s ON s.user_id=d.user_id WHERE d.user_id=? AND json_extract(s.preferences,'$.directoryDetails')=1",[userId]))[0];
   const id=post?.id??directory?.id;
   if(!id||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id))return null;
   const profile=await getFppVisitorProfile(id,language);
   return profile&&!profile.businessId?(pt?'/pt/profissionais/perfil/':'/en/professionals/profile/')+id:null;
  }
  const business=businesses?.find(b=>b.key===activeKey);
  if(!business||!/^[a-zA-Z0-9-]{1,100}$/.test(business.id))return null;
  const id=business.id;
  switch(business.kind){
   case 'restaurant':return await getPublishedRestaurant(id,language)?(pt?'/pt/restaurantes/':'/en/restaurants/')+id:null;
   case 'travel':return await publicTravelAgency(id)?(pt?'/pt/viagens/':'/en/travelling/')+id:null;
   case 'accommodation':return await publicAccommodation(id)?(pt?'/pt/alojamentos/':'/en/accommodation/')+id:null;
   case 'bank':return await publishedBank(id)?(pt?'/pt/bancos/':'/en/banks/')+id:null;
   case 'industry':{
    const row=sqlRows(await executePrivateSql("SELECT sector FROM industry_producers WHERE id=? AND owner_id=?",[id,userId]))[0];
    const sector=industrySectors.find(s=>s.id===row?.sector);
    return sector&&await publicProducer(sector.id,id)?industryPath(language,sector)+'/'+id:null;
   }
  }
 }catch{return null;}
}
