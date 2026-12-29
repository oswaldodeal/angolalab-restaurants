const assert=require('node:assert/strict');
const {test}=require('node:test');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const sharp=require('sharp');
const cache=new Map();
function load(name){
 if(name==='server-only')return {};
 const filename=path.resolve(__dirname,'../lib',name+'.ts');
 if(cache.has(filename))return cache.get(filename);
 const m={exports:{}};
 const code=ts.transpileModule(readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 new Function('module','exports','require',code)(m,m.exports,load);
 cache.set(filename,m.exports);return m.exports;
}
const {talentIllustrations,illustrationId,illustrationImagePath}=load('talent-illustrations');
const {catalogueImage}=load('talent-illustration-images');
test('all gallery choices resolve to catalogue images without duplicate IDs',()=>{
 assert.equal(new Set(talentIllustrations.map(x=>x.id)).size,talentIllustrations.length);
 for(const item of talentIllustrations)assert.ok(catalogueImage(item.id),item.id);
 assert.equal(catalogueImage('not-a-gallery-image'),null);
});
test('drone illustration is bilingual, selectable, and a compressed valid 16:9 JPEG',async()=>{
 const id='drones-technology',item=talentIllustrations.find(item=>item.id===id);
 assert.ok(illustrationId(id));
 assert.deepEqual(item,{id,category:'technology',pt:'Drones e Tecnologia',en:'Drones and Technology'});
 const data=Buffer.from(catalogueImage(id),'base64');
 assert.ok(data.length<=250*1024);
 const info=await sharp(data).metadata();
 assert.equal(info.format,'jpeg');assert.equal(info.width,800);assert.equal(info.height,450);
});

test('Angolan irrigation illustration is bilingual and eligible for gallery use',async()=>{
 const id='agricultural-irrigation',item=talentIllustrations.find(item=>item.id===id);
 assert.ok(illustrationId(id));
 assert.deepEqual(item,{id,category:'agriculture',pt:'Irrigação Agrícola em Angola',en:'Agricultural Irrigation in Angola'});
 const data=Buffer.from(catalogueImage(id),'base64');
 assert.ok(data.length<=250*1024);
 const info=await sharp(data).metadata();
 assert.equal(info.format,'jpeg');assert.equal(info.width,800);assert.equal(info.height,450);
});

test('revised irrigation image has a fresh cache URL, other gallery URLs stay stable',()=>{
 assert.equal(illustrationImagePath('agricultural-irrigation'),'/api/talent/illustrations/agricultural-irrigation?v=5');
 assert.equal(illustrationImagePath('drones-technology'),'/api/talent/illustrations/drones-technology?v=2');
});

test('smart agriculture illustration is bilingual, selectable, and mobile-sized',async()=>{
 const id='smart-agriculture',item=talentIllustrations.find(item=>item.id===id);
 assert.ok(illustrationId(id));
 assert.deepEqual(item,{id,category:'agriculture',pt:'Agricultura Inteligente em Angola',en:'Smart Agriculture in Angola'});
 const data=Buffer.from(catalogueImage(id),'base64');
 assert.ok(data.length<=250*1024);
 const info=await sharp(data).metadata();
 assert.equal(info.format,'jpeg');assert.equal(info.width,800);assert.equal(info.height,450);
});
