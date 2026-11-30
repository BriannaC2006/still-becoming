import { entryImages } from '../src/lib/content-media.mjs';
import { assertPublicSnapshot } from './public-text.mjs';
import assert from 'node:assert/strict';
import { readdir, realpath } from 'node:fs/promises';
import path from 'node:path';
import { readContent } from './content-source.mjs';
import { canPublish } from '../src/lib/publication.mjs';
import { mediaFile } from '../src/lib/media-path.mjs';

export async function checkPublicContent() {
  const entries = await readContent({root:'published/content'});
  const media = new Set();
  for (const entry of entries) {
    assertPublicSnapshot(entry.collection,entry.data,entry.body);
    assert.ok(canPublish(entry.data), `Unreviewed public snapshot: ${entry.collection}/${entry.file}`);
    assert.ok(!entry.body.includes('<!-- TODO:'), `Unfinished section in public snapshot: ${entry.file}`);
    assert.ok(!entry.data.localPreview, `Public snapshots must not enable localPreview: ${entry.file}`);
    for (const [field,collection] of [['relatedProjects','projects'],['relatedPosts','journal'],['relatedIdeas','lab'],['basedOn','journal']]) {
      for (const id of entry.data[field] || []) assert.ok(entries.some(item => item.collection === collection && item.id === id), `Review the linked ${collection}/${id} before publishing ${entry.file}`);
    }
    for (const image of entryImages(entry.data)) {
      const file = await realpath(mediaFile(image.src,true));
      const root = await realpath('published/media');
      assert.ok(file.startsWith(root+path.sep),`Public image points outside its directory: ${image.src}`);
      media.add(file);
    }
  }
  async function walk(directory) {
    for (const child of await readdir(directory,{withFileTypes:true}).catch(error => {if(error.code === 'ENOENT')return [];throw error;})) {
      const file = path.join(directory,child.name);
      if (child.isDirectory()) await walk(file);
      else if (child.name !== '.gitkeep') assert.ok(media.has(await realpath(file)),`Unreviewed or orphaned public media: ${file}`);
    }
  }
  await walk('published/media');
  return entries.length;
}
if (process.argv[1]?.endsWith('check-public-content.mjs')) {
  try { console.log(`Verified ${await checkPublicContent()} reviewed public snapshots and their media.`); }
  catch(error) { console.error(error.message); process.exitCode=1; }
}
