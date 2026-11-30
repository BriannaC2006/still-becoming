import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { parse } from 'yaml';

export async function readContent({ root = 'src/content' } = {}) {
  const entries = [];
  async function walk(directory) {
    const children = await readdir(directory, { withFileTypes: true }).catch(error => { if (error.code === 'ENOENT') return []; throw error; });
    const nested = await Promise.all(children.map(child => child.isDirectory() ? walk(path.join(directory, child.name)) : [path.join(directory, child.name)]));
    return nested.flat();
  }
  for (const collection of ['projects', 'journal', 'lab', 'timeline']) {
    const directory = path.resolve(root, collection);
    for (const fullPath of await walk(directory)) {
      const file = path.relative(directory, fullPath).split(path.sep).join('/');
      if (!/\.(md|mdx)$/.test(file)) continue;
      const raw = await readFile(fullPath, 'utf8');
      const frontmatter = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
      if (!frontmatter) throw new Error(`Missing frontmatter: ${collection}/${file}`);
      entries.push({ collection, file, fullPath, raw, body: raw.slice(frontmatter[0].length), id: file.replace(/\.(md|mdx)$/, ''), data: parse(frontmatter[1]) });
    }
  }
  return entries;
}
export function entryPath(entry) {
  return [entry.data.lang === 'en' ? 'en' : '', entry.collection, entry.data.slug].filter(Boolean).join('/') + '/';
}
