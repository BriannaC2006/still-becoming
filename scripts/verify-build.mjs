import { containsPrivateMarker } from './private-marker.mjs';
import { entryImages } from '../src/lib/content-media.mjs';
import { readdir, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readContent, entryPath } from './content-source.mjs';
import { assertPublicText } from './public-text.mjs';
import { canPublish } from '../src/lib/publication.mjs';

const root = path.resolve('dist');
async function files(directory) {
  const children = await readdir(directory, { withFileTypes: true });
  const results = await Promise.all(children.map(child => child.isDirectory() ? files(path.join(directory, child.name)) : path.join(directory, child.name)));
  return results.flat();
}
const all = await files(root);
const fileSet = new Set(all);
const textFiles = all.filter(file => /\.(html|xml|js|json|txt)$/.test(file));
const home = await readFile(path.join(root, 'index.html'), 'utf8');
const canonical = home.match(/<link\s+rel="canonical"\s+href="([^"]+)"/);
assert.ok(canonical, 'Home canonical is missing');
const origin = new URL(canonical[1]);
const basePath = origin.pathname.replace(/\/$/, '');
const entries = await readContent();
const snapshots = await readContent({root:'published/content'});
const unpublished = entries.filter(entry => !canPublish(entry.data));
const publicTitles = new Set(snapshots.map(entry => entry.data.title));
const publicPaths = new Set(snapshots.map(entryPath));
const forbidden = ['PRIVATE_DRAFT_BODY_SENTINEL', 'UNREVIEWED_BODY_SENTINEL', ...unpublished.map(entry => entry.data.title).filter(title => !publicTitles.has(title))];
for (const file of textFiles) {
  const text = await readFile(file, 'utf8');
  for (const marker of forbidden) assert.ok(!containsPrivateMarker(text,marker), `${path.relative(root, file)} leaked ${marker}`);
  if (file.endsWith('.html')) {
    const visibleText=text.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<!--[^]*?-->/g,'').replace(/<[^>]+>/g,' ');
    try { assertPublicText(visibleText); } catch(error) { throw new Error(`${path.relative(root,file)}: ${error.message}`); }
    assert.ok(!/TO BE WRITTEN|Your current project|Your latest curiosity|A book on your desk|Awaiting your update|LOCAL REVIEW|本地写作提示/.test(visibleText), 'Editorial placeholders appeared in a public page.');
    for (const [, kind, attribute] of text.matchAll(/\b(href|src)="([^"]+)"/g)) {
      if (attribute.startsWith('#') || /^(mailto:|tel:|data:)/.test(attribute)) continue;
      const url = new URL(attribute.replaceAll('&amp;', '&'), canonical[1]);
      if (url.origin !== origin.origin) continue;
      const insideBase = !basePath || url.pathname === basePath || url.pathname.startsWith(`${basePath}/`);
      // Explicit absolute links to sibling GitHub Pages projects are external navigation.
      // Keep checking relative links and all local assets for base-path escapes.
      if (!insideBase && kind === 'href' && /^https?:\/\//i.test(attribute)) continue;
      assert.ok(insideBase, `Link escaped configured base: ${attribute}`);
      const relative = decodeURIComponent(url.pathname.slice(basePath.length)).replace(/^\//, '');
      const target = path.join(root, relative, url.pathname.endsWith('/') ? 'index.html' : '');
      assert.ok(fileSet.has(target), `Broken internal link in ${path.relative(root, file)}: ${attribute}`);
    }
  }
}
for (const expected of ['index.html','projects/index.html','journal/index.html','timeline/index.html','lab/index.html','about/index.html','en/index.html','en/projects/index.html','en/journal/index.html','en/timeline/index.html','en/lab/index.html','en/about/index.html','rss.xml','en/rss.xml','robots.txt','sitemap-index.xml','404.html']) {
  assert.ok(all.includes(path.join(root, expected)), `Missing ${expected}`);
}
for (const entry of unpublished) {
  if(!publicPaths.has(entryPath(entry))) assert.ok(!all.includes(path.join(root, entryPath(entry), 'index.html')), `Non-public route was built: ${entryPath(entry)}`);
}
const publicMedia = new Set(snapshots.flatMap(entry => entryImages(entry.data).map(image => image.src)));
for (const entry of unpublished) {
  for (const image of entryImages(entry.data)) {
    if (!publicMedia.has(image.src)) assert.ok(!all.includes(path.join(root, image.src)), `Unreviewed screenshot was built: ${image.src}`);
  }
}
console.log(`Verified ${textFiles.length} generated files: drafts, pending content, samples, and their routes are absent.`);
