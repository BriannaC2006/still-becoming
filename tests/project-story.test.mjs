import {test} from 'node:test';
import assert from 'node:assert/strict';
import {splitProjectStory} from '../src/lib/project-story.mjs';
import {assertPublicSnapshot,assertPublicText} from '../scripts/public-text.mjs';
test('project story preserves narrative text and h3 while omitting editorial comments',()=>{
 const sections=splitProjectStory('<h2 id="x">故事的起点</h2><p>A real origin.</p><!-- TODO: overview --><h2>一路上的选择</h2><h3>A choice</h3><p>Evidence.</p><h2>现在的样子</h2><p>Actual work.</p>');
 assert.equal(sections.origin,'<p>A real origin.</p>');assert.match(sections.choices,/<h3>A choice/);assert.equal(sections.present,'<p>Actual work.</p>');
 assert.equal(splitProjectStory('<h2>A free-form project</h2><p>Legacy prose.</p>'),null);
 assert.throws(()=>splitProjectStory('<h2>故事的起点</h2><h2>故事的起点</h2>'),/Duplicate/);
});
test('public snapshots refuse internal metadata, paths, unfinished fields, and credentials',()=>{
 assert.doesNotThrow(()=>assertPublicSnapshot('projects',{title:'A test',links:[{label:'Public project',url:'https://example.org/work'}]},'Factual prose.'));
 assert.throws(()=>assertPublicSnapshot('projects',{privateNotes:'An internal note'},'Text.'),/unsupported metadata/);
 assert.throws(()=>assertPublicSnapshot('projects',{screenshots:[{src:'/media/projects/a/a.png',privateNotes:'Internal'}]},'Text.'),/nested metadata/);
 assert.throws(()=>assertPublicText('description: 待补充'),/placeholders/);
 assert.throws(()=>assertPublicText('https://localhost:4321/private'),/local-only/);
 assert.throws(()=>assertPublicSnapshot('projects',{links:[{url:'https://user:pass@example.com'}]},'Text.'),/credentials/);
});
