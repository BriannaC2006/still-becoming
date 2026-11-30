import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,access,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {parse,stringify} from 'yaml';
import {ideaStageLabel,notebookSections} from '../src/lib/idea-garden.mjs';
import {containsPrivateMarker} from '../scripts/private-marker.mjs';
import {mediaFile} from '../src/lib/media-path.mjs';

test('idea notebooks omit blank chapters and preserve written thinking and original heading anchors',()=>{
 const sections=notebookSections('<!-- TODO: idea-review --><h2 id="source">灵感来源</h2><h2 id="concept">初步构想</h2><p>A factual idea fixture.</p><h2 id="experience">希望实现的体验</h2><!-- A local editorial comment --><h2 id="notes">后续思考记录</h2><h3>One observation</h3><p>Written by the author.</p>');
 assert.deepEqual(sections.map(section=>section.title),['初步构想','后续思考记录']);
 assert.equal(sections[0].anchor,'concept');assert.match(sections[1].html,/<h3>One observation/);
 assert.deepEqual(notebookSections('<h2>灵感来源</h2>\n<!-- TODO: source -->\n<h2>初步构想</h2>'),[]);
 assert.equal(notebookSections('<p>A free-form idea.</p>')[0].title,'');
 assert.deepEqual(['seed','exploring','prototype','project','shelved'].map(value=>ideaStageLabel(value)),['灵感','探索','原型','正式项目','暂时搁置']);
 assert.ok(mediaFile('/media/ideas/example/reference.png').endsWith('/content-media/ideas/example/reference.png'));
 assert.throws(()=>mediaFile('/media/ideas/../../secret.png'));
});

test('idea creation stays an undated pending manuscript and retains the exact supplied name',async()=>{
 const root=await mkdtemp(path.join(tmpdir(),'becoming-idea-new-'));
 try {
  const run=spawnSync(process.execPath,[path.resolve('scripts/new-content.mjs'),'idea','my-idea','--title','MiXeD Name 原始名称'],{cwd:root,encoding:'utf8'});
  assert.equal(run.status,0,run.stderr);
  const raw=await readFile(path.join(root,'src/content/lab/my-idea-zh.md'),'utf8');
  const data=parse(raw.match(/^---\n([\s\S]*?)\n---/)[1]);
  assert.equal(data.title,'MiXeD Name 原始名称');assert.equal(data.description,'');assert.equal(data.date,null);assert.equal(data.updated,null);
  assert.equal(data.kind,'idea');assert.equal(data.stage,'seed');assert.equal(data.reviewStatus,'pending');assert.equal(data.draft,true);
  for(const field of ['images','references','relatedIdeas','relatedProjects','relatedPosts'])assert.deepEqual(data[field],[]);
 }finally{await rm(root,{recursive:true,force:true});}
});

test('idea review rejects pending links and exports only explicitly reviewed reference media',async()=>{
 const root=await mkdtemp(path.join(tmpdir(),'becoming-idea-review-'));
 const run=()=>spawnSync(process.execPath,[path.resolve('scripts/approve-content.mjs'),'idea','idea-zh','--reviewed'],{cwd:root,encoding:'utf8'});
 try {
  const directory=path.join(root,'src/content/lab');await mkdir(directory,{recursive:true});
  const localImages=path.join(root,'content-media/ideas/fixture');await mkdir(localImages,{recursive:true});
  const pixel=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII=','base64');
  await writeFile(path.join(localImages,'selected.png'),pixel);await writeFile(path.join(localImages,'pending.png'),pixel);
  const image={src:'/media/ideas/fixture/selected.png',alt:'A fixture reference',width:1,height:1,privateNotes:'PRIVATE_IMAGE_NOTE'};
  const data={title:'An idea fixture',description:'',lang:'zh',slug:'idea',translationKey:'idea',kind:'idea',stage:'exploring',categories:['art-digital'],draft:true,reviewStatus:'pending',placeholder:false,localPreview:true,images:[image],references:[{label:'A public source',url:'https://example.org/reference',privateNotes:'PRIVATE_REFERENCE_NOTE'}],relatedIdeas:['other-zh']};
  const file=path.join(directory,'idea-zh.md');
  const save=()=>writeFile(file,`---\n${stringify(data)}---\n\n## 初步构想\n\nA verified fixture.\n`);
  await writeFile(path.join(directory,'other-zh.md'),`---\n${stringify({...data,title:'Pending fixture',slug:'other',translationKey:'other',images:[],relatedIdeas:[]})}---\n`);
  await save();assert.notEqual(run().status,0,'Unreviewed linked ideas must not leak through public references.');
  data.relatedIdeas=[];await save();const result=run();assert.equal(result.status,0,result.stderr);
  const snapshot=await readFile(path.join(root,'published/content/lab/idea-zh.md'),'utf8');
  assert.ok(!snapshot.includes('PRIVATE_IMAGE_NOTE'));assert.ok(!snapshot.includes('PRIVATE_REFERENCE_NOTE'));assert.match(snapshot,/reviewStatus: approved/);
  assert.deepEqual(await readFile(path.join(root,'published/media/ideas/fixture/selected.png')),pixel);
  await assert.rejects(access(path.join(root,'published/media/ideas/fixture/pending.png')));
  data.images=[];await save();assert.equal(run().status,0);
  await assert.rejects(access(path.join(root,'published/media/ideas/fixture/selected.png')));
 }finally{await rm(root,{recursive:true,force:true});}
});

test('short unpublished names are caught as tokens without matching fragments of public words',()=>{
 assert.equal(containsPrivateMarker('An IDEA heading','ID'),false);
 assert.equal(containsPrivateMarker('<h1>ID</h1>','ID'),true);
 assert.equal(containsPrivateMarker('我想记录ID这个念头','ID'),true);
 assert.equal(containsPrivateMarker('A word with punctuation: A+B','A+B'),true);
 assert.equal(containsPrivateMarker('一个真实名称','真实名称'),true);
});
