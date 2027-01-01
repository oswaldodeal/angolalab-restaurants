const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
const cache=new Map();
function load(name){
 if(cache.has(name))return cache.get(name);
 const code=ts.transpileModule(fs.readFileSync(path.join(__dirname,'..',name+'.tsx'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
 const m={exports:{}};
 new Function('module','exports','require',code)(m,m.exports,id=>id==='@/components/RestaurantBasket'?{useRestaurantBasket:()=>null}:id.startsWith('@/')?load(id.slice(2)):require(id));
 cache.set(name,m.exports);return m.exports;
}
const Text=load('components/MenuCategoryProvider').TextRestaurantMenu;
const Photo=load('components/SavedRestaurantMenu').default;
const Mark=load('components/MenuConfirmationMark').default;
const confirmedAt='2026-12-30T12:00:00.000Z';
const row={id:'dish',name:'Moamba',nameEn:'Chicken moamba',category:'mains',price:'2700',referenceCode:'AL-000002',availability:'available',confirmedAt};
test('confirmed photo and text menus render the identical owner-confirmation label in both languages',()=>{
 for(const language of ['pt','en'])for(const availability of ['available','unavailable']){
  const label=language==='pt'?'Preço e disponibilidade confirmados pelo restaurante em':'Price and availability confirmed by the restaurant on';
  for(const [Component,photo] of [[Text,null],[Photo,'/image.webp']]){
   const html=renderToStaticMarkup(React.createElement(Component,{items:[{...row,photo,availability}],country:'AO',language}));
   assert.ok(html.includes(label));assert.ok(html.includes('🧑‍🍳'));assert.ok(html.includes(confirmedAt));assert.ok(html.includes('AL-000002'));
   if(availability==='unavailable')assert.ok(html.includes(language==='pt'?'Indisponível':'Unavailable'));
   if(!photo)assert.ok(!html.includes('<img'));
   const stale=renderToStaticMarkup(React.createElement(Component,{items:[{...row,photo,availability,confirmedAt:null}],country:'AO',language}));
   assert.ok(!stale.includes(label));assert.ok(!stale.includes('🧑‍🍳'));
  }
 }
});
test('discovery badge has its accessible date only when confirmed, both image and no-image branches use it',()=>{
 for(const language of ['pt','en']){
  const html=renderToStaticMarkup(React.createElement(Mark,{confirmedAt,language,variant:'badge'}));
  assert.ok(html.includes('sr-only'));assert.ok(html.includes('title='));assert.ok(html.includes('🧑‍🍳'));
  for(const invalid of [null,undefined,'bad-date'])assert.equal(renderToStaticMarkup(React.createElement(Mark,{confirmedAt:invalid,language,variant:'badge'})),'');
 }
 const src=fs.readFileSync(path.join(__dirname,'../app/findme/page.tsx'),'utf8');
 assert.equal((src.match(/<MenuConfirmationMark confirmedAt=\{c.menuConfirmedAt\} language=\{language\} variant="badge"\/>/g)||[]).length,2);
 assert.match(src,/relative flex aspect-video[^>]+>\{c.label\}<MenuConfirmationMark/);
});

test('AI menu illustration is labelled separately from confirmed price and availability',()=>{
 const html=renderToStaticMarkup(React.createElement(Photo,{items:[{...row,photo:'/gallery/restaurant/mucua-juice.jpg',illustrationId:'mucua-juice'}],country:'AO',language:'pt'}));
 assert.ok(html.includes('Imagem ilustrativa gerada por IA'));assert.ok(html.includes('Preço e disponibilidade confirmados'));
});
