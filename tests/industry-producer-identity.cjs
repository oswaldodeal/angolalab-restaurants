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
 const pt=render({});assert.match(pt,/href="\/pt\/industria\/agricultura\//);assert.ok(pt.includes(id));assert.ok(pt.includes('Fazenda Pedra Dura'));assert.doesNotMatch(pt,/absolute|top-2|right-2/);
 const en=render({language:'en'});assert.match(en,/href="\/en\/industry-connection\/agriculture\//);assert.ok(en.includes('View producer profile: Fazenda Pedra Dura'));
 assert.doesNotMatch(render({producerId:'private-user-id'}),/<a /);assert.doesNotMatch(render({sector:'invalid'}),/<a /);assert.equal(render({name:null}),'');
});
test('product feed places the correct producer name below the product image, independent of the product link',()=>{
 const src=fs.readFileSync(require('node:path').resolve(__dirname,'../app/findme/page.tsx'),'utf8');
 assert.match(src,/industryProducerName:item.producer_name,industrySector:sector.id/);
 assert.doesNotMatch(src,/IndustryPublisherIdentity|industryPublisherName|industryPublisherProfileId|industryPublisherHasPhoto/);
 assert.match(src,/<IndustryProducerIdentity name=\{c.industryProducerName\} producerId=\{c.industryProducerId\} sector=\{c.industrySector\} language=\{language\}\/>/);
 assert.match(src,/const details=.*IndustryProducerIdentity/);
 assert.match(src,/c.industryProducerId\?<><Link href=\{c.href\} className="block">\{media\}<\/Link>\{details\}<\/>/);
 assert.doesNotMatch(src,/IndustryProducerIdentity[^\n]*?language=\{language\} overlay/);
 const regional=fs.readFileSync(require('node:path').resolve(__dirname,'../components/IndustryPublicProductCard.tsx'),'utf8');
 assert.match(regional,/row.photo_id&&<IndustryProductImage/);assert.doesNotMatch(regional,/IndustryPublisherIdentity|publisher_has_photo|publisher_name/);assert.doesNotMatch(regional,/IndustryProducerIdentity[^\n]*?overlay/);assert.match(regional,/name=\{row.producer_name\} producerId=\{row.producer_id\}/);
});
