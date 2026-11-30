import { entryImages } from '../src/lib/content-media.mjs';
import assert from 'node:assert/strict';
import { readContent, entryPath } from './content-source.mjs';
import { stat, realpath } from 'node:fs/promises';
import path from 'node:path';
import { mediaFile } from '../src/lib/media-path.mjs';
import { isPartialDate, isExactDate } from '../src/lib/dates.mjs';
import { canPublish } from '../src/lib/publication.mjs';
const entries = await readContent();
const routes = new Set();
const ids = new Set();
const translations = new Set();
for (const entry of entries) {
  const id = `${entry.collection}/${entry.id}`;
  assert.ok(!ids.has(id), `Duplicate collection ID: ${id}`);
  ids.add(id);
  const route = entryPath(entry);
  assert.ok(!routes.has(route), `Duplicate content route: ${route}`);
  routes.add(route);
  const key = `${entry.collection}/${entry.data.lang}/${entry.data.translationKey}`;
  assert.ok(!translations.has(key), `Duplicate translation key: ${key}`);
  translations.add(key);
  for (const field of ['started', 'occurred']) {
    if (entry.data[field]) assert.ok(isPartialDate(entry.data[field]), `Invalid ${field}: ${entry.file}`);
  }
  const nodeIds=new Set();
  for(const node of entry.data.milestones || []) {
    assert.ok(node.id && !nodeIds.has(node.id), `Milestone IDs must be unique: ${entry.file}`);
    nodeIds.add(node.id);
    if(node.date) assert.ok(isPartialDate(node.date), `Invalid milestone date: ${entry.file}`);
  }
  if (entry.data.date) assert.ok(isExactDate(entry.data.date), `Invalid date: ${entry.file}`);
  if (entry.collection === 'journal' && canPublish(entry.data)) assert.ok(entry.data.date, `Published article needs an actual date: ${entry.file}`);
  for (const screenshot of entryImages(entry.data)) {
    const file = mediaFile(screenshot.src);
    const realFile = await realpath(file);
    const root = await realpath('content-media');
    assert.ok(realFile.startsWith(root + path.sep), `Screenshot escaped content-media: ${screenshot.src}`);
    assert.ok((await stat(file)).isFile(), `Missing screenshot: ${screenshot.src}`);
    assert.ok(screenshot.alt?.trim(), `Screenshot needs alt text: ${entry.file}`);
  }
  for (const [field, collection] of [['relatedPosts','journal'],['relatedIdeas','lab'],['basedOn','journal'], ['relatedProjects','projects']]) {
    for (const reference of entry.data[field] || []) {
      assert.ok(entries.some(other => other.collection === collection && other.id === reference), `Broken ${field} reference in ${entry.file}: ${reference}`);
    }
  }
}
console.log(`Verified ${entries.length} content entries: unique routes, translation pairs, and valid references.`);
