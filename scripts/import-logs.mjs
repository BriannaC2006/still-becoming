import {readFile,writeFile,mkdir,rename,readdir,lstat,rm} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {parseArgs} from 'node:util';
import {parse,stringify} from 'yaml';
import {fileURLToPath} from 'node:url';
import {readContent} from './content-source.mjs';
import {isPartialDate} from '../src/lib/dates.mjs';
import {reflectionQuestions} from '../src/lib/writing-prompts.mjs';
import {assertPublicText} from './public-text.mjs';

const stable=value=>Array.isArray(value)?value.map(stable):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,stable(value[key])])):value;
const digest=value=>createHash('sha256').update(value).digest('hex');
const slug=value=>typeof value==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)&&value.length<=60;
const serialize=(data,body)=>`---\n${stringify(data)}---\n\n${body.trim()}\n`;
const readOptional=file=>readFile(file,'utf8').catch(error=>{if(error.code==='ENOENT')return null;throw error;});
async function atomic(file,raw) {
  await mkdir(path.dirname(file),{recursive:true});
  const temp=file+'.import-tmp';
  await writeFile(temp,raw,{flag:'wx'});
  try{await rename(temp,file);}finally{await rm(temp,{force:true});}
}
export function parseLog(raw) {
  const match=raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if(!match)throw new Error('A development log needs YAML frontmatter.');
  const data=parse(match[1]);
  const allowed=['schema','origin','id','project','lang','title','summary','occurred','tags','evidence'];
  if(!data||typeof data!=='object'||Object.keys(data).some(key=>!allowed.includes(key)))throw new Error('Unknown log fields. Use the devlog-v1 contract; publishing flags are never accepted.');
  if(data.schema!=='still-becoming/devlog-v1')throw new Error('Unsupported log schema.');
  if(!slug(data.origin)||!slug(data.id)||!slug(data.project)||!['zh','en'].includes(data.lang))throw new Error('Use stable lowercase origin / id / project slugs and zh or en.');
  for(const key of ['title','summary'])if(typeof data[key]!=='string'||!data[key].trim()||data[key].length>500)throw new Error(`A real ${key} is required.`);
  if(data.occurred!=null&&!isPartialDate(data.occurred))throw new Error('occurred must be a real YYYY, YYYY-MM, YYYY-MM-DD, or null.');
  if(data.tags!==undefined&&(!Array.isArray(data.tags)||data.tags.length>20||data.tags.some(tag=>typeof tag!=='string'||tag.length>60)))throw new Error('tags must be a short array of strings.');
  if(!Array.isArray(data.evidence)||!data.evidence.length||data.evidence.length>30)throw new Error('Keep at least one verifiable evidence reference.');
  for(const item of data.evidence) {
    if(!item||!['git','document'].includes(item.kind)||typeof item.ref!=='string'||Object.keys(item).some(key=>!['kind','ref'].includes(key)))throw new Error('Evidence supports kind and ref only.');
    if(item.kind==='git'&&!/^[a-f0-9]{7,40}$/.test(item.ref))throw new Error('Git evidence must be a commit hash.');
    if(item.kind==='document'&&(!/^[a-zA-Z0-9_./ -]+\.(md|txt|json)$/.test(item.ref)||path.isAbsolute(item.ref)||item.ref.split('/').includes('..')))throw new Error('Document evidence must be a relative source path, without traversal.');
  }
  const body=raw.slice(match[0].length).replace(/\r\n/g,'\n').trim();
  if(!body)throw new Error('Write public-facing factual material in the body.');
  if(/<\/?[a-z!][^>]*>/i.test(body))throw new Error('Incoming logs must use plain Markdown without HTML or editorial comments.');
  assertPublicText([data.title,data.summary,...data.tags||[],body].join('\n'));
  // No source paths, commit hashes, or event dates are injected into public prose.
  return {data,body};
}
function questionText(data,body) {
  return `# ${data.lang==='en'?'Questions for the author':'留给自己的问题'}\n\n`+reflectionQuestions({title:data.title,body,lang:data.lang}).map(question=>`- ${question}`).join('\n')+'\n';
}
async function inputFiles(inputs) {
  const files=[];
  async function walk(file) {
    const info=await lstat(file);
    if(info.isSymbolicLink())throw new Error('Log inputs must not be symbolic links.');
    if(info.isDirectory())for(const item of (await readdir(file)).sort())await walk(path.join(file,item));
    else if(file.endsWith('.md'))files.push(path.resolve(file));
    else if(inputs.includes(file))throw new Error('Log inputs must be Markdown files or directories.');
  }
  for(const input of inputs)await walk(input);
  if(!files.length)throw new Error('No Markdown logs found.');
  return [...new Set(files)].sort();
}
export async function importLogs(inputs,{root=process.cwd(),dryRun=false}={}) {
  const privateRoot=path.join(root,'private/imports');
  const lock=path.join(privateRoot,'.lock');
  if(!dryRun) {
    await mkdir(privateRoot,{recursive:true});
    try{await mkdir(lock);}catch(error){if(error.code==='EEXIST')throw new Error('Another import is running, or a prior import was interrupted. Verify it has stopped before removing private/imports/.lock.');throw error;}
  }
  try {
    const entries=await readContent({root:path.join(root,'src/content')});
    const registryFile=path.join(privateRoot,'registry.json');
    const registry=JSON.parse(await readOptional(registryFile)||'{"version":1,"items":{}}');
    if(registry.version!==1||!registry.items||typeof registry.items!=='object')throw new Error('Unsupported import registry.');
    // Validate the entire batch before writing any content.
    const batch=new Map();
    for(const file of await inputFiles(inputs)) {
      const raw=await readFile(file,'utf8');
      if(Buffer.byteLength(raw)>256*1024)throw new Error('A log must be under 256 KiB.');
      const {data,body}=parseLog(raw);
      if(!entries.some(entry=>entry.collection==='projects'&&entry.id===data.project))throw new Error(`Unknown site project: ${data.project}`);
      const key=`${data.origin}/${data.id}/${data.lang}`;
      const hash=digest(JSON.stringify(stable({data,body}))); // Stable across YAML key order and formatting.
      const legacyHash=digest(serialize(data,body));
      if(batch.has(key)&&batch.get(key).hash!==hash)throw new Error('Two different revisions of the same log are in this batch. Import one revision at a time.');
      batch.set(key,{file,raw,data,body,hash,legacyHash});
    }
    const results=[];
    for(const [key,log]of batch) {
      const {data,body,hash}=log;
      const token=digest(key).slice(0,16);
      const id=`import-${data.origin}-${data.id}-${data.lang}`;
      const filename=`src/content/journal/${id}.md`;
      const target=path.join(root,filename);
      const prior=registry.items[key];
      if(prior&&prior.project!==data.project)throw new Error('A stable log identity cannot change projects. Use a new id.');
      const seen=prior?.revisions?.find(revision=>revision.hash===hash||revision.fingerprint===hash||revision.hash===log.legacyHash);
      if(seen) {
        // Backfill metadata for untouched v1 drafts; human-authored text is never rewritten.
        const current=await readOptional(target);
        let refreshed=false;
        if(seen===prior.revisions.findLast(revision=>['imported','updated'].includes(revision.status))&&current!==null&&digest(current)===prior.draftHash) {
          const match=current.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
          const metadata=match&&parse(match[1]);
          if(metadata&&metadata.format==='devlog'&&(metadata.occurred===undefined||metadata.origin===undefined)) {
            const enriched=serialize({...metadata,occurred:metadata.occurred??data.occurred??null,origin:metadata.origin??data.origin},current.slice(match[0].length));
            refreshed=true;
            if(!dryRun){await atomic(target,enriched);prior.draftHash=digest(enriched);}
          }
        }
        const questions=`private/imports/revisions/${token}/${seen.hash}/questions.md`;
        if(!dryRun) {
          await mkdir(path.dirname(path.join(root,questions)),{recursive:true});
          await writeFile(path.join(root,questions),questionText(data,body),{flag:'wx'}).catch(error=>{if(error.code!=='EEXIST')throw error;});
          if(seen.fingerprint!==hash||refreshed){seen.fingerprint=hash;await atomic(registryFile,JSON.stringify(registry,null,2)+'\n');}
        }
        results.push({key,status:refreshed?(dryRun?'would-refresh':'refreshed'):'skipped',file:filename,questions});continue;
      }
      const manuscript=serialize({title:data.title,description:data.summary,lang:data.lang,slug:id,translationKey:`import-${data.origin}-${data.id}`,date:null,occurred:data.occurred??null,origin:data.origin,tags:data.tags||[],draft:true,reviewStatus:'pending',placeholder:false,localPreview:true,category:'building',format:'devlog',relatedProjects:[data.project]},body+'\n\n<!-- TODO: import-review -->');
      const current=await readOptional(target);
      // Any editorial change, approval, filename collision, or deletion preserves the human copy.
      const collision=entries.some(entry=>entry.collection==='journal'&&entry.fullPath!==target&&entry.data.lang===data.lang&&(entry.data.slug===id||entry.data.translationKey===`import-${data.origin}-${data.id}`));
      const conflict=collision||(!prior&&current!==null)||(prior&&(current===null||digest(current)!==prior.draftHash));
      const status=conflict?'conflict':prior?'updated':'imported';
      const revisionPath=`revisions/${token}/${hash}`;
      const questions=`private/imports/${revisionPath}/questions.md`;
      const reviewFile=conflict?`private/imports/${revisionPath}/candidate.md`:filename;
      if(!dryRun) {
        const directory=path.join(privateRoot,revisionPath);
        await mkdir(directory,{recursive:true});
        // Originals and provenance remain private; the blog receives only the reviewed-shape text.
        await writeFile(path.join(directory,'source.md'),log.raw);
        await writeFile(path.join(root,questions),questionText(data,body));
        await writeFile(path.join(directory,'candidate.md'),manuscript);
        const record={key,project:data.project,sourceFile:log.file,occurred:data.occurred??null,evidence:data.evidence,hash,status,receivedAt:new Date().toISOString(),file:reviewFile};
        await writeFile(path.join(directory,'provenance.json'),JSON.stringify(record,null,2)+'\n');
        if(!conflict)await atomic(target,manuscript);
        registry.items[key]={...(prior||{}),project:data.project,file:filename,draftHash:conflict?prior?.draftHash:digest(manuscript),revisions:[...prior?.revisions||[],record]};
        await atomic(registryFile,JSON.stringify(registry,null,2)+'\n');
      }
      results.push({key,status:dryRun?`would-${status}`:status,file:reviewFile,questions});
    }
    return results;
  } finally {if(!dryRun)await rm(lock,{recursive:true,force:true});}
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===path.resolve(process.argv[1])) {
  try {
    const {values,positionals}=parseArgs({allowPositionals:true,options:{'dry-run':{type:'boolean'},help:{type:'boolean',short:'h'}}});
    if(values.help)console.log('npm run import:logs -- <log.md|directory>... [--dry-run]\nImports local pending drafts only. Re-imports skip identical content; edited drafts are preserved with private revision candidates.');
    else {
      if(!positionals.length)throw new Error('Choose one or more local Markdown log files or directories.');
      for(const result of await importLogs(positionals,{dryRun:values['dry-run']}))console.log(`${result.status}: ${result.key} → ${result.file}\nQuestions: ${result.questions}`);
      console.log('No publication date was inferred. Nothing was approved, staged, or deployed.');
    }
  } catch(error){console.error(error.message);process.exitCode=1;}
}
