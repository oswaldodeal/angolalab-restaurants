const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const ts=require('typescript');
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
function load(file,mocks={}){
 const code=ts.transpileModule(fs.readFileSync(require('node:path').resolve(__dirname,'..',file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
 const m={exports:{}};new Function('module','exports','require',code)(m,m.exports,name=>Object.hasOwn(mocks,name)?mocks[name]:require(name));return m.exports;
}
const sectors=load('lib/industry-sectors.ts');
const Identity=load('components/IndustryProducerIdentity.tsx',{'next/link':({children,...props})=>React.createElement('a',props,children),'@/lib/industry-sectors':sectors}).default;
const id='a1234567-1234-1234-1234-123456789abc';
const render=(props)=>renderToStaticMarkup(React.createElement(Identity,{name:'Fazenda Pedra Dura',producerId:id,sector:'agriculture',language:'pt',...props}));
test('public producer name appears in a small independent link to the correct bilingual producer profile',()=>{
 const pt=render({overlay:true});assert.match(pt,/href="\/pt\/industria\/agricultura\//);assert.ok(pt.includes(id));assert.ok(pt.includes('Fazenda Pedra Dura'));assert.match(pt,/right-2 top-2/);
 const en=render({language:'en',overlay:true});assert.match(en,/href="\/en\/industry-connection\/agriculture\//);assert.ok(en.includes('View producer profile: Fazenda Pedra Dura'));
 assert.doesNotMatch(render({producerId:'private-user-id'}),/<a /);assert.doesNotMatch(render({sector:'invalid'}),/<a /);assert.equal(render({name:null}),'');
});
test('product feed overlays use public names from the correct producer, independent of the product link',()=>{
 const src=fs.readFileSync(require('node:path').resolve(__dirname,'../app/findme/page.tsx'),'utf8');
 assert.match(src,/industryProducerName:item.producer_name,industrySector:sector.id/);
 assert.match(src,/<IndustryProducerIdentity name=\{c.industryProducerName\} producerId=\{c.industryProducerId\} sector=\{c.industrySector\} language=\{language\} overlay\/>\}<Link href=\{c.href\}/);
 const regional=fs.readFileSync(require('node:path').resolve(__dirname,'../components/IndustryPublicProductCard.tsx'),'utf8');
 assert.match(regional,/row.photo_id&&<><IndustryProducerIdentity/);assert.match(regional,/name=\{row.producer_name\} producerId=\{row.producer_id\}/);
});
