import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { parse } from 'yaml';

test('the content command creates undated drafts, validates references, and never overwrites existing files', async () => {
  const root = await mkdtemp(join(tmpdir(),'still-becoming-content-'));
  const script = fileURLToPath(new URL('../scripts/new-content.mjs',import.meta.url));
  const run = args => spawnSync(process.execPath,[script,...args],{cwd:root,encoding:'utf8'});
  try {
    for (const collection of ['projects','journal','lab','timeline']) await mkdir(join(root,'src/content',collection),{recursive:true});
    assert.equal(run(['project','test-project','--title','A real title']).status,0);
    const file = join(root,'src/content/projects/test-project-zh.md');
    const text = await readFile(file,'utf8');
    const data = parse(text.match(/^---\n([\s\S]*?)\n---/)[1]);
    assert.equal(data.started,null);
    assert.equal(data.draft,true);
    assert.equal(data.reviewStatus,'pending');
    assert.equal(data.localPreview,true);
    assert.equal(data.placeholder,false);
    assert.notEqual(run(['project','test-project','--title','Overwrite']).status,0);
    assert.equal(await readFile(file,'utf8'),text);
    assert.equal(run(['moment','real-decision','--kind','decision','--date','2024-02','--project','test-project-zh']).status,0);
    assert.notEqual(run(['article','bad-date','--date','2023-02-29']).status,0);
    assert.notEqual(run(['article','bad-ref','--project','missing']).status,0);
    assert.notEqual(run(['project','../escape']).status,0);
  } finally { await rm(root,{recursive:true,force:true}); }
});
