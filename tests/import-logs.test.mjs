import {createHash} from 'node:crypto';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {parse,stringify} from 'yaml';
import {importLogs,parseLog} from '../scripts/import-logs.mjs';

const data={schema:'still-becoming/devlog-v1',origin:'fixture-source',id:'review-stage',project:'fixture-zh',lang:'zh',title:'A verifiable stage',summary:'An isolated test, not personal history.',occurred:'2024-03',tags:['test'],evidence:[{kind:'git',ref:'abcdef1234567'},{kind:'document',ref:'docs/PROGRESS.md'}]};
const raw=(body='## Actual change\n\nAn isolated test result.',fields={})=>`---\n${stringify({...data,...fields})}---\n\n${body}\n`;
async function fixture(run) {
 const root=await mkdtemp(path.join(tmpdir(),'becoming-import-'));
 try {
  await mkdir(path.join(root,'src/content/projects'),{recursive:true});
  await writeFile(path.join(root,'src/content/projects/fixture-zh.md'),`---\ntitle: Fixture\nslug: fixture\nlang: zh\n---\n`);
  const input=path.join(root,'source.md');await writeFile(input,raw());
  await run(root,input);
 } finally {await rm(root,{recursive:true,force:true});}
}
test('import is previewable, private, repeatable, and incremental with retained provenance',async()=>fixture(async(root,input)=>{
 const dry=await importLogs([input],{root,dryRun:true});assert.equal(dry[0].status,'would-imported');
 await assert.rejects(access(path.join(root,'private')));
 const result=await importLogs([input],{root});assert.equal(result[0].status,'imported');
 const file=path.join(root,result[0].file);const first=await readFile(file,'utf8');
 assert.match(first,/draft: true/);assert.match(first,/reviewStatus: pending/);assert.match(first,/date: null/);assert.match(first,/TODO: import-review/);
 assert.ok(!first.includes('abcdef1234567'));assert.match(first,/occurred: 2024-03/);assert.match(first,/origin: fixture-source/);assert.ok(!first.includes('PROGRESS.md'));
 const questions=await readFile(path.join(root,result[0].questions),'utf8');assert.match(questions,/A verifiable stage/);
 assert.match(questions,/有没有改变/);
 assert.equal((await importLogs([input],{root}))[0].status,'skipped');
 // Changing YAML key order does not create a new revision.
 const reversed=Object.fromEntries(Object.entries(data).reverse());
 await writeFile(input,`---\n${stringify(reversed)}---\n\n## Actual change\n\nAn isolated test result.\n`);
 assert.equal((await importLogs([input],{root}))[0].status,'skipped');
 await writeFile(input,(await readFile(input,'utf8')).replaceAll('\n','\r\n'));
 assert.equal((await importLogs([input],{root}))[0].status,'skipped');
 await writeFile(input,raw('## Actual change\n\nA second verified result.'));
 assert.equal((await importLogs([input],{root}))[0].status,'updated');
 assert.match(await readFile(file,'utf8'),/second verified/);
 const registry=JSON.parse(await readFile(path.join(root,'private/imports/registry.json'),'utf8'));
 const record=Object.values(registry.items)[0];assert.equal(record.revisions.length,2);
 assert.equal(record.revisions[0].occurred,'2024-03');assert.equal(record.revisions[0].evidence[0].ref,'abcdef1234567');
 assert.equal(record.revisions[0].sourceFile,input);
 await assert.rejects(access(path.join(root,'published')));
}));
test('human edits and published snapshots survive changed source revisions',async()=>fixture(async(root,input)=>{
 const [initial]=await importLogs([input],{root});const file=path.join(root,initial.file);
 const edited=(await readFile(file,'utf8')).replace('An isolated test result.','Human-authored reflection.');await writeFile(file,edited);
 await mkdir(path.join(root,'published/content/journal'),{recursive:true});
 const snapshot=path.join(root,'published/content/journal/approved.md');await writeFile(snapshot,'KEEP_APPROVED_SNAPSHOT');
 await writeFile(input,raw('## Actual change\n\nSource changed.'));
 const [conflict]=await importLogs([input],{root});assert.equal(conflict.status,'conflict');
 assert.equal(await readFile(file,'utf8'),edited);assert.match(await readFile(path.join(root,conflict.file),'utf8'),/Source changed/);
 assert.equal(await readFile(snapshot,'utf8'),'KEEP_APPROVED_SNAPSHOT');
 assert.equal((await importLogs([input],{root}))[0].status,'skipped');
 await writeFile(input,raw('## Actual change\n\nAnother change.'));assert.equal((await importLogs([input],{root}))[0].status,'conflict');
 assert.equal(await readFile(file,'utf8'),edited);
}));
test('deleted drafts are preserved as deletions; an incremental import retains a candidate',async()=>fixture(async(root,input)=>{
 const [initial]=await importLogs([input],{root});await rm(path.join(root,initial.file));
 await writeFile(input,raw('Another revision.'));const [result]=await importLogs([input],{root});assert.equal(result.status,'conflict');
 await assert.rejects(access(path.join(root,initial.file)));
}));
test('batch preflight refuses unknown projects, identity conflicts, unsafe data, or automatic approvals',async()=>fixture(async(root,input)=>{
 const second=path.join(root,'second.md');await writeFile(second,raw('A different revision.'));
 await assert.rejects(importLogs([input,second],{root}),/different revisions/);
 await assert.rejects(access(path.join(root,'src/content/journal')));
 await writeFile(second,raw('Real text.',{project:'unknown-zh'}));await assert.rejects(importLogs([input,second],{root}),/Unknown site project/);
 assert.throws(()=>parseLog(raw('Real text.',{reviewStatus:'approved'})),/Unknown log fields/);
 assert.throws(()=>parseLog(raw('Local file: /Users/example/secret.txt')),/private paths/);
 assert.throws(()=>parseLog(raw('## 内部开发备注\n\nAn internal report.')),/internal development/);
 assert.throws(()=>parseLog(raw('待填写结果')),/placeholders/);
 assert.throws(()=>parseLog(raw('<script>alert(1)</script>')),/without HTML/);
 assert.throws(()=>parseLog(raw('A credential: ghp_'+'x'.repeat(30))),/credential/);
}));

test('legacy imports gain occurrence metadata without new copies, and edited manuscripts remain untouched',async()=>fixture(async(root,input)=>{
 const [initial]=await importLogs([input],{root});const file=path.join(root,initial.file);
 const original=await readFile(file,'utf8');
 const legacy=original.replace(/^occurred:.*\n/m,'').replace(/^origin:.*\n/m,'');await writeFile(file,legacy);
 const registryFile=path.join(root,'private/imports/registry.json');
 const registry=JSON.parse(await readFile(registryFile,'utf8'));const record=Object.values(registry.items)[0];
 record.draftHash=createHash('sha256').update(legacy).digest('hex');
 const parsed=parseLog(await readFile(input,'utf8'));
 record.revisions[0].hash=createHash('sha256').update(`---\n${stringify(parsed.data)}---\n\n${parsed.body.trim()}\n`).digest('hex');
 await writeFile(registryFile,JSON.stringify(registry));
 assert.equal((await importLogs([input],{root}))[0].status,'refreshed');
 const enriched=await readFile(file,'utf8');
 const split=raw=>{const match=raw.match(/^---\n([\s\S]*?)\n---\n/);return {data:parse(match[1]),body:raw.slice(match[0].length)};};
 assert.deepEqual(split(enriched),split(original));
 const restored=JSON.parse(await readFile(registryFile,'utf8'));assert.equal(Object.values(restored.items)[0].revisions.length,1);
 // Deliberate editorial changes, even to optional metadata, are protected.
 const edited=legacy.replace('An isolated test result.','My own factual edits.');await writeFile(file,edited);
 assert.equal((await importLogs([input],{root}))[0].status,'skipped');
 assert.equal(await readFile(file,'utf8'),edited);
}));
