import { mkdir, cp, access } from 'node:fs/promises';
import path from 'node:path';
import { readContent } from './content-source.mjs';

for (const collection of ['projects','journal','lab','timeline']) {
  await mkdir(`src/content/${collection}`,{recursive:true});
  await mkdir(`published/content/${collection}`,{recursive:true});
}
await mkdir('content-media/projects',{recursive:true});
await mkdir('published/media/projects',{recursive:true});
for (const entry of await readContent({root:'published/content'})) {
  const target = path.join('src/content',entry.collection,entry.file);
  try { await access(target); } catch {
    await mkdir(path.dirname(target),{recursive:true});
    await cp(entry.fullPath,target,{force:false,errorOnExist:true});
  }
}
// On a fresh checkout, restore reviewed media without overwriting local edits.
await cp('published/media','content-media',{recursive:true,force:false});
