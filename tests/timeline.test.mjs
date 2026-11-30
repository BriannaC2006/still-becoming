import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isPartialDate, isExactDate, compareDates, preciseDateLabel } from '../src/lib/dates.mjs';
import { timelineItems } from '../src/lib/timeline.mjs';
import { mediaFile } from '../src/lib/media-path.mjs';

test('partial dates preserve precision and reject impossible dates', () => {
  for (const value of ['2020','2020-02','2020-02-29','2000-02-29']) assert.ok(isPartialDate(value));
  for (const value of [null, '', 'today', '2023-02-29', '2024-04-31', '2024-00', '0000', '2026-1-2']) assert.ok(!isPartialDate(value));
  assert.equal(isExactDate('2026-11'), false);
  assert.equal(preciseDateLabel('2020', 'zh'), '2020 年');
  assert.equal(preciseDateLabel('2020-02', 'en'), 'Feb 2020');
  assert.equal(preciseDateLabel(undefined, 'zh'), '日期待补充');
  assert.ok(compareDates(undefined, '2020') > 0);
});

test('timeline combines projects, journal, and cross-project moments without inventing dates or duplicating entries', () => {
  const project = (id, started, relatedPosts = []) => ({ id, data: { lang:'zh', started, relatedPosts:relatedPosts.map(id => ({id})) } });
  const projects = [project('a','2021',['article']),project('b',null)];
  const journal = [{id:'article',data:{lang:'zh',date:new Date('2022-03-12T00:00:00Z'),relatedProjects:[{id:'b'}]}}];
  const timeline = [{id:'decision',data:{lang:'zh',occurred:'2021-10',kind:'decision',relatedProjects:[{id:'a'},{id:'b'},{id:'hidden'}]}}];
  const items = timelineItems({projects,journal,timeline},'zh');
  assert.deepEqual(items.map(item => item.id), ['projects/a','timeline/decision','journal/article','projects/b']);
  assert.equal(items[3].when, undefined);
  assert.deepEqual(items[1].projects, ['a','b']);
  assert.deepEqual(new Set(items[2].projects), new Set(['a','b']));
  assert.equal(items.filter(item => item.id === 'timeline/decision').length,1);
  assert.deepEqual(timelineItems({projects,journal,timeline},'en'), []);
});

test('media paths cannot reference files outside the content media tree', () => {
  assert.ok(mediaFile('/media/projects/test/screen.webp').endsWith('/content-media/projects/test/screen.webp'));
  for (const value of ['/media/projects/../../secrets.png','/images/test.png','https://example.com/x.png','/media/projects/x.svg']) assert.throws(() => mediaFile(value));
});
test('project milestones enter the same Timeline once and link back to their project anchor',()=>{
  const entry={id:'project',data:{lang:'zh',relatedPosts:[],milestones:[{id:'turn',title:'A verified turning point',date:'2024-03',summary:'Test only',kind:'decision'}]}};
  const items=timelineItems({projects:[entry],journal:[],timeline:[]},'zh');
  const nodes=items.filter(item=>item.kind==='decision');
  assert.equal(nodes.length,1);assert.equal(nodes[0].when,'2024-03');assert.equal(nodes[0].anchor,'milestone-turn');
});

test('Dev Logs use the real occurrence date while personal articles use publication dates',()=>{
 const journal=[
  {id:'log',data:{lang:'zh',format:'devlog',occurred:'2020-02',date:new Date('2025-04-15T00:00:00Z'),relatedProjects:[]}},
  {id:'article',data:{lang:'zh',format:'thought',date:new Date('2022-03-12T00:00:00Z'),relatedProjects:[]}},
  {id:'undated-log',data:{lang:'zh',format:'devlog',date:new Date('2024-01-01T00:00:00Z'),relatedProjects:[]}},
 ];
 const items=timelineItems({projects:[],journal,timeline:[]},'zh');
 assert.deepEqual(items.map(item=>[item.id,item.kind,item.when]),[['journal/log','devlog','2020-02'],['journal/article','journal','2022-03-12'],['journal/undated-log','devlog',undefined]]);
});
