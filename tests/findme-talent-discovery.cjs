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

test('compact discovery cards retain menu grid, 16:9 media and flexible 160px minimum body',()=>{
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

test('consented author photo replaces author prefix below the image on compact and full cards',()=>{
 for(const language of ['pt','en'])for(const compact of [true,false]){
  const html=renderToStaticMarkup(React.createElement(Card,{language,compact,row:row(1,{author_has_photo:'1'})}));
  assert.ok(html.includes('/api/talent/author-photo/'+id(1)));
  assert.ok(html.includes('/api/talent/image/'+id(1)));
  assert.match(html,/h-7 w-7 shrink-0 rounded-full/);
  assert.ok(!html.includes('absolute left-2 top-2'));
  assert.ok(html.indexOf('AngolaLab IA')<html.indexOf('/api/talent/author-photo/'+id(1)));
  assert.ok(!html.includes('>Autor:')&&!html.includes('>Author:'));
  assert.ok(html.includes('AngolaLab IA'));
  assert.ok(html.includes(language==='pt'?'Fotografia de perfil de Autor 1':'Profile photo of Autor 1'));
 }
 for(const overrides of [{author_has_photo:'0'},{author_has_photo:null},{author_has_photo:'1',status:'draft'}]){
  assert.ok(!renderToStaticMarkup(React.createElement(Card,{language:'pt',row:row(1,overrides)})).includes('/api/talent/author-photo/'));
 }
 assert.ok(renderToStaticMarkup(React.createElement(Card,{language:'pt',row:row(1,{image_source:'none',author_has_photo:'1'})})).includes('/api/talent/author-photo/'));
 assert.ok(!renderToStaticMarkup(React.createElement(Card,{language:'pt',staffPreview:true,row:row(1,{author_has_photo:'1'})})).includes('/api/talent/author-photo/'));
});

test('published project avatar SQL uses current opt-in, never lists photo bytes or account identifiers, and revocation works',async()=>{
 const {DatabaseSync}=require('node:sqlite');
 const db=new DatabaseSync(':memory:');
 db.exec('CREATE TABLE professional_profiles(user_id TEXT PRIMARY KEY); CREATE TABLE fpp_visitor_settings(user_id TEXT PRIMARY KEY, preferences TEXT); CREATE TABLE fpp_posts(id TEXT PRIMARY KEY,user_id TEXT,status TEXT,restaurant_id TEXT,published_at TEXT); CREATE TABLE fpp_directory_links(user_id TEXT PRIMARY KEY,id TEXT)');
 let failPhotoLookup=false;
 const turso={
  executePrivateSql:async(sql,params=[])=>{
   if(failPhotoLookup&&sql.includes('JOIN fpp_visitor_settings'))throw Error('Photo settings unavailable');
   const stmt=db.prepare(sql);
   if(/^\s*(SELECT|PRAGMA)/i.test(sql))return stmt.all(...params);
   return stmt.run(...params);
  },
  sqlRows:rs=>rs
 };
 const storage=load('lib/fpp-visitor-storage.ts',{'server-only':{},'@/lib/pilot-access-blocks':{},'@/lib/professional-profile':{},'@/lib/turso':turso,'@/lib/fpp-visitor-settings':{}});
 const talent=load('lib/talent-projects.ts',{'server-only':{},'@/lib/turso':turso,'@/lib/professional-profile':{prepareProfessionalProfiles:async()=>{}},'@/lib/talent-project-fields':fields,'@/lib/fpp-visitor-storage':{...storage,prepareVisitorSettings:async()=>{}},'@/lib/fpp-community':{prepareFppCommunity:async()=>{},prepareDirectoryLinks:async()=>{}},'@/lib/collaboration-matching':{}});
 await talent.prepareTalentProjects();
 const photo='data:image/png;base64,aGVsbG8=';
 const insert=db.prepare("INSERT INTO talent_projects(id,owner_id,author_name,kind,stage,title,description,collaboration,image_source,status,created_at,updated_at,image_mime,image_data) VALUES(?,?,'Author','project','idea','Title','Description','general',?,?, 'now','now',?,?)");
 for(const [n,status,visible,source] of [[1,'published',['photo'],'own'],[2,'published',[],'own'],[3,'pending',['photo'],'own'],[4,'withdrawn',['photo'],'own'],[5,'published',['photo'],'none'],[6,'published',['photo'],'own']]){
  const owner='private-account-'+n;
  db.prepare('INSERT INTO professional_profiles VALUES (?)').run(owner);
  if(n!==6)db.prepare('INSERT INTO fpp_visitor_settings VALUES (?,?)').run(owner,JSON.stringify({visible,photo}));
  insert.run(id(n),owner,source,status,source==='none'?null:'image/png',source==='none'?null:'aGVsbG8=');
 }
 // The personal profile must belong to the project owner, rather than sharing a name.
 const post=db.prepare('INSERT INTO fpp_posts VALUES(?,?,?,?,?)');
 post.run(id(101),'private-account-1','published',null,'2026-01-01');
 post.run(id(102),'private-account-1','published',null,'2026-02-01');
 post.run(id(103),'private-account-1','published','restaurant','2026-03-01');
 post.run(id(104),'private-account-1','pending',null,'2026-04-01');
 post.run(id(105),'private-account-2','removed',null,'2026-04-01');
 post.run(id(106),'private-account-6','published','restaurant','2026-03-01');
 db.prepare('INSERT INTO fpp_directory_links VALUES (?,?)').run('private-account-2',id(202));
 db.prepare('INSERT INTO fpp_directory_links VALUES (?,?)').run('private-account-5',id(205));
 db.prepare('UPDATE fpp_visitor_settings SET preferences=? WHERE user_id=?').run(JSON.stringify({visible:[],photo,directoryDetails:true}),'private-account-2');
 const rows=await talent.publicTalentProjects();
 assert.equal(rows.find(x=>x.id===id(1)).author_profile_id,id(102));
 assert.equal(rows.find(x=>x.id===id(2)).author_profile_id,id(202));
 assert.equal(rows.find(x=>x.id===id(5)).author_profile_id,null);
 assert.equal(rows.find(x=>x.id===id(6)).author_profile_id,null);
 db.prepare('UPDATE fpp_visitor_settings SET preferences=? WHERE user_id=?').run(JSON.stringify({visible:[],directoryDetails:false}),'private-account-2');
 assert.equal((await talent.publicTalentProjects(id(2)))[0].author_profile_id,null);
 assert.equal(rows.find(x=>x.id===id(1)).author_has_photo,'1');
 assert.equal(rows.find(x=>x.id===id(2)).author_has_photo,'0');
 assert.equal(rows.find(x=>x.id===id(6)).author_has_photo,'0');
 assert.ok(rows.every(row=>row.available_for_work===0));
 db.prepare('UPDATE talent_projects SET available_for_work=1 WHERE id IN (?,?)').run(id(1),id(3));
 const available=await talent.publicTalentProjects(undefined,1,'available');
 assert.deepEqual(available.map(row=>row.id),[id(1)]);
 assert.ok(!JSON.stringify(rows).includes('private-account-'));
 assert.ok(!JSON.stringify(rows).includes(photo));
 assert.equal(await talent.getPublishedTalentAuthorPhoto(id(1)),photo);
 assert.equal(await talent.getPublishedTalentAuthorPhoto(id(5)),photo);
 assert.equal(rows.find(x=>x.id===id(5)).author_has_photo,'1');
 for(const n of [2,3,4,6,7])assert.equal(await talent.getPublishedTalentAuthorPhoto(id(n)),null);
 assert.equal(await talent.getPublishedTalentAuthorPhoto('invalid'),null);
 db.prepare('UPDATE fpp_visitor_settings SET preferences=? WHERE user_id=?').run(JSON.stringify({visible:[],photo}),'private-account-1');
 assert.equal(await talent.getPublishedTalentAuthorPhoto(id(1)),null);
 assert.equal((await talent.publicTalentProjects(id(1)))[0].author_has_photo,'0');
 failPhotoLookup=true;
 const safeRows=await talent.publicTalentProjects();
 assert.equal(safeRows.length,4);
 assert.ok(safeRows.every(row=>row.author_has_photo==='0'));
});

test('avatar endpoint sends only supported image data and is never cacheable',async()=>{
 let photo='data:image/png;base64,aGVsbG8=';
 const {GET}=load('app/api/talent/author-photo/[id]/route.ts',{'@/lib/account-auth':{accountsConfigured:()=>true},'@/lib/talent-project-fields':fields,'@/lib/talent-projects':{getPublishedTalentAuthorPhoto:async()=>photo}});
 const request=new Request('https://example.test');
 const get=(project=id(1))=>GET(request,{params:Promise.resolve({id:project})});
 let result=await get();
 assert.equal(result.status,200);assert.equal(result.headers.get('content-type'),'image/png');assert.equal(await result.text(),'hello');
 assert.match(result.headers.get('cache-control'),/no-store/);
 assert.equal(result.headers.get('x-content-type-options'),'nosniff');
 for(const invalid of [null,'data:image/svg+xml;base64,PHN2Zz4=','https://example.test/photo.png','data:image/png;base64,invalid!']){
  photo=invalid;result=await get();assert.equal(result.status,404);assert.match(result.headers.get('cache-control'),/no-store/);
 }
 assert.equal((await get('not-an-id')).status,404);
});


test('availability badge is opt-in, bilingual and separate from the author photo and AI watermark',()=>{
 for(const language of ['pt','en'])for(const compact of [true,false]){
  const label=language==='pt'?'Disponível para trabalho':'Available for work';
  const html=renderToStaticMarkup(React.createElement(Card,{language,compact,row:row(1,{available_for_work:'1',author_has_photo:'1',collaboration:'university'})}));
  assert.ok(html.includes(label));assert.ok(!html.includes('absolute right-2 top-2'));
  assert.ok(html.indexOf('AngolaLab IA')<html.indexOf(label));
  assert.ok(html.includes('/api/talent/author-photo/'));assert.ok(html.includes('AngolaLab IA'));
  for(const options of [{available_for_work:'0',collaboration:'employment'},{available_for_work:'1',status:'pending'}]){
   assert.ok(!renderToStaticMarkup(React.createElement(Card,{language,compact,row:row(1,options)})).includes(label));
  }
  assert.ok(renderToStaticMarkup(React.createElement(Card,{language,compact,row:row(1,{image_source:'none',available_for_work:'1'})})).includes(label));
 }
 assert.ok(render({rows:[row(1,{available_for_work:'1'})]}).includes('collaboration=available'));
});

test('availability action changes only owned published/draft projects, protects stale writes and preserves collaboration',async()=>{
 const {DatabaseSync}=require('node:sqlite');
 const db=new DatabaseSync(':memory:');
 db.exec("CREATE TABLE talent_projects(id TEXT PRIMARY KEY,owner_id TEXT,updated_at TEXT,status TEXT,consent_at TEXT,collaboration TEXT,available_for_work INTEGER)");
 const insert=db.prepare('INSERT INTO talent_projects VALUES(?,?,?,?,?,?,?)');
 insert.run(id(1),'owner','old','published','consent','university',0);
 insert.run(id(2),'other','old','published','consent','none',0);
 insert.run(id(3),'owner','old','pending','consent','none',0);
 insert.run(id(4),'owner','old','published','consent','none',0);
 let currentUser='owner';
 const action=load('app/talent/actions.ts',{'@clerk/nextjs/server':{auth:async()=>({userId:currentUser})},'next/cache':{revalidatePath:()=>{}},'next/navigation':{redirect:path=>{throw Error(path)}},'@/lib/account-auth':{accountsConfigured:()=>true},'@/lib/pilot-access-blocks':{verifiedContactKeys:async()=>'["verified"]',pilotContactBlocked:'(0 AND ? IS NULL)'},'@/lib/turso':{executePrivateSql:async(sql,args)=>({affected_row_count:db.prepare(sql).run(...args).changes})},'@/lib/talent-projects':{prepareTalentProjects:async()=>{}},'@/lib/talent-project-fields':fields,'@/lib/talent-illustration-images':{}});
 const old=process.env.STAFF_REVIEW_PASSWORD;
 process.env.STAFF_REVIEW_PASSWORD='test-password-only-12345';
 const update=async(n,decision,expected='old')=>{const f=new FormData();f.set('lang','pt');f.set('id',id(n));f.set('decision',decision);f.set('expected',expected);try{await action.changeTalentWorkAvailability(f)}catch(e){return e.message}};
 const get=n=>db.prepare('SELECT * FROM talent_projects WHERE id=?').get(id(n));
 try{
  assert.match(await update(1,'enable'),/work-enabled/);
  assert.equal(get(1).available_for_work,1);assert.equal(get(1).collaboration,'university');
  assert.match(await update(1,'disable'),/stale/);assert.equal(get(1).available_for_work,1);
  assert.match(await update(1,'disable',get(1).updated_at),/work-disabled/);assert.equal(get(1).collaboration,'university');
  assert.match(await update(2,'enable'),/not-eligible/);assert.equal(get(2).available_for_work,0);
  assert.match(await update(3,'enable'),/not-eligible/);assert.equal(get(3).available_for_work,0);
  assert.match(await update(4,'enable'),/work-enabled/);assert.equal(get(4).collaboration,'employment');
  assert.match(await update(4,'disable',get(4).updated_at),/work-disabled/);assert.equal(get(4).collaboration,'employment');
  currentUser=null;assert.match(await update(4,'enable',get(4).updated_at),/sign-in/);
 }finally{if(old===undefined)delete process.env.STAFF_REVIEW_PASSWORD;else process.env.STAFF_REVIEW_PASSWORD=old}
});


test('new project creation explicitly opts into availability without replacing collaboration interests',async()=>{
 const {DatabaseSync}=require('node:sqlite');
 const db=new DatabaseSync(':memory:');
 db.exec("CREATE TABLE professional_profiles(user_id TEXT PRIMARY KEY,display_name TEXT); INSERT INTO professional_profiles VALUES('owner','Author'); CREATE TABLE talent_projects(id TEXT PRIMARY KEY,owner_id TEXT,author_name TEXT,kind TEXT,stage TEXT,title TEXT,description TEXT,collaboration TEXT,image_source TEXT,image_mime TEXT,image_data TEXT,status TEXT,created_at TEXT,updated_at TEXT,consent_at TEXT,source_language TEXT,available_for_work INTEGER NOT NULL DEFAULT 0)");
 const action=load('app/talent/actions.ts',{'@clerk/nextjs/server':{auth:async()=>({userId:'owner'})},'next/cache':{revalidatePath:()=>{}},'next/navigation':{redirect:()=>{}},'@/lib/account-auth':{accountsConfigured:()=>true},'@/lib/pilot-access-blocks':{verifiedContactKeys:async()=>'["verified"]',pilotContactBlocked:'(0 AND ? IS NULL)'},'@/lib/turso':{executePrivateSql:async(sql,args)=>({affected_row_count:db.prepare(sql).run(...args).changes})},'@/lib/talent-projects':{prepareTalentProjects:async()=>{}},'@/lib/talent-project-fields':fields,'@/lib/talent-illustration-images':{}});
 const old=process.env.STAFF_REVIEW_PASSWORD;process.env.STAFF_REVIEW_PASSWORD='test-password-only-12345';
 try{
  for(const [collaboration,available,expected] of [['none',false,'none'],['none',true,'employment'],['university',true,'university']]){
   const f=new FormData();
   for(const [k,v] of Object.entries({source_language:'pt',title:'New project',description:'A sufficiently long description',kind:'project',stage:'idea',collaboration,image_source:'none',decision:'draft'}))f.set(k,v);
   if(available)f.set('available_for_work','on');
   assert.equal(await action.createTalentProject(null,f),'saved');
   const row=db.prepare('SELECT collaboration,available_for_work FROM talent_projects ORDER BY rowid DESC LIMIT 1').get();
   assert.equal(row.collaboration,expected);assert.equal(row.available_for_work,Number(available));
  }
 }finally{if(old===undefined)delete process.env.STAFF_REVIEW_PASSWORD;else process.env.STAFF_REVIEW_PASSWORD=old}
});


test('author photo and name link to the existing public profile in both languages without nested links',()=>{
 for(const language of ['pt','en'])for(const compact of [true,false]){
  const href=(language==='pt'?'/pt/profissionais/perfil/':'/en/professionals/profile/')+id(102);
  const html=renderToStaticMarkup(React.createElement(Card,{language,compact,row:row(1,{author_has_photo:'1',author_profile_id:id(102)})}));
  const link=html.match(new RegExp('<a href="'+href+'"[^>]*>([\\s\\S]*?)</a>'));
  assert.ok(link);assert.ok(link[1].includes('/api/talent/author-photo/'+id(1)));assert.ok(link[1].includes('Autor 1'));
  assert.ok(!/<a\s[^>]*>(?:(?!<\/a>)[\s\S])*<a[ >]/.test(html),'anchors must not be nested');
  for(const overrides of [{author_profile_id:null},{author_profile_id:'private-account-id'},{author_profile_id:id(102),status:'pending'}]){
   const invalid=renderToStaticMarkup(React.createElement(Card,{language,compact,row:row(1,overrides)}));
   assert.ok(!invalid.includes(href));
  }
  assert.ok(!renderToStaticMarkup(React.createElement(Card,{language,compact,staffPreview:true,row:row(1,{author_profile_id:id(102)})})).includes(href));
 }
});


test('talent discovery retains both localized learning shortcuts even when the project feed is unavailable',()=>{
 for(const [language,gallery,label] of [['pt','/pt/ia/galeria','IA Galeria da AngolaLab'],['en','/en/ai/gallery','AngolaLab AI Gallery']]){
  for(const rows of [[row(1)],[],null]){
   const html=render({language,rows});
   assert.ok(html.includes('href="'+gallery+'?from=meacha"'));
   assert.ok(html.includes(label));
   assert.ok(html.includes('href="https://angolalab-63iw-git-feature-global-a84e48-oswaldodeal-s-projects.vercel.app/'+language+'/tech-academy?from=meacha"'));
   assert.ok(html.includes('Tech Academy'));
   assert.ok(html.includes('collaboration=open')&&html.includes('collaboration=available')&&html.includes('view=mine'));
   assert.ok(html.includes('grid grid-cols-2 gap-2 sm:gap-3'));
   assert.equal((html.match(/tech-academy\?from=meacha/g)||[]).length,1);
  }
 }
});
