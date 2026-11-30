import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import path from 'node:path';
import {parseArgs} from 'node:util';
import {fileURLToPath} from 'node:url';
import {stringify} from 'yaml';
import {readContent} from './content-source.mjs';
import {reflectionQuestions} from '../src/lib/writing-prompts.mjs';

export async function expandLog(id,slug,{root=process.cwd(),title}={}) {
  if(!/^[a-z0-9/-]+$/.test(id||'')||id.includes('..')||! /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug||''))throw new Error('Choose an existing log file ID and a new lowercase article slug.');
  const entries=await readContent({root:path.join(root,'src/content')});
  const log=entries.find(entry=>entry.collection==='journal'&&entry.id===id);
  if(!log||log.data.format!=='devlog')throw new Error('The source must be an existing Dev Log.');
  const lang=log.data.lang;
  if(entries.some(entry=>entry.collection==='journal'&&entry.data.lang===lang&&(entry.data.slug===slug||entry.data.translationKey===slug)))throw new Error('This article route or translation key already exists. Nothing was overwritten.');
  if(title!==undefined&&!title.trim())throw new Error('The article title must not be blank.');
  const file=`src/content/journal/${slug}-${lang}.md`;
  const target=path.join(root,file);
  const en=lang==='en';
  const data={title:title||log.data.title,description:log.data.description,lang,slug,translationKey:slug,date:null,draft:true,reviewStatus:'pending',placeholder:false,localPreview:true,category:'reflection',format:'thought',relatedProjects:log.data.relatedProjects||[],basedOn:[id]};
  // Preserve a separate factual starting point; do not manufacture an opinion.
  const facts=log.body.replace(/<!--[\s\S]*?-->/g,'').trim().replace(/^(#{1,5}) /gm,'#$1 ');
  const body=en
    ? `## A real starting point\n\n<!-- TODO: personal-context -->\n\n## Facts to draw from\n\n${facts}\n\n## My perspective\n\n<!-- TODO: personal-perspective -->\n\n## Looking back\n\n<!-- TODO: personal-conclusion -->`
    : `## 一个真实的起点\n\n<!-- TODO: personal-context -->\n\n## 可以回看的事实\n\n${facts}\n\n## 我的思考\n\n<!-- TODO: personal-perspective -->\n\n## 现在如何看\n\n<!-- TODO: personal-conclusion -->`;
  const registry=JSON.parse(await readFile(path.join(root,'private/imports/registry.json'),'utf8').catch(error=>{if(error.code==='ENOENT')return '{"items":{}}';throw error;}));
  const imported=Object.values(registry.items).find(item=>item.file===`src/content/journal/${id}.md`);
  const provenance=imported?.revisions?.findLast(item=>['imported','updated'].includes(item.status));
  const questions=reflectionQuestions({title:log.data.title,body:log.body,lang});
  const privateFile=path.join(root,`private/writing/${slug}-${lang}.json`);
  const sourceFile=path.join(root,`private/writing/${slug}-${lang}.source.md`);
  await mkdir(path.dirname(target),{recursive:true});await mkdir(path.dirname(privateFile),{recursive:true});
  const created=[];
  try {
    for(const [location,raw]of [
      [sourceFile,log.raw],
      [privateFile,JSON.stringify({sourceId:id,occurred:log.data.occurred??provenance?.occurred??null,origin:log.data.origin??provenance?.key?.split('/')[0]??null,provenance:provenance??null,questions},null,2)+'\n'],
      [target,`---\n${stringify(data)}---\n\n${body}\n`],
    ]){await writeFile(location,raw,{flag:'wx'});created.push(location);}
  }catch(error){for(const location of created)await rm(location,{force:true});throw error;}
  return {file,questions,source:id};
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===path.resolve(process.argv[1])) {
  try {
    const {values,positionals}=parseArgs({allowPositionals:true,options:{title:{type:'string'},help:{type:'boolean',short:'h'}}});
    if(values.help)console.log('npm run expand:log -- <devlog-file-id> <new-article-slug> [--title "标题"]\nCreates a separate pending personal article. Source log and published snapshots stay unchanged.');
    else {
      if(positionals.length!==2)throw new Error('Choose a source Dev Log and a new article slug.');
      const result=await expandLog(...positionals,{title:values.title});
      console.log(`Created ${result.file}\nSource preserved: ${result.source}\nWrite your perspective, review facts and public scope, then use the existing approval command. Nothing was published.`);
    }
  }catch(error){console.error(error.message);process.exitCode=1;}
}
