const assert=require('node:assert/strict');
const {test}=require('node:test');
const {DatabaseSync}=require('node:sqlite');
const {readFileSync}=require('node:fs');
const ts=require('typescript');
const code=ts.transpileModule(readFileSync(require('node:path').resolve(__dirname,'../lib/collaboration-matching.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const m={exports:{}};new Function('module','exports',code)(m,m.exports);
const {parseCollaborationPost,parseCollaborationRequest,matchesCollaborationProject,rankCollaborationProjects,collaborationRelevance,collaborationPostWhere}=m.exports;
const body='Estou a procura de um projetos que tem haver com computares. Pode ser rede de conputadores ou pogramação';
test('screenshot technology post recognises explicit project search without inventing a location',()=>{assert.deepEqual(parseCollaborationPost('technology','Computadores',body),{sector:'technology',place:null,topics:['networks','programming']});assert.deepEqual(parseCollaborationPost('project','Computadores',body),{sector:'technology',place:null,topics:['networks','programming']});assert.deepEqual(parseCollaborationPost('technology','Software','I am looking for a software project'),{sector:'technology',place:null,topics:['software']});});
test('reject ordinary technology posts, product/job requests, disallowed types and business posts',()=>{for(const b of ['Gosto de computadores e programação','Procuro comprar computadores para o meu projecto','Looking for a job in software projects','Não procuro projectos de programação','Procuro projectos de software em Luanda e Huambo'])assert.equal(parseCollaborationPost('technology','Computadores',b),null,b);assert.equal(parseCollaborationPost('finance','Computadores',body),null);assert.equal(parseCollaborationPost('technology','Computadores',body,'business'),null);});
test('technology projects match by subject; optional location applies only when given',()=>{const request=parseCollaborationPost('technology','Computadores',body);assert.ok(matchesCollaborationProject(request,{title:'Rede de computadores',description:'Projecto de laboratório em Luanda'}));assert.ok(matchesCollaborationProject(request,{title:'Software development',description:'Programming research'}));assert.ok(!matchesCollaborationProject(request,{title:'Agricultura em Luanda'}));const local=parseCollaborationRequest('Computadores','Procuro um projecto de programação em Huambo');assert.equal(local.place,'Huambo');assert.ok(matchesCollaborationProject(local,{title:'Programação em Huambo'}));assert.ok(!matchesCollaborationProject(local,{title:'Software em Luanda'}));});
test('agriculture project collaboration applies a location only when specified',()=>{const request=parseCollaborationRequest('Agricultura','Procuro um projecto para colaborar em Huambo');assert.deepEqual(request,{sector:'agriculture',place:'Huambo'});assert.equal(parseCollaborationRequest('Agricultura','Procuro um projecto em Huambo'),null);assert.deepEqual(parseCollaborationRequest('Agricultura','Procuro um projecto para colaborar'),{sector:'agriculture',place:null});assert.ok(matchesCollaborationProject(request,{title:'Agricultura em Huambo'}));assert.ok(!matchesCollaborationProject(request,{title:'Agricultura em Luanda'}));});
test('server publication gate accepts question, technology and project but excludes other kinds, private and business posts and own projects',()=>{const d=new DatabaseSync(':memory:');d.exec('CREATE TABLE fpp_posts(id TEXT,status TEXT,restaurant_id TEXT,post_type TEXT,extended_kind TEXT,kind_override TEXT,kind TEXT,user_id TEXT,title TEXT,body TEXT)');const ins=d.prepare('INSERT INTO fpp_posts VALUES (?,?,?,?,?,?,?,?,?,?)');for(const [id,status,business,type,legacy] of [['tech','published',null,'technology','idea'],['project','published',null,null,'project'],['question','published',null,null,'question'],['private-question','pending',null,null,'question'],['business-question','published','rest',null,'question'],['private','pending',null,'technology','idea'],['business','published','rest','technology','idea'],['other','published',null,'finance','project']])ins.run(id,status,business,type,null,null,legacy,'author','Computadores',body);
const q=d.prepare('SELECT p.id FROM fpp_posts p WHERE '+collaborationPostWhere);assert.ok(q.get('tech'));assert.ok(q.get('project'));assert.ok(q.get('question'));for(const id of ['private','business','other','private-question','business-question'])assert.equal(q.get(id),undefined);
d.exec("CREATE TABLE talent_projects(owner_id TEXT,status TEXT,kind TEXT,collaboration TEXT); INSERT INTO talent_projects VALUES ('author','published','project','general'),('other','published','project','general'),('private','pending','project','general'),('closed','published','project','none'),('employment','published','project','employment'),('hobby','published','hobby','general')");
const matches=d.prepare("SELECT owner_id FROM talent_projects WHERE status='published' AND kind IN ('project','research') AND collaboration IN ('general','research','university') AND EXISTS(SELECT 1 FROM fpp_posts p WHERE "+collaborationPostWhere+" AND p.user_id<>talent_projects.owner_id)");
for(const id of ['tech','question'])assert.deepEqual(matches.all(id).map(x=>x.owner_id),['other']);
for(const id of ['private-question','business-question'])assert.deepEqual(matches.all(id),[]);});

test('specific technology topics outrank generic sector and recent related projects',()=>{
 const request=parseCollaborationPost('technology','Computadores',body);
 const rows=[
  {id:'general',title:'Tecnologia',description:'Um projecto de tecnologia'},
  {id:'agri',title:'Tecnologia Agrícola',description:'usamos Python para programar todo o sistema'},
  {id:'software',title:'Desenvolvimento de Software',description:'Aplicação de gestão'},
  {id:'network',title:'Redes de Computadores',description:'Investigação em Luanda'},
  {id:'programming',title:'Programação',description:'Projecto de programação'},
  {id:'unrelated',title:'Agricultura',description:'Cultivo de milho'},
 ];
 const ranked=rankCollaborationProjects(request,rows);
 assert.deepEqual(ranked.map(x=>x.row.id),['programming','network','agri','software','general']);
 assert.deepEqual(ranked.map(x=>x.relevance.level),['direct','direct','related','related','general']);
 assert.deepEqual(ranked.find(x=>x.row.id==='network').relevance.topics,['networks']);
});
test('bilingual titles and reviewed translation, location gate and recency ties',()=>{
 const request=parseCollaborationPost('technology','Computadores',body);
 assert.deepEqual(parseCollaborationPost('technology','Networks','I am looking for a computer network project').topics,['networks']);
 const english={id:'en',title:'Computer networks',description:'Research project'};
 const reviewed={id:'tr',title:'Projecto de investigação',translated_title:'Computer networks',translated_description:'Research project'};
 assert.equal(collaborationRelevance(request,english).level,'direct');
 assert.equal(collaborationRelevance(request,reviewed).level,'direct');
 assert.deepEqual(rankCollaborationProjects(request,[reviewed,english]).map(x=>x.row.id),['tr','en']);
 const local=parseCollaborationRequest('Computadores','Procuro um projecto de redes de computadores em Luanda');
 assert.equal(collaborationRelevance(local,{title:'Redes de Computadores',description:'Huambo'}),null);
 assert.equal(collaborationRelevance(local,{title:'Redes de Computadores',description:'Luanda'}).level,'direct');
});

test('Ngola published agriculture question recognises collaboration without assuming a place',()=>{
 const text='Olá, amigo. Gostaria de colaborar na área da agricultura.';
 const req=parseCollaborationPost('question','Colaborar',text);
 assert.deepEqual(req,{sector:'agriculture',place:null});
 assert.deepEqual(parseCollaborationPost('question','Collaboration','I would like to collaborate in agriculture.'),req);
 assert.deepEqual(parseCollaborationPost('question','Colaborar','Gostaria de colaborar na área da agricultura em Huambo.'),{sector:'agriculture',place:'Huambo'});
 assert.equal(parseCollaborationPost('question','Colaborar',text,'restaurant'),null);
 assert.deepEqual(rankCollaborationProjects(req,[
   {id:'irrigation',title:'Sistema de Irrigação Agrícola no Huambo'},
   {id:'research',title:'Tecnologia Agrícola',description:'Investigation into farming.'},
   {id:'network',title:'Redes de Computadores',description:'Projecto de laboratório'},
 ]).map(x=>x.row.id),['irrigation','research']);
});
test('ordinary agricultural questions, ambiguous and commercial requests do not create collaboration matches',()=>{
 for(const body of ['Qual é o futuro da agricultura?','Gosto da colaboração na agricultura.','Não gostaria de colaborar na agricultura.','Gostaria de comprar produtos da agricultura.','Gostaria de colaborar na agricultura e na pesca.','Gostaria de colaborar na agricultura em Huambo e Luanda.','Gostaria de colaborar na agricultura e procuro emprego','Vendemos produtos da agricultura e queremos colaborar.'])assert.equal(parseCollaborationPost('question','Pergunta',body),null,body);
});
