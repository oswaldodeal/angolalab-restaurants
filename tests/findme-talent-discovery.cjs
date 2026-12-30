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
const fields=load('lib/talent-project-fields.ts');
const Link=({children,...props})=>React.createElement('a',props,children);
const Card=load('components/TalentProjectCard.tsx',{'next/link':Link,'./AngolaLabIllustrationMark':()=>React.createElement('span',null,'AngolaLab IA'),'@/lib/talent-project-fields':fields}).default;
const Discovery=load('components/FindMeTalentDiscovery.tsx',{'next/link':Link,'./TalentProjectCard':Card,'@/lib/talent-project-fields':fields}).default;
const id=n=>'00000000-0000-0000-0000-'+String(n).padStart(12,'0');
const row=(n,overrides={})=>({id:id(n),title:'Projecto '+n,description:'Descrição',author_name:'Autor '+n,source_language:'pt',kind:'project',stage:'ongoing',collaboration:'general',status:'published',image_source:'angolalab-ai',...overrides});
const render=(props)=>renderToStaticMarkup(React.createElement(Discovery,{language:'pt',page:1,rows:[],...props}));
test('published projects show existing authors, images and contact link; private or invalid rows never render',()=>{
 const html=render({rows:[row(1,{title:'Redes de Computadores'}),row(2,{status:'pending',title:'PRIVATE_PENDING'}),row(3,{status:'draft',title:'PRIVATE_DRAFT'}),row(4,{status:'withdrawn',title:'PRIVATE_WITHDRAWN'}),row(5,{id:'bad',title:'INVALID_ID'}),row(6,{collaboration:'none'})]});
 assert.ok(html.includes('Redes de Computadores'));assert.ok(html.includes('Autor:'));assert.ok(html.includes('/api/talent/image/'+id(1)));assert.ok(html.includes('AngolaLab IA'));assert.ok(html.includes('/pt/profissionais/projectos?project='+id(1)+'#contact'));assert.ok(!html.includes(id(6)+'#contact'));assert.ok(!/PRIVATE_|INVALID_ID|Pro Verificado/.test(html));
});
test('EN uses reviewed translations and public project routes',()=>{
 const html=render({language:'en',rows:[row(1,{translated_title:'Computer networks',translated_description:'Reviewed description'})]});
 assert.ok(html.includes('Computer networks'));assert.ok(html.includes('Author:'));assert.ok(html.includes('Translation reviewed by AngolaLab'));assert.ok(html.includes('/en/professionals/projects?project='+id(1)));assert.ok(html.includes('Contact author'));
});
test('dedicated talent page paginates 24 and retains collaboration and owner entry points',()=>{
 const rows=Array.from({length:25},(_,i)=>row(i+1));
 const full=render({rows,page:2,city:'luanda'});assert.equal((full.match(/>Ver projecto</g)||[]).length,24);assert.ok(full.includes('talentPage=3'));assert.ok(full.includes('city=luanda'));assert.ok(full.includes('não são filtrados por cidade'));assert.ok(full.includes('Anterior'));assert.ok(full.includes('collaboration=open'));assert.ok(full.includes('view=mine'));
});
test('empty and unavailable states are distinct',()=>{
 assert.ok(render({rows:[]}).includes('Ainda não existem projectos publicados'));
 assert.ok(render({rows:null}).includes('Projectos temporariamente indisponíveis'));
});
test('FindMe separates Talent and Industry from general discovery and preserves dedicated feeds',()=>{
 const src=fs.readFileSync(require('node:path').resolve(__dirname,'../app/findme/page.tsx'),'utf8');
 assert.match(src,/{ id: 'talent', en: 'Talent & Projects', pt: 'Talentos e Projectos' }/);
 assert.match(src,/if\(params.category==='talent'\)\{[\s\S]*?publicTalentProjects\(undefined,page\)[\s\S]*?return <main/);
 assert.equal((src.match(/<FindMeTalentDiscovery/g)||[]).length,1);
 assert.match(src,/const industryProducts=industrySelected&&!postId/);
 assert.match(src,/categories.filter\(category=>category.id!=='talent'&&category.id!=='industry'\)/);
 assert.match(src,/if\(producerFollowingOnly&&currentUserId\)return await publicFollowedIndustryProducts/);
 assert.match(src,/category:'talent'/);assert.match(src,/category:'industry'/);
 assert.match(src,/industryPath\(language\)/);assert.ok(!src.includes('showTalent'));
 const query=fs.readFileSync(require('node:path').resolve(__dirname,'../lib/talent-projects.ts'),'utf8');
 assert.match(query,/publicTalentProjects[\s\S]*?WHERE status='published'/);
});

test('compact discovery cards match menu grid, 16:9 media and 160px body, with no long project description',()=>{
 const description='Long project description '+('more details '.repeat(100));
 const html=render({rows:[row(1,{description,title:'A very long project title '.repeat(20),folder_active:'1'}),row(2,{image_source:'none',collaboration:'none'})]});
 assert.ok(html.includes('grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3'));
 assert.equal((html.match(/h-40 min-w-0 flex-col p-4/g)||[]).length,2);
 assert.equal((html.match(/aspect-video/g)||[]).length,2);
 assert.ok(html.includes('line-clamp-2 min-h-12'));
 assert.ok(!html.includes('Long project description'));assert.ok(!html.includes('Ficheiros do projecto'));
 assert.ok(html.includes('Contactar autor'));assert.ok(html.includes('Ver projecto'));
 const detail=renderToStaticMarkup(React.createElement(Card,{language:'pt',row:row(1,{description,folder_active:'1'}),share:true}));
 assert.ok(detail.includes(description));assert.ok(detail.includes('Ficheiros do projecto'));assert.ok(detail.includes('Ver e partilhar projecto'));assert.ok(!detail.includes('h-40 min-w-0'));
});

test('both homepages link to the unrestricted public Talent & Projects catalogue before Industry Connection',()=>{
 for(const [lang,project,industry,title] of [['pt','/pt/profissionais/projectos','/pt/industria','Talentos e Projectos'],['en','/en/professionals/projects','/en/industry-connection','Talent &amp; Projects']]){
  const src=fs.readFileSync(require('node:path').resolve(__dirname,'../app',lang,'page.tsx'),'utf8');
  const start=src.indexOf('href="'+project+'"');
  assert.ok(start>=0);assert.ok(start<src.indexOf('href="'+industry+'"'));
  const card=src.slice(start,src.indexOf('</Link>',start));
  assert.ok(card.includes(title));assert.ok(!card.includes('category=talent'));assert.ok(!card.includes('?collaboration=open'));
 }
});
