const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),ts=require('typescript');
function load(file,mocks={}){const code=ts.transpileModule(fs.readFileSync(require('node:path').resolve(__dirname,'..',file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;const m={exports:{}};new Function('module','exports','require',code)(m,m.exports,n=>Object.hasOwn(mocks,n)?mocks[n]:require(n));return m.exports;}
const paths=load('lib/meacha-account-paths.ts');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const Link=({children,...props})=>React.createElement('a',props,children);
const wrapper=({children})=>children;
const Selector=load('components/MeAchaProfileSelector.tsx',{'@/app/owner/meacha-profile-actions':{switchMeAchaProfile:async()=>''}}).default;
const Shell=load('components/MeAchaNetworkShell.tsx',{
 '@/lib/meacha-account-paths':paths,'next/link':Link,'@clerk/nextjs':{ClerkProvider:wrapper,SignOutButton:wrapper},'@clerk/localizations':{enGB:{},ptPT:{}},
 '@/lib/talent-project-fields':{talentPath:l=>'/'+l+'/projects'},'@/lib/industry-sectors':{industryPath:l=>'/'+l+'/industry'},'@/components/MeAchaProfileSelector':Selector
});
test('all four networks render one public profile link, one private account link and an inline switcher',()=>{
 const personal={name:'Ngola',photo:'',business:false},business={name:'NgolaTesting',photo:'',business:true},businesses=[{key:'restaurant:owned',id:'owned',kind:'restaurant',name:business.name}];
 for(const lang of ['pt','en'])for(const group of ['discover','talent','industry','community'])for(const activeKey of ['personal','restaurant:owned']){
  const root=paths.meachaAccountPath(lang),identity=activeKey==='personal'?personal:business;
  const html=renderToStaticMarkup(React.createElement(Shell.MeAchaAccountPanel,{language:lang,group,identity,profile:{personal,businesses,activeKey}}));
  assert.equal(html.split('href="'+root+'?view=profile"').length-1,1);
  assert.equal(html.split('href="'+root+'"').length-1,1);
  assert.ok(!html.includes('view=switch'));
  assert.ok(html.includes(lang==='pt'?'Olá, '+identity.name:'Hello, '+identity.name));
  assert.match(html,/<button[^>]*value="personal"[^>]*name="profile"/);
  assert.match(html,/<button[^>]*value="restaurant:owned"[^>]*name="profile"/);
  assert.match(html,new RegExp('<button[^>]*value="'+activeKey+'"[^>]*disabled=""'));
  assert.ok(html.includes(lang==='pt'?'Alternar perfil':'Switch profile'));
  assert.ok(!html.includes(lang==='pt'?'Escolha a identidade apresentada':'Choose the identity shown'));
  assert.ok(!html.includes('href="'+root+'#active-profile"'));
 }
 const html=renderToStaticMarkup(React.createElement(Shell.MeAchaAccountPanel,{language:'pt',group:'discover',identity:personal,profile:{personal,businesses:[],activeKey:'personal'}}));
 assert.ok(!html.includes('Alternar perfil'));
});
test('legacy switch links return to MeAcha, auth preserves only supported account views',()=>{
 for(const v of ['https://example.com','manage',['switch'],null])assert.equal(paths.accountView(v),undefined);
 const account=fs.readFileSync('components/PilotAccountPage.tsx','utf8');
 assert.match(account,/const authUrl=.*withView/);assert.match(account,/const accountUrl = withView/);assert.match(account,/if\(destination\)redirect\(destination\)/);
 assert.ok(account.includes("selectedView==='switch')redirect('/findme?lang='+language+'#meacha-account')"));
 assert.ok(!account.includes('<MeAchaProfileSwitch'));
 for(const route of ['pt/conta','pt/entrar','pt/registar','en/account','en/signin','en/signup'])assert.match(fs.readFileSync('app/'+route+'/page.tsx','utf8'),/view=\{\(await searchParams\).view\}/);
});
test('switching uses the same account, blocks unowned businesses and does not redirect',async()=>{
 let cookie,invalid=0;const policy=load('lib/meacha-identity-policy.ts');
 const action=load('app/owner/meacha-profile-actions.ts',{
  '@clerk/nextjs/server':{auth:async()=>({userId:'owner'})},'next/headers':{cookies:async()=>({set:(name,value)=>{cookie=JSON.parse(value)}})},'next/cache':{revalidatePath:()=>invalid++},
  '@/lib/account-auth':{accountsConfigured:()=>true},'@/lib/meacha-identity':{ownedMeAchaBusinesses:async()=>[{key:'restaurant:owned'}]},'@/lib/meacha-identity-policy':policy
 }).switchMeAchaProfile;
 const form=new FormData();
 form.set('profile','restaurant:other');assert.equal(await action('',form),'invalid');assert.equal(cookie,undefined);
 form.set('profile','restaurant:owned');assert.equal(await action('',form),'updated');assert.deepEqual(cookie,{userId:'owner',key:'restaurant:owned'});
 form.set('profile','personal');assert.equal(await action('',form),'updated');assert.deepEqual(cookie,{userId:'owner',key:'personal'});assert.ok(invalid>0);
});

test('active business public routes use only owned choices, respect publication, and resolve producer sector',async()=>{
 const id='a1234567-1234-1234-1234-123456789abc',pid='a1234567-1234-1234-1234-123456789abd';
 let published=true,personalPost=true,directory=false,personalBusiness=false;
 const ready=async()=>{},publicRecord=async()=>published?{id}:null;
 const resolver=load('lib/meacha-profile-destination.ts',{'server-only':{},'@/lib/turso':{sqlRows:x=>x,executePrivateSql:async(sql,args)=>{assert.ok(args.includes('owner'));if(sql.includes('industry_producers'))return [{sector:'agriculture'}];if(sql.includes('fpp_posts'))return personalPost?[{id:pid}]:[];return directory?[{id:pid}]:[];}},'@/lib/fpp-community':{prepareFppCommunity:ready,prepareDirectoryLinks:ready,getFppVisitorProfile:async()=>published?{businessId:personalBusiness?id:undefined}:null},'@/lib/fpp-visitor-storage':{prepareVisitorSettings:ready},'@/lib/restaurant-data':{getPublishedRestaurant:publicRecord},'@/lib/travel-agencies':{publicTravelAgency:publicRecord},'@/lib/accommodations':{publicAccommodation:publicRecord},'@/lib/bank-institutions-v1':{publishedBank:publicRecord},'@/lib/industry-producers':{publicProducer:publicRecord},'@/lib/industry-sectors':load('lib/industry-sectors.ts')});
 const kinds=[['restaurant','/pt/restaurantes/','/en/restaurants/'],['travel','/pt/viagens/','/en/travelling/'],['accommodation','/pt/alojamentos/','/en/accommodation/'],['bank','/pt/bancos/','/en/banks/'],['industry','/pt/industria/agricultura/','/en/industry-connection/agriculture/']];
 for(const [kind,pt,en] of kinds){const key=kind+':'+id,owned=[{id,key,kind,name:'Test'}];assert.equal(await resolver.activePublicProfilePath('owner',key,owned,'pt'),pt+id);assert.equal(await resolver.activePublicProfilePath('owner',key,owned,'en'),en+id);assert.equal(await resolver.activePublicProfilePath('owner',key,[],'pt'),null);published=false;assert.equal(await resolver.activePublicProfilePath('owner',key,owned,'pt'),null);published=true;}
 assert.equal(await resolver.activePublicProfilePath('owner','personal',[],'pt'),'/pt/profissionais/perfil/'+pid);
 personalPost=false;assert.equal(await resolver.activePublicProfilePath('owner','personal',[],'pt'),null);
 directory=true;assert.equal(await resolver.activePublicProfilePath('owner','personal',[],'en'),'/en/professionals/profile/'+pid);
 personalBusiness=true;assert.equal(await resolver.activePublicProfilePath('owner','personal',[],'pt'),null);
});
