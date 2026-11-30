import { readFile } from 'node:fs/promises';
import type { Post } from './content';
import { reflectionQuestions } from './writing-prompts.mjs';

// Called only by the local dev renderer. Originals and private paths never enter snapshots.
export async function localWritingContext(post: Post) {
  if (!import.meta.env.DEV) return undefined;
  const read = async (file: string) => {
    try { return JSON.parse(await readFile(file, 'utf8')); }
    catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined; throw error; }
  };
  const expansion = await read(`private/writing/${post.id}.json`);
  if (expansion) return expansion;
  if (post.data.format !== 'devlog') return undefined;
  const registry = await read('private/imports/registry.json');
  const item = Object.values(registry?.items || {}).find((item: any) => item.file === `src/content/journal/${post.id}.md`) as any;
  const provenance = item?.revisions?.findLast((record: any) => ['imported', 'updated'].includes(record.status));
  return { origin: post.data.origin, occurred: post.data.occurred, provenance,
    questions: reflectionQuestions({title:post.data.title, body:post.body, lang:post.data.lang}) };
}
