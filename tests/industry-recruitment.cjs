const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),ts=require('typescript'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),{DatabaseSync}=require('node:sqlite');
function load(file,mocks={}){const code=ts.transpileModule(fs.readFileSync(require('node:path').resolve(__dirname,'..',file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;const m={exports:{}};new Function('module','exports','require',code)(m,m.exports,n=>Object.hasOwn(mocks,n)?mocks[n]:require(n));return m.exports;}
const id='a1234567-1234-1234-1234-123456789abc';
const paths=load('lib/industry-recruitment-path.ts');
test('job referral points to localized My Account and rejects non-UUID or open redirects',()=>{
 assert.equal(paths.industryRecruitmentPath('pt',id),'/pt/conta?producerJob='+id+'#industry-recruitment');assert.equal(paths.industryRecruitmentPath('en',id),'/en/account?producerJob='+id+'#industry-recruitment');assert.equal(paths.industryRecruitmentPath('pt','https://example.com'),null);assert.equal(paths.industryRecruitmentReferral([id]),undefined);
 for(const route of ['pt/conta','pt/entrar','pt/registar','en/account','en/signin','en/signup'])assert.match(fs.readFileSync('app/'+route+'/page.tsx','utf8'),/producerJob=\{/);
 assert.match(fs.readFileSync('components/TalentProjectCard.tsx','utf8'),/producer'\?industryRecruitmentPath/);
});
test('recruitment binds to real owner, rejects forgery, new enquiries require current hiring, and revocation closes replies',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec("CREATE TABLE pilot_access_blocks(blocked INTEGER,contact TEXT)");
 let actor='candidate';
 const executePrivateSql=async(sql,args=[])=>{const st=db.prepare(sql);return /^\s*SELECT/i.test(sql)?st.all(...args):{affected_row_count:Number(st.run(...args).changes)}};
 const turso={executePrivateSql,sqlRows:r=>r},auth={auth:async()=>({userId:actor})};
 const producers=load('lib/industry-producers.ts',{'server-only':{},'@/lib/turso':turso});
 const recruitment=load('lib/industry-recruitment.ts',{'server-only':{},'@clerk/nextjs/server':auth,'@/lib/industry-producers':producers,'@/lib/turso':turso});
 const actions=load('app/industry/recruitment-actions.ts',{'@clerk/nextjs/server':auth,'next/cache':{revalidatePath:()=>{}},'@/lib/account-auth':{accountsConfigured:()=>true},'@/lib/turso':turso,'@/lib/industry-recruitment':recruitment,'@/lib/industry-recruitment-path':paths,'@/lib/industry-producers':producers,'@/lib/pilot-access-blocks':{verifiedContactKeys:async()=>JSON.stringify([actor]),pilotContactBlocked:'EXISTS(SELECT 1 FROM pilot_access_blocks WHERE blocked=1 AND contact IN(SELECT value FROM json_each(?)))'}});
 await recruitment.prepareIndustryRecruitment();
 db.prepare("INSERT INTO industry_producers(id,owner_id,name,sector,province,municipality,address,representative,phone,email,consent_at,status,created_at,verified_at) VALUES(?,?,?,'agriculture','Huambo','Huambo','a','r','p','e','c','basic','c','v1')").run(id,'owner','Farm');
 db.prepare("INSERT INTO industry_producer_pro(producer_id,producer_verified_at,request_id,status,requested_at) VALUES(?,'v1','request','active','c')").run(id);
 db.prepare("INSERT INTO industry_producer_employment VALUES(?,'request','hiring','c')").run(id);
 const send=async(candidate,body='hello')=>{const fd=new FormData();fd.set('producer',id);fd.set('candidate',candidate);fd.set('body',body);return actions.sendIndustryRecruitmentMessage(null,fd)};
 assert.equal((await recruitment.industryRecruitmentInbox(id)).target.name,'Farm');
 assert.equal(await send('fake'),'denied');assert.equal(await send('candidate'),'saved');
 actor='outsider';assert.equal((await recruitment.industryRecruitmentInbox(id)).messages.length,0);assert.equal(await send('candidate'),'denied');
 actor='owner';assert.equal(await send('owner'),'denied');assert.equal(await send('candidate','reply'),'saved');assert.equal((await recruitment.industryRecruitmentInbox(id)).messages.length,2);
 actor='candidate';assert.equal((await recruitment.industryRecruitmentInbox(id)).messages.length,2);
 db.exec("UPDATE industry_producer_employment SET status='not-hiring'");
 actor='new';assert.equal(await send('new'),'denied');
 actor='candidate';assert.equal(await send('candidate'),'saved');
 db.exec("INSERT INTO pilot_access_blocks VALUES(1,'candidate')");assert.equal(await send('candidate'),'denied');
 actor='owner';db.exec("UPDATE industry_producer_pro SET status='revoked'");assert.equal(await send('candidate'),'denied');assert.equal((await recruitment.industryRecruitmentInbox(id)).messages[0].can_reply,'0');
});
test('producer profile shows one publisher identity in header and hides duplicate product attribution only there',()=>{
 const header=fs.readFileSync('components/ProducerProfile.tsx','utf8'),product=fs.readFileSync('components/IndustryPublicProductCard.tsx','utf8');
 assert.match(header,/Publicado por:.*<IndustryPublisherIdentity.*header/);assert.match(header,/<IndustryPublicProductCard row=/);assert.doesNotMatch(product,/IndustryPublisherIdentity|publisher_has_photo|publisher_name/);
 const productQueries=fs.readFileSync('lib/industry-products.ts','utf8');assert.doesNotMatch(productQueries,/withIndustryPublishers|industry-publisher/);
 const Identity=load('components/IndustryPublisherIdentity.tsx',{'next/link':({children,...props})=>React.createElement('a',props,children)}).default;
 const html=renderToStaticMarkup(React.createElement(Identity,{name:'User2',producerId:id,hasPhoto:true,language:'pt',header:true}));assert.match(html,/publisher-photo/);assert.match(html,/text-\[#f2c94c\]/);
});
