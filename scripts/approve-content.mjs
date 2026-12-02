import { entryImages } from '../src/lib/content-media.mjs';
import { readFile, writeFile, mkdir, cp, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { parse, stringify } from 'yaml';
import { assertPublicSnapshot } from './public-text.mjs';
import { readContent } from './content-source.mjs';
import { checkPublicContent } from './check-public-content.mjs';
import { mediaFile } from '../src/lib/media-path.mjs';

const collections = {project:'projects',article:'journal',moment:'timeline',idea:'lab'};
try {
  const {values,positionals} = parseArgs({allowPositionals:true,options:{reviewed:{type:'boolean'},help:{type:'boolean',short:'h'}}});
  if(values.help) {console.log('npm run approve -- <project|article|moment|idea> <file-id> --reviewed\nExports one explicitly reviewed public snapshot. Does not deploy or change the working draft.');process.exit(0);}
  if(!values.reviewed) throw new Error('Read the local preview and check text, images, dates, and public scope first. Then pass --reviewed to export the reviewed snapshot.');
  const [type,id]=positionals;
  if(positionals.length!==2 || !Object.hasOwn(collections,type) || !/^[a-z0-9/-]+$/.test(id||'') || id.includes('..')) throw new Error('Choose a valid content type and file ID.');
  const entries=await readContent();
  const entry=entries.find(item=>item.collection===collections[type]&&item.id===id);
  if(!entry) throw new Error('Working manuscript not found.');
  if(entry.data.placeholder || entry.body.includes('<!-- TODO:') || /^待(?:填写|补充)/.test(entry.data.title||'') || /^待(?:填写|补充)/.test(entry.data.description||'')) throw new Error('This manuscript still contains TODO sections or a placeholder title / description. Complete and review it before exporting.');
  if(type==='article'&&!entry.data.date) throw new Error('An article needs its real publication date.');
  const published=await readContent({root:'published/content'});
  for(const [field,collection] of [['relatedProjects','projects'],['relatedPosts','journal'],['relatedIdeas','lab']]) for(const ref of entry.data[field]||[]) {
    if(!published.some(item=>item.collection===collection&&item.id===ref) && !(entry.collection===collection&&entry.id===ref)) throw new Error(`First review and export the linked ${collection}/${ref}.`);
  }
  const common=['title','description','lang','slug','translationKey','date','updated','tags'];
  const fields={projects:['started','status','featured','order','coverLabel','tone','screenshots','links','stack','relatedPosts','milestones'],journal:['category','format','occurred','origin','basedOn','relatedProjects','showInJournal','sequence'],timeline:['occurred','kind','relatedProjects','relatedPosts'],lab:['kind','stage','categories','order','images','references','relatedIdeas','relatedProjects','relatedPosts','demo']};
  const data=Object.fromEntries([...common,...fields[entry.collection]].filter(key=>entry.data[key]!==undefined).map(key=>[key,entry.data[key]]));
  // A personal article may draw on a private log. Only link that log publicly after its own review.
  if(data.basedOn)data.basedOn=data.basedOn.filter(id=>published.some(item=>item.collection==='journal'&&item.id===id));
  Object.assign(data,{draft:false,reviewStatus:'approved',placeholder:false,localPreview:false});
  if(data.screenshots)data.screenshots=data.screenshots.map(image=>Object.fromEntries(['src','alt','width','height','caption'].filter(key=>image[key]!==undefined).map(key=>[key,image[key]])));
  if(data.images)data.images=data.images.map(image=>Object.fromEntries(['src','alt','width','height','caption'].filter(key=>image[key]!==undefined).map(key=>[key,image[key]])));
  if(data.references)data.references=data.references.map(item=>({label:item.label,url:item.url}));
  if(data.links)data.links=data.links.map(link=>({label:link.label,url:link.url}));
  if(data.milestones)data.milestones=data.milestones.map(node=>Object.fromEntries(['id','title','date','kind','summary'].filter(key=>node[key]!==undefined).map(key=>[key,node[key]])));
  const body=entry.body.replace(/<!--[\s\S]*?-->/g,'').trim();
  assertPublicSnapshot(entry.collection,data,body);
  const target=path.join('published/content',entry.collection,entry.file);
  const previous=await readFile(target).catch(error=>{if(error.code==='ENOENT')return null;throw error;});
  const newImages=[];
  const removedImages=new Map();
  try {
    for(const image of entryImages(data)) {
      const targetImage=mediaFile(image.src,true);
      await mkdir(path.dirname(targetImage),{recursive:true});
      const existing=await readFile(targetImage).catch(error=>{if(error.code==='ENOENT')return null;throw error;});
      const bytes=await readFile(mediaFile(image.src));
      if(existing && !existing.equals(bytes)) throw new Error('A reviewed image already uses this filename. Give the new image a new filename before review.');
      if(!existing) {await cp(mediaFile(image.src),targetImage,{errorOnExist:true,force:false});newImages.push(targetImage);}
    }
    await mkdir(path.dirname(target),{recursive:true});
    await writeFile(target+'.tmp',`---\n${stringify(data)}---\n\n${body}\n`,{flag:'wx'});
    await rename(target+'.tmp',target);
    if(previous) {
      const oldMatch=previous.toString().match(/^---\r?\n([\s\S]*?)\r?\n---/);
      const referenced=new Set((await readContent({root:'published/content'})).flatMap(item=>entryImages(item.data).map(image=>image.src)));
      for(const image of oldMatch ? entryImages(parse(oldMatch[1])) : []) if(!referenced.has(image.src)) {
        const file=mediaFile(image.src,true);removedImages.set(file,await readFile(file));await rm(file);
      }
    }
    await checkPublicContent();
  } catch(error) {
    if(previous) await writeFile(target,previous); else await rm(target,{force:true});
    await rm(target+'.tmp',{force:true});
    for(const image of newImages) await rm(image,{force:true});
    for(const [file,bytes]of removedImages)await writeFile(file,bytes);
    throw error;
  }
  console.log(`Reviewed snapshot exported: ${target}\nThe local manuscript is unchanged. Nothing was deployed. Run npm run build to review the production result.`);
} catch(error) {console.error(error.message);process.exitCode=1;}
