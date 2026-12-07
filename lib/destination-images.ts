import 'server-only';
import { destinations, type Destination } from '@/lib/destinations';
import { executePrivateSql, sqlRows } from '@/lib/turso';
export async function prepareDestinationImages(){
 await executePrivateSql("CREATE TABLE IF NOT EXISTS destination_images (destination_id TEXT PRIMARY KEY, image_data TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('photograph','illustration')), credit TEXT NOT NULL, rights TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('pending','approved','withdrawn')), revision TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
}
export async function destinationCatalogue():Promise<Destination[]>{
 await executePrivateSql("CREATE TABLE IF NOT EXISTS destination_catalogue (id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, pt TEXT NOT NULL, en TEXT NOT NULL, country_pt TEXT NOT NULL, country_en TEXT NOT NULL)");
 const rows=sqlRows(await executePrivateSql("SELECT * FROM destination_catalogue ORDER BY en"));
 return [...destinations,...rows.filter(r=>!destinations.some(d=>d.id===r.id||d.slug===r.slug)).map(r=>({id:r.id!,slug:r.slug!,pt:r.pt!,en:r.en!,countryPt:r.country_pt!,countryEn:r.country_en!,image:null}))];
}
export async function destinationImageRows(){await prepareDestinationImages();return sqlRows(await executePrivateSql("SELECT * FROM destination_images"));}
export async function publicDestinations():Promise<Destination[]>{
 try{await prepareDestinationImages();const rows=sqlRows(await executePrivateSql("SELECT destination_id,image_data,kind,credit,rights FROM destination_images WHERE status='approved'"));
 return (await destinationCatalogue()).map(d=>{const row=rows.find(r=>r.destination_id===d.id);return {...d,image:row?.image_data&&row.credit&&row.rights&&(row.kind==='photograph'||row.kind==='illustration')?{src:row.image_data,kind:row.kind,credit:row.credit,rights:row.rights}:null};});
 }catch{return destinations.map(d=>({...d,image:null}));}
}
