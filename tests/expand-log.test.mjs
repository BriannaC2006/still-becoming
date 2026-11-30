import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {parse,stringify} from 'yaml';
import {importLogs} from '../scripts/import-logs.mjs';
import {expandLog} from '../scripts/expand-log.mjs';

async function setup(run) {
 const root=await mkdtemp(path.join(tmpdir(),'becoming-expand-'));
 try {
  await mkdir(path.join(root,'src/content/projects'),{recursive:true});
  const project={title:'Fixture project',description:'Test only',lang:'zh',slug:'project',translationKey:'project',draft:true,reviewStatus:'pending',placeholder:false};
  await writeFile(path.join(root,'src/content/projects/project-zh.md'),`---\n${stringify(project)}---\nReal fixture text.`);
  const data={schema:'still-becoming/devlog-v1',origin:'source-repo',id:'real-stage',project:'project-zh',lang:'zh',title:'Original factual log',summary:'Verifiable fixture changes.',occurred:'2023-06',evidence:[{kind:'git',ref:'abcdef1234'}]};
  const input=path.join(root,'log.md');await writeFile(input,`---\n${stringify(data)}---\n\n## 选择与验证\n\nA documented test result.\n`);
  const [imported]=await importLogs([input],{root});
  const source=path.basename(imported.file,'.md');
  await run({root,input,imported,source,project});
 }finally{await rm(root,{recursive:true,force:true});}
}
test('expansion keeps the original log, evidence and actual date, and creates only a pending article',async()=>setup(async({root,input,imported,source})=>{
 const original=await readFile(path.join(root,imported.file),'utf8');
 const expanded=await expandLog(source,'my-perspective',{root,title:'My own article'});
 const article=await readFile(path.join(root,expanded.file),'utf8');
 const match=article.match(/^---\n([\s\S]*?)\n---/);const data=parse(match[1]);
 assert.equal(data.format,'thought');assert.equal(data.draft,true);assert.equal(data.reviewStatus,'pending');assert.equal(data.date,null);assert.equal(data.occurred,undefined);assert.deepEqual(data.basedOn,[source]);
 assert.match(article,/TODO: personal-perspective/);assert.match(article,/documented test result/);
 assert.equal(await readFile(path.join(root,imported.file),'utf8'),original);
 assert.equal(await readFile(path.join(root,'private/writing/my-perspective-zh.source.md'),'utf8'),original);
 const notes=JSON.parse(await readFile(path.join(root,'private/writing/my-perspective-zh.json'),'utf8'));
 assert.equal(notes.occurred,'2023-06');assert.equal(notes.provenance.evidence[0].ref,'abcdef1234');assert.ok(notes.questions.length>=3);
 await assert.rejects(expandLog(source,'my-perspective',{root}),/already exists/);
 assert.equal((await importLogs([input],{root}))[0].status,'skipped');
 assert.equal(await readFile(path.join(root,expanded.file),'utf8'),article);
 await writeFile(input,(await readFile(input,'utf8')).replace('A documented test result.','An updated test result.'));
 await importLogs([input],{root});assert.equal(await readFile(path.join(root,expanded.file),'utf8'),article);
}));
test('explicit review of an expansion does not expose its private source or writing prompts',async()=>setup(async({root,source,project})=>{
 const result=await expandLog(source,'reviewed-perspective',{root,title:'Personal fixture article'});
 const target=path.join(root,result.file);
 let article=await readFile(target,'utf8');article=article.replace('date: null','date: 2024-01-15').replace(/<!--[\s\S]*?-->/g,'');await writeFile(target,article);
 await mkdir(path.join(root,'published/content/projects'),{recursive:true});
 await writeFile(path.join(root,'published/content/projects/project-zh.md'),`---\n${stringify({...project,draft:false,reviewStatus:'approved'})}---\nFactual project.`);
 const run=spawnSync(process.execPath,[path.resolve('scripts/approve-content.mjs'),'article','reviewed-perspective-zh','--reviewed'],{cwd:root,encoding:'utf8'});
 assert.equal(run.status,0,run.stderr);
 const snapshot=await readFile(path.join(root,'published/content/journal/reviewed-perspective-zh.md'),'utf8');
 assert.match(snapshot,/basedOn: \[\]/);assert.ok(!snapshot.includes(source));assert.ok(!snapshot.includes('abcdef1234'));assert.ok(!snapshot.includes('private/'));assert.ok(!snapshot.includes('questions'));
 assert.equal(await readFile(target,'utf8'),article);
}));
