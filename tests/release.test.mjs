import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, cp, symlink, mkdir, writeFile, readFile, access, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { stringify } from 'yaml';

test('a real static build keeps private media and records out of routes, timeline, backlinks, and RSS', {timeout:60000}, async () => {
  const root = await mkdtemp(path.join(tmpdir(),'still-becoming-release-'));
  const original = process.cwd();
  const astroPackage = JSON.parse(await readFile(path.join(original,'node_modules/astro/package.json'),'utf8'));
  const astroBin = path.resolve(original,'node_modules/astro',typeof astroPackage.bin === 'string' ? astroPackage.bin : astroPackage.bin.astro);
  const env = {...process.env, SITE_LOCAL_PREVIEW:'0', ASTRO_TELEMETRY_DISABLED:'1', SITE_URL:'https://example.github.io', BASE_PATH:'/garden'};
  async function entry(collection,id,data,body='## A verification record\n\nOnly an isolated test fixture.') {
    const location = data.draft ? 'src/content' : 'published/content';
    await mkdir(path.join(root,location,collection),{recursive:true});
    await writeFile(path.join(root,location,collection,`${id}.md`),`---\n${stringify(data)}---\n\n${body}\n`);
  }
  const common = {lang:'zh',translationKey:'release-fixture',draft:false,reviewStatus:'approved',placeholder:false,localPreview:false,tags:[]};
  try {
    for (const name of ['src','scripts','public','published','content-media','astro.config.mjs','tsconfig.json','package.json']) await cp(path.join(original,name),path.join(root,name),{recursive:true});
    await symlink(path.join(original,'node_modules'),path.join(root,'node_modules'),'dir');
    const imageDirectory = path.join(root,'content-media/projects/release-fixture');
    await mkdir(imageDirectory,{recursive:true});
    const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1cAAAAASUVORK5CYII=','base64');
    const publicImages=path.join(root,'published/media/projects/release-fixture');
    await mkdir(publicImages,{recursive:true});
    await writeFile(path.join(publicImages,'public.png'),pixel);
    await writeFile(path.join(imageDirectory,'private.png'),pixel);
    const screenshot = file => ({src:`/media/projects/release-fixture/${file}.png`,alt:'Verification image',width:1,height:1});
    await entry('projects','release-fixture',{...common,title:'RELEASE_PROJECT',description:'Public fixture',slug:'release-fixture',started:'2019',status:'growing',screenshots:[screenshot('public')],milestones:[{id:'important-node',title:'RELEASE_PROJECT_NODE',date:'2020-01',summary:'One source for the project page and Timeline.',kind:'milestone'},{id:'undated-record',title:'RELEASE_UNDATED_NODE',date:null,summary:'A record without an invented date.',kind:'decision'}]}, '## 故事的起点\n\nA real fixture origin.\n\n## 从想法到现实\n\nA verified process.\n\n## 一路上的选择\n\nA documented choice.\n\n## 我学到了什么\n\n## 现在的样子\n\nActual work.\n\n## 故事还在继续\n');
    await mkdir(path.join(root,'published/content/projects'),{recursive:true});
    await writeFile(path.join(root,'published/content/projects/english-fixture.mdx'),`---\n${stringify({...common,lang:'en',translationKey:'english-fixture',title:'ENGLISH_PROJECT',description:'MDX fixture',slug:'english-fixture',status:'unknown'})}---\n\n## Where the story began\n\nA <strong>verifiable</strong> starting point.\n\n## The work today\n\nA current fixture.\n`);
    await mkdir(path.join(root,'src/content/projects'),{recursive:true});
    await writeFile(path.join(root,'src/content/projects/release-fixture.md'),`---\n${stringify({...common,title:'UNEXPORTED_APPROVED_WORKING_COPY',description:'Must stay local',slug:'release-fixture',status:'growing'})}---\n\nUNREVIEWED_REVISION_SENTINEL`);
    await entry('projects','hidden-fixture',{...common,translationKey:'hidden-fixture',title:'HIDDEN_PROJECT',description:'Private fixture',slug:'hidden-fixture',draft:true,localPreview:true,status:'unknown',screenshots:[screenshot('private')]});
    await entry('journal','release-log',{...common,translationKey:'release-log',title:'RELEASE_DEVLOG',description:'Public factual development log',slug:'release-log',date:'2023-04-01',occurred:'2020-02',origin:'fixture-source',format:'devlog',category:'building',relatedProjects:['release-fixture']});
    await entry('journal','private-log',{...common,translationKey:'private-log',title:'HIDDEN_DEVLOG',description:'Private imported material',slug:'private-log',draft:true,localPreview:true,occurred:'2018-01',format:'devlog',category:'building',relatedProjects:['release-fixture']},'PRIVATE_WRITING_QUESTIONS_SENTINEL');
    await mkdir(path.join(root,'private/imports'),{recursive:true});
    // The production renderer must not attempt to read a local-only registry at all.
    await writeFile(path.join(root,'private/imports/registry.json'),'PRIVATE_PROVENANCE_SENTINEL invalid JSON');
    await entry('journal','release-fixture',{...common,title:'RELEASE_ARTICLE',description:'Public article',slug:'release-fixture',date:'2022-03-12',category:'reflection',basedOn:['release-log'],relatedProjects:['release-fixture']});
    await entry('timeline','release-fixture',{...common,title:'RELEASE_DECISION',description:'Public decision',slug:'release-fixture',occurred:'2020-05',kind:'decision',relatedProjects:['release-fixture'],relatedPosts:['release-fixture']});
    await entry('timeline','hidden-fixture',{...common,translationKey:'hidden-fixture',title:'HIDDEN_DECISION',description:'Private decision',slug:'hidden-fixture',occurred:'2021',kind:'growth',draft:true,localPreview:true,relatedProjects:['release-fixture']});
    const ideaImages=path.join(root,'published/media/ideas/release-fixture');
    const privateIdeaImages=path.join(root,'content-media/ideas/release-fixture');
    await mkdir(ideaImages,{recursive:true});await mkdir(privateIdeaImages,{recursive:true});
    await writeFile(path.join(ideaImages,'reviewed.png'),pixel);await writeFile(path.join(privateIdeaImages,'pending.png'),pixel);
    const idea={...common,kind:'idea',stage:'seed',description:'',categories:['art-digital'],images:[],references:[],relatedProjects:[],relatedPosts:[],relatedIdeas:[]};
    await entry('lab','release-idea',{...idea,title:'RELEASE_IDEA',slug:'release-idea',translationKey:'release-idea',stage:'exploring',images:[{src:'/media/ideas/release-fixture/reviewed.png',alt:'Reviewed idea reference fixture',width:1,height:1}],references:[{label:'Verified reference fixture',url:'https://example.org/reference'}],relatedIdeas:['idea-connection'],relatedProjects:['release-fixture'],relatedPosts:['release-fixture']},'## 灵感来源\n\n## 初步构想\n\nA real fixture concept.\n\n## 希望实现的体验\n\n## 后续思考记录\n');
    for(const stage of ['seed','prototype','project','shelved'])await entry('lab',`stage-${stage}`,{...idea,title:`RELEASE_IDEA_${stage}`,slug:`stage-${stage}`,translationKey:`stage-${stage}`,stage});
    await entry('lab','idea-connection',{...idea,title:'RELEASE_IDEA_CONNECTION',slug:'idea-connection',translationKey:'idea-connection'},'');
    await entry('lab','legacy-experiment',{...common,title:'RELEASE_EXPERIMENT',description:'Existing experiments remain available.',slug:'legacy-experiment',translationKey:'legacy-experiment',stage:'experiment'},'A legacy lab fixture.');
    await entry('lab','hidden-idea',{...idea,title:'HIDDEN_IDEA',slug:'hidden-idea',translationKey:'hidden-idea',draft:true,localPreview:true,images:[{src:'/media/ideas/release-fixture/pending.png',alt:'Pending idea reference fixture',width:1,height:1}]},'PRIVATE_IDEA_REFLECTION_SENTINEL');
    const build = spawnSync(process.execPath,[astroBin,'build'],{cwd:root,env,encoding:'utf8',timeout:45000});
    assert.equal(build.status,0,build.stdout+'\n'+build.stderr);
    const verify = spawnSync(process.execPath,[path.join(root,'scripts/verify-build.mjs')],{cwd:root,env,encoding:'utf8'});
    assert.equal(verify.status,0,verify.stdout+'\n'+verify.stderr);
    const timeline = await readFile(path.join(root,'dist/timeline/index.html'),'utf8');
    const project = await readFile(path.join(root,'dist/projects/release-fixture/log/index.html'),'utf8');
    const article = await readFile(path.join(root,'dist/journal/release-fixture/index.html'),'utf8');
    const decision = await readFile(path.join(root,'dist/timeline/release-fixture/index.html'),'utf8');
    const rss = await readFile(path.join(root,'dist/rss.xml'),'utf8');
    const lab=await readFile(path.join(root,'dist/lab/index.html'),'utf8');
    const ideaPage=await readFile(path.join(root,'dist/lab/release-idea/index.html'),'utf8');
    const connectedIdea=await readFile(path.join(root,'dist/lab/idea-connection/index.html'),'utf8');
    assert.match(lab,/IDEA GARDEN/);assert.match(lab,/RELEASE_IDEA/);assert.match(lab,/RELEASE_EXPERIMENT/);
    assert.match(ideaPage,/初步构想/);assert.ok(!ideaPage.includes('灵感来源'));assert.ok(!ideaPage.includes('希望实现的体验'));assert.ok(!ideaPage.includes('后续思考记录'));
    assert.match(ideaPage,/RELEASE_IDEA_CONNECTION/);assert.match(ideaPage,/RELEASE_PROJECT/);assert.match(ideaPage,/RELEASE_ARTICLE/);
    assert.match(connectedIdea,/RELEASE_IDEA/,'One-sided idea links supply a backlink without duplicate entry.');
    assert.deepEqual(await readFile(path.join(root,'dist/media/ideas/release-fixture/reviewed.png')),pixel);
    await assert.rejects(access(path.join(root,'dist/media/ideas/release-fixture/pending.png')));
    await assert.rejects(access(path.join(root,'dist/lab/hidden-idea/index.html')));
    for(const text of [lab,ideaPage,connectedIdea]){assert.ok(!text.includes('HIDDEN_IDEA'));assert.ok(!text.includes('PRIVATE_IDEA_REFLECTION_SENTINEL'));assert.ok(!text.includes('archive-missing'));}

    assert.match(timeline,/RELEASE_PROJECT/);
    assert.doesNotMatch(timeline,/RELEASE_ARTICLE/,'Journal essays remain on their own page, rather than duplicating in the timeline.');
    assert.doesNotMatch(timeline,/RELEASE_DEVLOG/,'Development logs stay with their project, rather than filling the timeline.');
    assert.doesNotMatch(timeline,/data-kind="devlog"/);
    const log=await readFile(path.join(root,'dist/journal/release-log/index.html'),'utf8');
    assert.match(log,/DEV LOG/);assert.match(log,/2020 年 2 月/);assert.match(log,/fixture-source/);
    assert.match(article,/RELEASE_DEVLOG/);assert.match(log,/RELEASE_ARTICLE/);
    const home=await readFile(path.join(root,'dist/index.html'),'utf8');
    assert.ok(!home.includes('RELEASE_DEVLOG'),'The personal Journal area must not present a Dev Log as a personal essay.');
    const index=await readFile(path.join(root,'dist/journal/index.html'),'utf8');
    assert.doesNotMatch(index,/RELEASE_DEVLOG|HIDDEN_DEVLOG/,'Unselected development logs must remain outside the Journal landing page.');
    assert.match(index,/elsewhere-jacaranda-prototype/,'Selected experiment must appear in Journal.');
    assert.match(index,/elsewhere-cafe-terrace-prototype/,'Selected painting experiment must appear in Journal.');
    assert.match(index,/data-format="journal"/);
    for(const text of [timeline,project,article,log,index,rss]) {
      assert.ok(!text.includes('HIDDEN_DEVLOG'));
      assert.ok(!text.includes('PRIVATE_WRITING_QUESTIONS_SENTINEL'));
      assert.ok(!text.includes('PRIVATE_PROVENANCE_SENTINEL'));
      assert.ok(!text.includes('writing-context'));
      assert.ok(!text.includes('private/imports'));
      assert.ok(!text.includes('值得再想一想'));
    }
    assert.match(timeline,/RELEASE_DECISION/);
    const branch = timeline.match(/<details class="project-branch"[^>]*>[\s\S]*?RELEASE_PROJECT_NODE[\s\S]*?<\/details>/)?.[0];
    assert.ok(branch, 'Public milestones appear in a collapsed project branch.');
    assert.match(branch, /#milestone-important-node/);
    assert.match(branch, /RELEASE_UNDATED_NODE/);
    assert.doesNotMatch(branch, /<details[^>]*\sopen(?:\s|=|>)/);
    assert.doesNotMatch(timeline.replace(/<details class="project-branch"[^>]*>[\s\S]*?<\/details>/g,''), /RELEASE_PROJECT_NODE|RELEASE_UNDATED_NODE/, 'Milestones do not become separate main timeline records.');
    assert.match(project,/id="milestone-important-node"/);
    assert.ok(timeline.indexOf('data-year="2019"')<timeline.indexOf('data-year="2020"'));
    assert.doesNotMatch(timeline,/data-year="2022"/,'Publishing a personal essay must not create a timeline event.');
    const chapterIds=[...project.matchAll(/class="story-chapter" id="(story-[^"]+)"/g)].map(match=>match[1]);
    assert.deepEqual(chapterIds,['story-origin','story-making','story-choices','story-present','story-continuing']);
    assert.ok(!project.includes('story-prompt'));
    assert.ok(!project.includes('archive-missing'));
    assert.ok(!project.includes('状态待确认'));
    const english=await readFile(path.join(root,'dist/en/projects/english-fixture/log/index.html'),'utf8');
    assert.match(english,/<strong>verifiable<\/strong>/);
    assert.match(english,/id="story-origin"/);
    assert.match(english,/id="story-present"/);
    assert.ok(!english.includes('Status to confirm'));
    assert.match(project,/RELEASE_ARTICLE/);
    assert.match(project,/RELEASE_DECISION/);
    assert.match(article,/RELEASE_PROJECT/);
    assert.match(decision,/RELEASE_ARTICLE/);
    assert.match(rss,/https:\/\/example.github.io\/garden\/journal\/release-fixture\//);
    assert.deepEqual(await readFile(path.join(root,'dist/media/projects/release-fixture/public.png')),pixel);
    await assert.rejects(access(path.join(root,'dist/media/projects/release-fixture/private.png')));
    for (const text of [timeline,project,article,decision,rss]) {
      assert.ok(!text.includes('HIDDEN_PROJECT'));
      assert.ok(!text.includes('HIDDEN_DECISION'));
      assert.ok(!text.includes('UNEXPORTED_APPROVED_WORKING_COPY'));
      assert.ok(!text.includes('UNREVIEWED_REVISION_SENTINEL'));
    }
  } finally { await rm(root,{recursive:true,force:true}); }
});
