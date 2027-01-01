const assert = require('node:assert/strict');
const {test} = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const React = require('react');
const {renderToStaticMarkup} = require('react-dom/server');
function load(file,mocks={}) {
 const source=fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
 const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
 const module={exports:{}}; new Function('module','exports','require',code)(module,module.exports,name=>Object.hasOwn(mocks,name)?mocks[name]:require(name));return module.exports;
}
const Link=({children,...props})=>React.createElement('a',props,children);
const Fields=load('lib/professional-profile-fields.ts');
const Posts=load('lib/fpp-posts.ts');
const actions={shareFppPost:async()=>null,submitProfessionalProfile:async()=>null};
const Composer=load('components/FppCommunityActions.tsx',{'next/link':Link}).default;
const Participation=load('components/FppParticipation.tsx',{'@/app/professional-profile/actions':actions,'@/lib/fpp-posts':Posts}).default;
const ProfileForm=load('components/ProfessionalProfileForm.tsx',{'@/app/professional-profile/actions':actions,'@/lib/professional-profile-fields':Fields}).default;
const ownerProfile={displayName:'Personal test',profession:'',skills:'',languages:'',projects:''};
const businesses=[{id:'owned-restaurant',name:'NgolaTesting'}];
let profile, businessList, activeKey, userId;
const stub=()=>null;
const Community=load('components/FppCommunity.tsx',{
 './FollowedBusinesses':()=>React.createElement('span',null,'FOLLOWED_BUSINESSES'),
 './FollowedPeople':stub,
 '@clerk/nextjs/server':{auth:async()=>({userId})},
 '@/lib/professional-profile':{getProfessionalProfile:async()=>{if(profile===undefined)throw Error('test');return profile;}},
 '@/lib/fpp-comments':{getPublishedFppComments:async()=>[]},
 './FppPostComments':{default:stub,AuthorLink:stub,__esModule:true},
 'next/link':Link,
 '@/lib/collaboration-matching':{parseCollaborationPost:()=>null},
 '@/lib/fpp-matching':{matchPostIntent:()=>null},
 '@/lib/meacha-demand-rules':{detectDemand:()=>false},
 '@/lib/account-auth':{accountsConfigured:()=>true},
 '@/lib/meacha-identity':{readMeAchaProfile:async()=>({identity:{name:'Test',photo:'',business:activeKey!=='personal'},activeKey})},
 '@/components/MeAchaNetworkShell':{MeAchaNetworks:stub,MeAchaAccountPanel:stub},
 './ProfessionalProfileForm':ProfileForm,
 './FppParticipation':Participation,
 './FppCommunityActions':Composer,
 '@/lib/pilot-access-blocks':{verifiedContactKeys:async()=>'[]',isPilotContactBlocked:async()=>false},
 '@/lib/fpp-community':{getOwnFppPosts:async()=>[],getFppBusinesses:async()=>{if(businessList===null)throw Error('test');return businessList;},getPublishedFppPosts:async()=>[]},
 '@/lib/fpp-posts':Posts,
 '@/lib/restaurant-referral':{withRestaurantReferral:p=>p},
}).default;
async function render(language,opts={}){
 userId=opts.userId===null?null:'test-owner';
 profile=Object.hasOwn(opts,'profile')?opts.profile:ownerProfile;
 businessList=Object.hasOwn(opts,'businesses')?opts.businesses:businesses;
 activeKey=opts.activeKey??'personal';
 return renderToStaticMarkup(await Community({language}));
}
test('signed-in owner without personal profile opens inline setup in PT and EN, not account redirect',async()=>{
 for(const lang of ['pt','en']){
  const html=await render(lang,{profile:null,activeKey:'restaurant:owned-restaurant'});
  assert.match(html,/aria-controls="community-post-composer"/);
  assert.match(html,/name="displayName"/);
  assert.ok(html.includes(lang==='pt'?'Configurar o meu perfil pessoal':'Set up my personal profile'));
  assert.ok(html.indexOf('id="community-post-composer"')<html.indexOf('FOLLOWED_BUSINESSES'));
  assert.ok(!html.includes('name="restaurantId"'));
 }
});
test('saved profile can publish as either owned restaurant or personal, with active choice preselected',async()=>{
 for(const lang of ['pt','en']){
  const business=await render(lang,{activeKey:'restaurant:owned-restaurant'});
  const personal=await render(lang);
  assert.match(business,/<option value="owned-restaurant" selected="">NgolaTesting<\/option>/);
  assert.match(personal,/<option value="" selected="">/);
  assert.match(personal,/<option value="owned-restaurant">NgolaTesting<\/option>/);
  assert.match(business,/required=""[^>]*name="consent"/);
  assert.match(personal,/name="kind"/);
 }
});
test('profile read failures do not masquerade as missing profiles; restaurant lookup failure keeps personal form',async()=>{
 const failure=await render('en',{profile:undefined});
 assert.ok(failure.includes('Your profile is temporarily unavailable'));
 assert.ok(!failure.includes('name="displayName"'));
 const personal=await render('en',{businesses:null});
 assert.ok(personal.includes('Business profiles are temporarily unavailable'));
 assert.ok(personal.includes('name="title"'));
 assert.ok(!personal.includes('name="restaurantId"'));
});
test('signed out users must sign in; blocked profile never receives a posting form',async()=>{
 const guest=await render('en',{userId:null});
 assert.match(guest,/href="\/en\/account#professional-profile"[^>]*>Create post<\/a>/);
 assert.ok(!guest.includes('id="community-post-composer"'));
 const blocked=renderToStaticMarkup(React.createElement(Participation,{language:'en',blocked:true,businesses,posts:[]}));
 assert.ok(blocked.includes('Your access to this feature is blocked.'));
 assert.ok(!blocked.includes('name="title"'));
});
