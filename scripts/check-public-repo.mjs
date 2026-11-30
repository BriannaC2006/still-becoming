import { entryImages } from '../src/lib/content-media.mjs';
import { assertPublicSnapshot } from './public-text.mjs';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { canPublish } from '../src/lib/publication.mjs';

export function protectedPath(file) {
  return /^(src\/content|content-media|private|archive|dist|\.astro|node_modules)(\/|$)/.test(file)
    || /(^|\/)\.env(?:\.|$)/.test(file)&&!file.endsWith('.env.example')
    || /(?:^|\/)(CONTENT-INBOX|SOURCES-LOCAL)\.md$/.test(file)
    || /\.(?:sqlite|sqlite3|db|pem|key)$/.test(file);
}
export function auditIndex(cwd=process.cwd()) {
  const git=(args)=>{const result=spawnSync('git',args,{cwd,encoding:'utf8',maxBuffer:32*1024*1024});if(result.status!==0)throw new Error('Unable to inspect this Git index safely.');return result.stdout;};
  const records=git(['ls-files','--stage','-z']).split('\0').filter(Boolean);
  const media=new Set();
  const files=records.map(record=>{const [meta,file]=record.split('\t');return {file,mode:meta.split(' ')[0]};});
  const entries=[];
  for(const {file,mode} of files) {
    if(protectedPath(file)) throw new Error(`Protected local file is staged: ${file}. Remove it from the index; keep the local file.`);
    if(mode==='120000'&&(file.startsWith('published/')||file.startsWith('public/'))) throw new Error(`Do not stage a symlink as a public asset: ${file}`);
    if(file.startsWith('published/content/')&&!file.endsWith('/.gitkeep')&&!/^published\/content\/(projects|journal|lab|timeline)\/[a-z0-9/-]+\.(md|mdx)$/.test(file))throw new Error(`Unsupported file in reviewed content: ${file}`);
    if(/^published\/content\/.+\.(md|mdx)$/.test(file)) {
      const raw=git(['show',`:${file}`]);
      const match=raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
      if(!match)throw new Error(`Missing public frontmatter: ${file}`);
      const data=parse(match[1]);
      assertPublicSnapshot(file.split('/')[2],data,raw.slice(match[0].length));
      if(!canPublish(data)||data.localPreview||raw.includes('<!-- TODO:')) throw new Error(`Unreviewed content is staged for a public repository: ${file}`);
      entries.push({file,data});
      for(const image of entryImages(data))media.add('published/'+image.src.replace(/^\/media\//,'media/'));
    }
  }
  for(const {file} of files) if(file.startsWith('published/media/')&&!file.endsWith('/.gitkeep')&&!media.has(file))throw new Error(`Public media has no reviewed project reference: ${file}`);
  for(const file of media)if(!files.some(item=>item.file===file))throw new Error(`A reviewed image is missing from the staged files: ${file}`);
  for(const entry of entries)for(const [field,collection]of [['relatedProjects','projects'],['relatedPosts','journal'],['relatedIdeas','lab'],['basedOn','journal']])for(const id of entry.data[field]||[]) {
    if(!entries.some(other=>other.file===`published/content/${collection}/${id}.md`||other.file===`published/content/${collection}/${id}.mdx`)) throw new Error(`A staged reference points to a non-public entry: ${entry.file}`);
  }
  return files.length;
}
export function auditHistory(cwd=process.cwd()) {
  // Codex keeps local tree snapshots in refs/codex; normal branch pushes do not send these.
  const refs=spawnSync('git',['for-each-ref','--format=%(objectname)','refs/heads','refs/tags'],{cwd,encoding:'utf8'});
  if(refs.status!==0)throw new Error('Unable to inspect publishable Git refs safely.');
  const objects=refs.stdout.trim().split(/\s+/).filter(Boolean);
  if(!objects.length)return;
  const result=spawnSync('git',['rev-list','--objects',...objects],{cwd,encoding:'utf8',maxBuffer:64*1024*1024});
  if(result.status!==0)throw new Error('Unable to inspect Git history safely.');
  for(const row of result.stdout.split('\n')) {
    const file=row.slice(row.indexOf(' ')+1);
    if(row.includes(' ')&&protectedPath(file))throw new Error(`Protected content exists in Git history: ${file}. Do not push this history; review it before publishing.`);
    if(/^published\/content\/.+\.(md|mdx)$/.test(file)) {
      const blob=spawnSync('git',['cat-file','blob',row.slice(0,row.indexOf(' '))],{cwd,encoding:'utf8',maxBuffer:16*1024*1024});
      const match=blob.stdout?.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
      if(blob.status===0&&match)assertPublicSnapshot(file.split('/')[2],parse(match[1]),blob.stdout.slice(match[0].length));
      if(blob.status!==0||!match||!canPublish(parse(match[1]))||blob.stdout.includes('<!-- TODO:'))throw new Error(`Unreviewed public content exists in Git history: ${file}. Do not push this history.`);
    }
  }
}
export function auditPushRefs(input) {
  for(const row of input.trim().split('\n').filter(Boolean)) {
    const [localRef,,remoteRef]=row.split(/\s+/);
    if(localRef==='(delete)')continue;
    if(!/^refs\/(heads|tags)\//.test(remoteRef||'') || !/^refs\/(heads|tags)\//.test(localRef||''))throw new Error('Only named branches and tags may be pushed. Local snapshots and internal refs must never be mirrored to a public repository.');
  }
}
if(process.argv[1]?.endsWith('check-public-repo.mjs')) {
  try {const count=auditIndex();if(process.argv.includes('--push'))auditPushRefs(readFileSync(0,'utf8'));if(process.argv.includes('--history'))auditHistory();console.log(`Public Git boundary passed (${count} indexed files${process.argv.includes('--history')?', branch/tag history checked':''}).`);}
  catch(error){console.error(error.message);process.exitCode=1;}
}
