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
const Card=load('components/TalentProjectCard.tsx',{'next/link':Link,'./AngolaLabIllustrationMark':()=>React.createElement('span',null,'AngolaLab IA'),'@/lib/talent-project-fields':fields,'@/lib/industry-recruitment-path':load('lib/industry-recruitment-path.ts')}).default;
const Discovery=load('components/FindMeTalentDiscovery.tsx',{'next/link':Link,'./TalentProjectCard':Card,'@/lib/talent-project-fields':fields,'@/lib/industry-recruitment-path':load('lib/industry-recruitment-path.ts')}).default;
const id=n=>'00000000-0000-0000-0000-'+String(n).padStart(12,'0');
const row=(n,overrides={})=>({id:id(n),title:'Projecto '+n,description:'Descrição',author_name:'Autor '+n,source_language:'pt',kind:'project',stage:'ongoing',collaboration:'general',status:'published',image_source:'angolalab-ai',...overrides});
const render=(props)=>renderToStaticMarkup(React.createElement(Discovery,{language:'pt',page:1,rows:[],...props}));
test('published projects show existing authors, images and a single project action; private or invalid rows never render',()=>{
 const html=render({rows:[row(1,{title:'Redes de Computadores'}),row(2,{status:'pending',title:'PRIVATE_PENDING'}),row(3,{status:'draft',title:'PRIVATE_DRAFT'}),row(4,{status:'withdrawn',title:'PRIVATE_WITHDRAWN'}),row(5,{id:'bad',title:'INVALID_ID'}),row(6,{collaboration:'none'})]});
 assert.ok(html.includes('Redes de Computadores'));assert.ok(html.includes('Autor:'));assert.ok(html.includes('/api/talent/image/'+id(1)));assert.ok(html.includes('AngolaLab IA'));assert.ok(html.includes('/pt/profissionais/projectos?project='+id(1)));assert.equal((html.match(/>Ver projecto</g)||[]).length,2);assert.ok(!html.includes('#contact'));assert.ok(!html.includes('Contactar autor'));assert.ok(!/PRIVATE_|INVALID_ID|Pro Verificado/.test(html));
});
test('EN uses reviewed translations and public project routes',()=>{
 const html=render({language:'en',rows:[row(1,{translated_title:'Computer networks',translated_description:'Reviewed description'})]});
 assert.ok(html.includes('Computer networks'));assert.ok(html.includes('Author:'));assert.ok(html.includes('Translation reviewed by AngolaLab'));assert.ok(html.includes('/en/professionals/projects?project='+id(1)));assert.ok(!html.includes('Contact author'));assert.equal((html.match(/>View project</g)||[]).length,1);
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
 assert.match(src,/if\(params.category==='talent'\)\{[\s\S]*?publicTalentProjects\(undefined,page,filter\)[\s\S]*?return <main/);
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
 assert.ok(!html.includes('Contactar autor'));assert.ok(html.includes('Ver projecto'));
 const detail=renderToStaticMarkup(React.createElement(Card,{language:'pt',row:row(1,{description,folder_active:'1'}),share:true}));
 assert.ok(detail.includes(description));assert.ok(detail.includes('Ficheiros do projecto'));assert.ok(detail.includes('Ver projecto'));assert.ok(!detail.includes('h-40 min-w-0'));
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
  assert.match(html,/h-9 w-9 shrink-0 rounded-full/);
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
 const talent=load('lib/talent-projects.ts',{'server-only':{},'@/lib/turso':turso,'@/lib/professional-profile':{prepareProfessionalProfiles:async()=>{}},'@/lib/talent-project-fields':fields,'@/lib/fpp-visitor-storage':{...storage,prepareVisitorSettings:async()=>{}},'@/lib/fpp-community':{prepareFppCommunity:async()=>{},prepareDirectoryLinks:async()=>{}},'@/lib/collaboration-matching':{},'@/lib/talent-organisations':load('lib/talent-organisations.ts',{'server-only':{},'@/lib/turso':turso})});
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
 db.exec("CREATE TABLE talent_projects(id TEXT PRIMARY KEY,owner_id TEXT,updated_at TEXT,status TEXT,consent_at TEXT,collaboration TEXT,available_for_work INTEGER,organisation_key TEXT)");
 const insert=db.prepare('INSERT INTO talent_projects(id,owner_id,updated_at,status,consent_at,collaboration,available_for_work) VALUES(?,?,?,?,?,?,?)');
 insert.run(id(1),'owner','old','published','consent','university',0);
 insert.run(id(2),'other','old','published','consent','none',0);
 insert.run(id(3),'owner','old','pending','consent','none',0);
 insert.run(id(4),'owner','old','published','consent','none',0);
 let currentUser='owner';
 const action=load('app/talent/actions.ts',{'@clerk/nextjs/server':{auth:async()=>({userId:currentUser})},'next/cache':{revalidatePath:()=>{}},'next/navigation':{redirect:path=>{throw Error(path)}},'@/lib/account-auth':{accountsConfigured:()=>true},'@/lib/pilot-access-blocks':{verifiedContactKeys:async()=>'["verified"]',pilotContactBlocked:'(0 AND ? IS NULL)'},'@/lib/turso':{executePrivateSql:async(sql,args)=>({affected_row_count:db.prepare(sql).run(...args).changes})},'@/lib/talent-projects':{prepareTalentProjects:async()=>{}},'@/lib/talent-project-fields':fields,'@/lib/talent-illustration-images':{},'@/lib/talent-organisations':{talentOrganisationGuard:()=>null}});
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
 const action=load('app/talent/actions.ts',{'@clerk/nextjs/server':{auth:async()=>({userId:'owner'})},'next/cache':{revalidatePath:()=>{}},'next/navigation':{redirect:()=>{}},'@/lib/account-auth':{accountsConfigured:()=>true},'@/lib/pilot-access-blocks':{verifiedContactKeys:async()=>'["verified"]',pilotContactBlocked:'(0 AND ? IS NULL)'},'@/lib/turso':{executePrivateSql:async(sql,args)=>({affected_row_count:db.prepare(sql).run(...args).changes})},'@/lib/talent-projects':{prepareTalentProjects:async()=>{}},'@/lib/talent-project-fields':fields,'@/lib/talent-illustration-images':{},'@/lib/talent-organisations':{talentOrganisationGuard:()=>null}});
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

test('organisational vacancies are linked to the correct verified recruiter and cannot show personal work availability',()=>{
 for(const language of ['pt','en'])for(const compact of [true,false]){
  const badge=language==='pt'?'VAGAS DE EMPREGO DISPONÍVEIS':'JOB OPPORTUNITIES AVAILABLE';
  const base={organisation_key:'restaurant:'+id(123),organisation_name:'Employer',organisation_hiring:'1',available_for_work:'1'};
  const html=renderToStaticMarkup(React.createElement(Card,{language,compact,row:row(1,base)}));
  assert.ok(html.includes(badge));assert.ok(html.includes('?restaurant='+id(123)+'#recruitment'));
  assert.ok(!html.includes(language==='pt'?'Disponível para trabalho':'Available for work'));
  for(const overrides of [{organisation_hiring:'0'},{organisation_name:null},{status:'draft'}])
   assert.ok(!renderToStaticMarkup(React.createElement(Card,{language,compact,row:row(1,{...base,...overrides})})).includes(badge));
 }
});
test('organisation ownership and current verification/hiring are checked in SQL',async()=>{
 const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync(':memory:');
 db.exec("CREATE TABLE talent_projects(id TEXT,owner_id TEXT,status TEXT,organisation_key TEXT); CREATE TABLE restaurant_listings(id TEXT,name TEXT); CREATE TABLE restaurant_owners(restaurant_id TEXT,clerk_user_id TEXT); CREATE TABLE restaurant_verified_contacts(id TEXT,is_active INTEGER,verified_at TEXT,public_address TEXT,public_phone TEXT); CREATE TABLE restaurant_pro_plans(id TEXT,profile_tier TEXT); CREATE TABLE restaurant_employment_status(restaurant_id TEXT,status TEXT); INSERT INTO restaurant_listings VALUES('r1','Company'); INSERT INTO restaurant_owners VALUES('r1','owner'); INSERT INTO restaurant_verified_contacts VALUES('r1',1,'verified','address','phone'); INSERT INTO restaurant_pro_plans VALUES('r1','pro'); INSERT INTO restaurant_employment_status VALUES('r1','hiring'); INSERT INTO talent_projects VALUES('p1','owner','published','restaurant:r1'),('p2','imposter','published','restaurant:r1')");
 const org=load('lib/talent-organisations.ts',{'server-only':{},'@/lib/turso':{executePrivateSql:async(sql,args)=>db.prepare(sql).all(...args),sqlRows:r=>r}});
 const rows=[{id:'p1',status:'published',organisation_key:'restaurant:r1'},{id:'p2',status:'published',organisation_key:'restaurant:r1'}];
 assert.deepEqual(await org.ownedTalentOrganisations('owner'),[{key:'restaurant:r1',name:'Company'}]);
 assert.deepEqual(await org.ownedTalentOrganisations('imposter'),[]);
 const guard=org.talentOrganisationGuard('restaurant:r1');assert.equal(db.prepare('SELECT id FROM talent_projects WHERE '+guard.sql).all(guard.id).length,1);
 let result=await org.withTalentOrganisations(rows);assert.equal(result[0].organisation_hiring,'1');assert.equal(result[1].organisation_name,null);
 db.exec("UPDATE restaurant_employment_status SET status='not_hiring'");result=await org.withTalentOrganisations(rows);assert.equal(result[0].organisation_hiring,'0');
 db.exec("UPDATE restaurant_verified_contacts SET is_active=0");result=await org.withTalentOrganisations(rows);assert.equal(result[0].organisation_name,null);
});

test('industrial projects require current producer ownership and active Pro approval',async()=>{
 const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync(':memory:');
 db.exec(`CREATE TABLE industry_producers(id TEXT,owner_id TEXT,name TEXT,status TEXT,verified_at TEXT,sector TEXT);
 CREATE TABLE industry_producer_pro(producer_id TEXT,producer_verified_at TEXT,request_id TEXT,status TEXT);
 CREATE TABLE industry_producer_employment(producer_id TEXT,pro_request_id TEXT,status TEXT);
 CREATE TABLE talent_projects(id TEXT,owner_id TEXT,status TEXT,organisation_key TEXT);
 INSERT INTO industry_producers VALUES('p','owner','Fazenda Pedra Dura','basic','v1','agriculture');
 INSERT INTO industry_producer_pro VALUES('p','v1','r1','active');
 INSERT INTO industry_producer_employment VALUES('p','r1','hiring');
 INSERT INTO talent_projects VALUES('valid','owner','published','producer:p'),('spoof','other','published','producer:p'),('draft','owner','draft','producer:p'),('personal','owner','published',NULL)`);
 const org=load('lib/talent-organisations.ts',{'server-only':{},'@/lib/turso':{executePrivateSql:async(sql,args)=>db.prepare(sql).all(...args),sqlRows:r=>r}});
 assert.deepEqual(await org.ownedTalentOrganisations('owner'),[{key:'producer:p',name:'Fazenda Pedra Dura'}]);
 assert.deepEqual(await org.ownedTalentOrganisations('other'),[]);
 const guard=org.talentOrganisationDiscoveryGuards().find(g=>g.kind==='producer');
 assert.deepEqual(db.prepare("SELECT id FROM talent_projects WHERE status='published' AND "+guard.sql).all('producer').map(r=>r.id),['valid']);
 const rows=[{id:'valid',status:'published',organisation_key:'producer:p'},{id:'spoof',status:'published',organisation_key:'producer:p'}];
 let enriched=await org.withTalentOrganisations(rows);
 assert.equal(enriched[0].organisation_name,'Fazenda Pedra Dura');assert.equal(enriched[0].organisation_hiring,'1');assert.equal(enriched[0].organisation_sector,'agriculture');assert.equal(enriched[1].organisation_name,null);
 db.exec("UPDATE industry_producer_pro SET request_id='r2'");enriched=await org.withTalentOrganisations(rows);assert.equal(enriched[0].organisation_hiring,'0');
 db.exec("UPDATE industry_producer_pro SET status='revoked'");assert.equal(db.prepare("SELECT id FROM talent_projects WHERE status='published' AND "+guard.sql).all('producer').length,0);
 assert.equal((await org.withTalentOrganisations(rows))[0].organisation_name,null);
});
test('company project cards display the company rather than the personal avatar, and link to the actual producer',()=>{
 for(const language of ['pt','en']){
  const html=renderToStaticMarkup(React.createElement(Card,{language,compact:true,row:row(1,{author_has_photo:'1',organisation_key:'producer:'+id(123),organisation_name:'Fazenda Pedra Dura',organisation_sector:'agriculture',organisation_hiring:'1',available_for_work:'1'})}));
  assert.ok(html.includes('Fazenda Pedra Dura'));assert.ok(!html.includes('/api/talent/author-photo/'));
  assert.ok(html.includes((language==='pt'?'/pt/industria/agricultura/':'/en/industry-connection/agriculture/')+id(123)));
  assert.ok(html.includes(language==='pt'?'Procura colaboradores':'Seeking collaborators'));
  assert.ok(!html.includes(language==='pt'?'Disponível para trabalho':'Available for work'));
 }
});

test('Industry Connection and public catalogue use one project action while details preserve collaboration contact',async()=>{
 const projects=[row(1,{organisation_name:'Fazenda Pedra Dura',organisation_key:'producer:'+id(123),organisation_sector:'agriculture',organisation_hiring:'1',collaboration:'employment'})];
 const paths={'@/lib/talent-project-fields':fields,'next/link':Link};
 const Industry=load('components/IndustryOrganisationProjects.tsx',{...paths,'@/components/TalentProjectCard':Card,'@/lib/talent-projects':{publicOrganisationTalentProjects:async()=>projects}}).default;
 const Contact=load('components/TalentContactRequest.tsx',{...paths,'@/lib/talent-collaboration':{talentContactState:async()=> 'eligible'},'@/lib/talent-collaboration-fields':load('lib/talent-collaboration-fields.ts',{'@/lib/talent-project-fields':fields}),'@/app/talent/collaboration-actions':{sendTalentCollaboration:async()=>{}}}).default;
 for(const language of ['pt','en']){
  const button=language==='pt'?'Ver projecto':'View project',contact=language==='pt'?'Contactar autor':'Contact author';
  const html=renderToStaticMarkup(await Industry({language}));
  assert.equal(html.split('>'+button+'<').length-1,1);
  assert.ok(!html.includes('#contact'));assert.ok(!html.includes(contact));assert.ok(html.includes('Fazenda Pedra Dura'));assert.ok(html.includes(language==='pt'?'Pergunta sobre vagas':'Ask about vacancies'));
  const form=renderToStaticMarkup(await Contact({language,projectId:id(1),userId:'test-user'}));
  assert.ok(form.includes('id="contact"'));assert.ok(form.includes(contact));assert.ok(form.includes('name="project_id" value="'+id(1)+'"'));assert.ok(form.includes('name="message"'));
  const contactStub=({projectId})=>React.createElement('section',{id:'contact'},projectId);
  const Page=load('components/TalentProjectsPage.tsx',{...paths,'@clerk/nextjs/server':{auth:async()=>({userId:'test-user'})},'@/lib/account-auth':{accountsConfigured:()=>true},'@/lib/professional-profile':{getProfessionalProfile:async()=>null},'@/lib/talent-projects':{publicTalentProjects:async()=>projects},'@/lib/talent-organisations':{ownedTalentOrganisations:async()=>[]},'@/app/talent/actions':{},'./TalentProjectCard':Card,'@/lib/talent-illustrations':{galleryPath:l=>'/'+l+'/gallery',illustrationId:()=>false},'./TalentProjectForm':()=>null,'./TalentContactRequest':contactStub}).default;
  const catalogue=renderToStaticMarkup(await Page({language,query:{}}));
  assert.equal(catalogue.split('>'+button+'<').length-1,1);assert.ok(!catalogue.includes('id="contact"'));assert.ok(!catalogue.includes('#contact'));
  const detail=renderToStaticMarkup(await Page({language,query:{project:id(1)}}));
  assert.ok(detail.includes('id="contact"'));assert.ok(!detail.includes('>'+button+'<'));
 }
});
