import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {stringify} from 'yaml';
import {auditIndex,auditHistory,auditPushRefs} from '../scripts/check-public-repo.mjs';

test('Git checks staged bytes and refuses forced-add drafts, including historical copies',async()=>{
  const root=await mkdtemp(path.join(tmpdir(),'still-becoming-git-'));
  const git=args=>{const r=spawnSync('git',args,{cwd:root,encoding:'utf8'});assert.equal(r.status,0,r.stderr);return r;};
  try {
    git(['init','-q']);git(['config','user.name','Boundary test']);git(['config','user.email','test@example.invalid']);git(['config','commit.gpgsign','false']);
    await mkdir(path.join(root,'src/content/journal'),{recursive:true});
    await writeFile(path.join(root,'.gitignore'),'/src/content/\n');
    await writeFile(path.join(root,'src/content/journal/private.md'),'PRIVATE_WORKING_COPY');
    git(['add','-f','src/content/journal/private.md']);
    assert.throws(()=>auditIndex(root),/Protected local file/);
    // An ignored path remains forbidden even after a later deletion from HEAD.
    git(['commit','-qm','isolated test only']);git(['rm','-q','src/content/journal/private.md']);git(['commit','-qm','remove test file']);
    assert.throws(()=>auditHistory(root),/Git history/);
    await mkdir(path.join(root,'published/content/journal'),{recursive:true});
    const file=path.join(root,'published/content/journal/note.md');
    const data={title:'A test',description:'Test only',lang:'zh',slug:'note',translationKey:'note',draft:true,reviewStatus:'pending',placeholder:false};
    await writeFile(file,`---\n${stringify(data)}---\nReal test text.`);git(['add','published/content/journal/note.md']);
    data.draft=false;data.reviewStatus='approved';
    await writeFile(file,`---\n${stringify(data)}---\nReal test text.`);
    assert.throws(()=>auditIndex(root),/Unreviewed content/,'Working-tree approval must not hide pending staged content');
    git(['add','published/content/journal/note.md']);assert.doesNotThrow(()=>auditIndex(root));
  }finally{await rm(root,{recursive:true,force:true});}
});
test('internal app snapshots are never allowed in a public mirror push',()=>{
  assert.doesNotThrow(()=>auditPushRefs('refs/heads/main a refs/heads/main b\n'));
  assert.throws(()=>auditPushRefs('refs/codex/snapshot a refs/codex/snapshot b\n'),/internal refs/);
});

test('review export needs explicit review, keeps the working draft private, and strips private metadata',async()=>{
  const root=await mkdtemp(path.join(tmpdir(),'still-becoming-approval-'));
  const script=path.resolve('scripts/approve-content.mjs');
  const run=args=>spawnSync(process.execPath,[script,...args],{cwd:root,encoding:'utf8'});
  try {
    await mkdir(path.join(root,'src/content/projects'),{recursive:true});
    const data={title:'A verified test project',description:'Test only',lang:'zh',slug:'project',translationKey:'project',draft:true,reviewStatus:'pending',placeholder:false,localPreview:true,privateNotes:'PRIVATE_METADATA_SENTINEL'};
    const file=path.join(root,'src/content/projects/project-zh.md');
    const raw=`---\n${stringify(data)}---\n\n## Verified result\n\nA test fixture, not personal history.\n<!-- PRIVATE_COMMENT_SENTINEL -->\n`;
    await writeFile(file,raw);
    assert.notEqual(run(['project','project-zh']).status,0);
    assert.equal(run(['project','project-zh','--reviewed']).status,0);
    const snapshot=await readFile(path.join(root,'published/content/projects/project-zh.md'),'utf8');
    assert.ok(!snapshot.includes('PRIVATE_METADATA_SENTINEL'));
    assert.ok(!snapshot.includes('PRIVATE_COMMENT_SENTINEL'));
    assert.equal(await readFile(file,'utf8'),raw);
    await writeFile(file,raw.replace('A test fixture','UNREVIEWED_REVISION_SENTINEL'));
    assert.equal(await readFile(path.join(root,'published/content/projects/project-zh.md'),'utf8'),snapshot);
  }finally{await rm(root,{recursive:true,force:true});}
});
