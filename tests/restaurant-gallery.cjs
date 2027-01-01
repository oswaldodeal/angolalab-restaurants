const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const {DatabaseSync}=require('node:sqlite');
function load(file,mocks={}){
 const m={exports:{}};
 const js=ts.transpileModule(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 new Function('module','exports','require',js)(m,m.exports,n=>Object.hasOwn(mocks,n)?mocks[n]:require(n));return m.exports;
}
const gallery=load('lib/restaurant-illustrations.ts');
test('ten unique bilingual JPEG menu illustrations are category restricted and under 250 KB',()=>{
 assert.equal(gallery.restaurantIllustrations.length,10);
 assert.equal(new Set(gallery.restaurantIllustrations.map(i=>i.id)).size,10);
 for(const item of gallery.restaurantIllustrations){
  assert.ok(item.pt&&item.en);
  const src=gallery.restaurantIllustrationPath(item.id,item.category);
  const bytes=fs.readFileSync(path.join(__dirname,'..','public',src));
  assert.ok(bytes.length<250*1024&&bytes[0]===255&&bytes[1]===216);
  assert.equal(gallery.restaurantIllustrationPath(item.id,item.category==='mains'?'drinks':'mains'),null);
 }
 assert.equal(gallery.restaurantIllustrationPath('../private'),null);
});
test('menu gallery selection validates category, preserves confirmation and permits removing illustration',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec("CREATE TABLE restaurant_listings(id TEXT); CREATE TABLE restaurant_owners(restaurant_id TEXT,clerk_user_id TEXT); CREATE TABLE restaurant_verified_contacts(id TEXT,is_active INTEGER,verified_at TEXT); CREATE TABLE restaurant_profile_media(id TEXT,menu_photo_url TEXT,cover_photo_url TEXT); CREATE TABLE restaurant_menu_items(id TEXT,restaurant_id TEXT,name TEXT,name_en TEXT,category TEXT,price TEXT,offer_price TEXT,photo TEXT,illustration_id TEXT,availability TEXT,updated_at TEXT,confirmed_at TEXT); INSERT INTO restaurant_listings VALUES('r1'); INSERT INTO restaurant_owners VALUES('r1','owner'); INSERT INTO restaurant_verified_contacts VALUES('r1',1,'yes');");
 const mutation=load('lib/menu-mutations.ts',{'server-only':{},'@/lib/restaurant-illustrations':gallery,'@/lib/restaurant-data':{prepareRestaurantDatabase:async()=>{}},'@/lib/turso':{executePrivateSql:async(sql,args)=>/^SELECT/.test(sql)?db.prepare(sql).all(...args):{affected_row_count:db.prepare(sql).run(...args).changes},sqlRows:r=>r},'@/lib/store':{readMenuPhotos:()=>[]}});
 const f=new FormData();for(const [k,v] of Object.entries({restaurantId:'r1',name:'Sumo de múcua',category:'drinks',price:'200',availability:'available',photo:'gallery:mucua-juice'}))f.set(k,v);
 assert.equal(await mutation.mutateMenuItem(f,'imposter'),'stale');
 f.set('photo','gallery:mango-icecream');assert.equal(await mutation.mutateMenuItem(f,'owner'),'invalid-item');
 f.set('photo','gallery:mucua-juice');assert.equal(await mutation.mutateMenuItem(f,'owner'),'item-saved');
 let row=db.prepare('SELECT * FROM restaurant_menu_items').get();assert.equal(row.illustration_id,'mucua-juice');assert.equal(row.photo,null);assert.equal(row.confirmed_at,null);
 db.exec("UPDATE restaurant_menu_items SET confirmed_at='confirmed'");
 f.set('itemId',row.id);f.set('version',row.updated_at);f.set('photo','');
 assert.equal(await mutation.mutateMenuItem(f,'owner'),'item-saved');
 row=db.prepare('SELECT * FROM restaurant_menu_items').get();assert.equal(row.illustration_id,null);assert.equal(row.confirmed_at,'confirmed');
});

test('MeAcha fills photo-less menu cards with the matching bilingual illustration only',()=>{
 const cover='/restaurant.jpg';
 for(const ill of gallery.restaurantIllustrations){
  for(const title of [ill.pt,ill.en,ill.pt.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ /g,'-')]){
   const item={name:title,category:ill.category,photo:null};
   assert.deepEqual(gallery.menuDiscoveryImage(item,cover),{image:gallery.restaurantIllustrationPath(ill.id),restaurantImage:false,menuIllustration:true});
   assert.equal(item.photo,null,'No menu mutation');
  }
 }
 assert.deepEqual(gallery.menuDiscoveryImage({name:'Gelado de múcua',category:'desserts',photo:'/owner.jpg'},cover),{image:'/owner.jpg',restaurantImage:false,menuIllustration:false});
 assert.deepEqual(gallery.menuDiscoveryImage({name:'Gelado de múcua',category:'desserts',photo:'/gallery/restaurant/mango-icecream.jpg',illustrationId:'mango-icecream'},cover),{image:'/gallery/restaurant/mango-icecream.jpg',restaurantImage:false,menuIllustration:true});
});

test('MeAcha never substitutes an unrelated dish, conflicting translation, or wrong category',()=>{
 for(const item of [
  {name:'Gelado de chocolate',category:'desserts'},
  {name:'Gelado de múcua e manga',category:'desserts'},
  {name:'Gelado de múcua',nameEn:'Mango ice cream',category:'desserts'},
  {name:'Gelado de múcua',category:'drinks'},
  {name:'Cocktail de tamarindo',category:'drinks'},
 ]){
  assert.deepEqual(gallery.menuDiscoveryImage(item,'/restaurant.jpg'),{image:'/restaurant.jpg',restaurantImage:true,menuIllustration:false});
  assert.deepEqual(gallery.menuDiscoveryImage(item),{image:null,restaurantImage:false,menuIllustration:false});
 }
});

test('fish discovery requires a species-specific dish name and refuses unspecified, mixed or conflicting fish',()=>{
 const cover='/restaurant.jpg';
 const unknown=[
  {name:'Peixe grelhado com salada',nameEn:'Grilled fish with salad',category:'mains'},
  {name:'Peixe do dia grelhado',category:'mains'},
  {name:'Grilled sardines with salad',category:'mains'},
  {name:'Carapau ou garoupa grelhada com salada',category:'mains'},
  {name:'Tilápia grelhada com salada',nameEn:'Grilled salmon with salad',category:'mains'},
  {name:'Grilled grouper with salad',category:'drinks'},
  {name:'Grilled salmon with potatoes',category:'mains'},
 ];
 for(const item of unknown)assert.deepEqual(gallery.menuDiscoveryImage(item,cover),{image:cover,restaurantImage:true,menuIllustration:false});
 assert.deepEqual(gallery.menuDiscoveryImage({name:'Carapau grelhado com salada',category:'mains',photo:'/fish-original.jpg'},cover),{image:'/fish-original.jpg',restaurantImage:false,menuIllustration:false});
});
