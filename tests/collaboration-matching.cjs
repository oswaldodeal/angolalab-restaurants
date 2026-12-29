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
test('legacy agriculture collaboration rules remain strict',()=>{const request=parseCollaborationRequest('Agricultura','Procuro um projecto para colaborar em Huambo');assert.deepEqual(request,{sector:'agriculture',place:'Huambo'});assert.equal(parseCollaborationRequest('Agricultura','Procuro um projecto em Huambo'),null);assert.equal(parseCollaborationRequest('Agricultura','Procuro um projecto para colaborar'),null);assert.ok(matchesCollaborationProject(request,{title:'Agricultura em Huambo'}));assert.ok(!matchesCollaborationProject(request,{title:'Agricultura em Luanda'}));});
test('server publication gate accepts technology and project but excludes other kinds, private and business posts and own projects',()=>{const d=new DatabaseSync(':memory:');d.exec('CREATE TABLE fpp_posts(id TEXT,status TEXT,restaurant_id TEXT,post_type TEXT,extended_kind TEXT,kind_override TEXT,kind TEXT,user_id TEXT,title TEXT,body TEXT)');const ins=d.prepare('INSERT INTO fpp_posts VALUES (?,?,?,?,?,?,?,?,?,?)');for(const [id,status,business,type,legacy] of [['tech','published',null,'technology','idea'],['project','published',null,null,'project'],['private','pending',null,'technology','idea'],['business','published','rest','technology','idea'],['other','published',null,'finance','project']])ins.run(id,status,business,type,null,null,legacy,'author','Computadores',body);
const q=d.prepare('SELECT p.id FROM fpp_posts p WHERE '+collaborationPostWhere);assert.ok(q.get('tech'));assert.ok(q.get('project'));for(const id of ['private','business','other'])assert.equal(q.get(id),undefined);
d.exec("CREATE TABLE talent_projects(owner_id TEXT,status TEXT,kind TEXT,collaboration TEXT); INSERT INTO talent_projects VALUES ('author','published','project','general'),('other','published','project','general'),('private','pending','project','general'),('closed','published','project','none'),('employment','published','project','employment'),('hobby','published','hobby','general')");
const matches=d.prepare("SELECT owner_id FROM talent_projects WHERE status='published' AND kind IN ('project','research') AND collaboration IN ('general','research','university') AND EXISTS(SELECT 1 FROM fpp_posts p WHERE "+collaborationPostWhere+" AND p.user_id<>talent_projects.owner_id)").all('tech');
assert.deepEqual(matches.map(x=>x.owner_id),['other']);});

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
