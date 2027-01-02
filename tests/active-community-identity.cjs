const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),ts=require('typescript'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
function load(file,mocks={}){const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;const m={exports:{}};new Function('module','exports','require',code)(m,m.exports,n=>Object.hasOwn(mocks,n)?mocks[n]:require(n));return m.exports;}
const personal={key:'person:owner',route:'ngola',name:'Ngola',owners:['owner']},business={key:'restaurant:biz',route:'business',name:'NgolaTesting',owners:['owner']},other={key:'person:other',route:'other',name:'Other',owners:['other']};
const businesses=[{key:business.key,id:'biz',kind:'restaurant',name:business.name}];
const profiles=[personal,business,other];
let selection={activeKey:'personal',businesses};
const helper=load('lib/active-community-identity.ts',{'server-only':{},'@/lib/meacha-identity':{readMeAchaProfile:async()=>selection}});
const auth={auth:async()=>({userId:'owner'})};
const relationships={relationshipContext:async()=>profiles,relationshipEdges:async()=>[{source:business.key,target:personal.key},{source:personal.key,target:other.key}]};
const Link=({children,...props})=>React.createElement('a',props,children),stub=()=>null;
const Form=load('components/CommunityRelationshipForm.tsx',{'next/navigation':{useRouter:()=>({refresh(){}})},'@/app/community-relationship-actions':{changeRelationship:async()=>''}}).default;
const Page=load('components/CommunityRelationships.tsx',{'server-only':{},'next/link':Link,'@clerk/nextjs/server':auth,'@/lib/active-community-identity':helper,'@/lib/community-relationships':relationships,'./ProfessionalConnections':stub,'./CommunityRelationshipForm':Form}).default;
test('resolve exact active, owned and published identity; never substitute personal or another business',async()=>{
 for(const [key,expected] of [['personal',personal],['restaurant:biz',business],['bank:unpublished',undefined],['restaurant:revoked',undefined]]){
  const owned=[...businesses,{key:'bank:unpublished'}];assert.equal(await helper.activeCommunityIdentity('owner',profiles,{activeKey:key,businesses:owned}),expected);
 }
 assert.equal(await helper.activeCommunityIdentity('owner',profiles,{activeKey:'personal',businesses:null}),undefined);
 assert.equal(await helper.activeCommunityIdentity('owner',[{...business,owners:['other']}],{activeKey:business.key,businesses}),undefined);
});
test('own active profile has no follow form; other profiles use exactly the selected identity, no selector, PT and EN',async()=>{
 for(const language of ['pt','en']){
  selection={activeKey:'personal',businesses};
  let html=renderToStaticMarkup(await Page({route:personal.route,language}));assert.ok(!html.includes('name="source"'));assert.ok(!html.includes('<select'));assert.ok(html.includes(business.name)); // existing follower retained
  html=renderToStaticMarkup(await Page({route:other.route,language}));assert.match(html,/name="source" value="ngola"/);assert.ok(!html.includes('<select'));
  selection={activeKey:business.key,businesses};
  html=renderToStaticMarkup(await Page({route:personal.route,language}));assert.match(html,/name="source" value="business"/);assert.match(html,/name="intent" value="unfollow"/);assert.ok(!html.includes('<select'));
  html=renderToStaticMarkup(await Page({route:business.route,language}));assert.ok(!html.includes('name="source"'));
  selection={activeKey:'bank:unpublished',businesses:[...businesses,{key:'bank:unpublished'}]};
  html=renderToStaticMarkup(await Page({route:other.route,language}));assert.ok(!html.includes('name="source"'));
 }
});
test('directory exposes one active actor and its own edges, never other owned identities',async()=>{
 const directory=load('lib/directory-relationships.ts',{'server-only':{},'@clerk/nextjs/server':auth,'@/lib/community-relationships':relationships,'@/lib/active-community-identity':helper});
 selection={activeKey:'personal',businesses};
 let result=await directory.directoryRelationships();assert.equal(result.actors.length,1);assert.equal(result.actors[0].route,personal.route);assert.deepEqual(result.actors[0].following,[other.route]);
 selection={activeKey:business.key,businesses};
 result=await directory.directoryRelationships();assert.equal(result.actors.length,1);assert.equal(result.actors[0].route,business.route);assert.deepEqual(result.actors[0].following,[personal.route]);
 selection={activeKey:'bank:unpublished',businesses:[...businesses,{key:'bank:unpublished'}]};assert.deepEqual((await directory.directoryRelationships()).actors,[]);
});
test('server rejects stale source forms and spoofed identity for follow and connections',async()=>{
 const calls=[];const mocks={'@clerk/nextjs/server':auth,'@/lib/pilot-access-blocks':{verifiedContactKeys:async()=>'["verified"]',isPilotContactBlocked:async()=>false},'@/lib/active-community-identity':helper,'@/lib/community-relationships':relationships,'@/lib/turso':{executePrivateSql:async(sql,args)=>{calls.push(args);return {affected_row_count:1}}},'@/lib/fpp-revalidation':{revalidateFpp(){}},'@/lib/community-connections':{prepareConnections:async()=>{}},'next/cache':{revalidatePath(){}}};
 const follow=load('app/community-relationship-actions.ts',mocks).changeRelationship,connection=load('app/community-connection-actions.ts',mocks).changeConnection;
 const form=(source,target,intent)=>{const f=new FormData();for(const [k,v] of Object.entries({source,target,intent}))f.set(k,v);return f;};
 selection={activeKey:business.key,businesses};
 assert.equal(await follow('',form(personal.route,other.route,'follow')),'error');assert.equal(await connection('',form(personal.route,other.route,'request')),'error');
 assert.equal(await follow('',form(business.route,business.route,'follow')),'error');assert.equal(await connection('',form(business.route,personal.route,'request')),'error');assert.equal(calls.length,0);
 assert.equal(await follow('',form(business.route,other.route,'follow')),'saved');assert.deepEqual(calls[0],[business.key,other.key]);
 assert.equal(await connection('',form(business.route,other.route,'request')),'saved');assert.deepEqual(calls[1].slice(2),[business.key,other.key]);
 selection={activeKey:'personal',businesses};
 assert.equal(await follow('',form(business.route,other.route,'unfollow')),'error');assert.equal(await connection('',form(business.route,other.route,'cancel')),'error');
 assert.equal(await follow('',form(personal.route,other.route,'unfollow')),'saved');assert.deepEqual(calls[2],[personal.key,other.key]);
});
test('professional connection controls and directory display only the selected identity',async()=>{
 const Control=({source,target})=>React.createElement('span',{'data-source':source,'data-target':target},'Connect');
 const Connection=load('components/ProfessionalConnections.tsx',{'server-only':{},'next/link':Link,'@clerk/nextjs/server':auth,'@/lib/active-community-identity':helper,'@/lib/community-relationships':relationships,'@/lib/community-connections':{connectionRows:async()=>[{sender:other.key,recipient:personal.key,status:'pending'}]},'./ConnectionControl':Control}).default;
 selection={activeKey:'personal',businesses};
 let html=renderToStaticMarkup(await Connection({route:other.route,language:'en'}));assert.match(html,/data-source="ngola"/);assert.ok(!html.includes('data-source="business"'));
 html=renderToStaticMarkup(await Connection({route:personal.route,language:'en'}));assert.match(html,/data-source="ngola"/);
 selection={activeKey:business.key,businesses};
 html=renderToStaticMarkup(await Connection({route:other.route,language:'pt'}));assert.match(html,/data-source="business"/);assert.ok(!html.includes('data-source="ngola"'));
 html=renderToStaticMarkup(await Connection({route:personal.route,language:'en'}));assert.ok(!html.includes('data-source='));
 const Directory=load('components/FppDirectory.tsx',{'next/link':Link,'./DirectoryFollowButton':Control}).default;
 html=renderToStaticMarkup(React.createElement(Directory,{language:'en',profiles:[{id:personal.route,name:personal.name},{id:business.route,name:business.name,business:true},{id:other.route,name:other.name}],relationships:{available:true,signedIn:true,actors:[{route:business.route,name:business.name,following:[personal.route],followers:[]}]}}));
 assert.ok(!html.includes('<select'));assert.match(html,/Active profile: <strong>NgolaTesting/);assert.ok(!html.includes('data-source="ngola"'));assert.ok(!html.includes('data-target="business"'));assert.match(html,/data-source="business"/);
});
