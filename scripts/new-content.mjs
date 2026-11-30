import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { parse, stringify } from 'yaml';
import { readContent } from './content-source.mjs';
import { isPartialDate, isExactDate } from '../src/lib/dates.mjs';

const types = { project:'projects', article:'journal', devlog:'journal', thought:'journal', retrospective:'journal', learning:'journal', moment:'timeline', idea:'lab' };
try {
  const { values, positionals } = parseArgs({ allowPositionals:true, options:{
    title:{type:'string'}, lang:{type:'string',default:'zh'}, date:{type:'string'}, project:{type:'string'}, kind:{type:'string'}, occurred:{type:'string'}, help:{type:'boolean',short:'h'},
  } });
  if (values.help) {
    console.log('npm run new -- <devlog|thought|retrospective|learning|project|article|moment|idea> <slug> --title "标题" [--lang zh|en] [--date YYYY-MM-DD] [--project project-id,...] [--occurred YYYY-MM-DD (devlog only)]');
    process.exit(0);
  }
  const [type, slug] = positionals;
  if (positionals.length !== 2 || !Object.hasOwn(types, type) || !/^[a-z0-9-]+$/.test(slug || '')) throw new Error('Choose a content type and a slug using lowercase letters, numbers, and hyphens. Run npm run new -- --help.');
  if (!['zh','en'].includes(values.lang)) throw new Error('--lang must be zh or en');
  if (values.occurred && (type !== 'devlog' || !isPartialDate(values.occurred))) throw new Error('--occurred is a real YYYY, YYYY-MM, or YYYY-MM-DD for Dev Logs only.');
  if (values.kind && (type !== 'moment' || !['milestone','decision','growth'].includes(values.kind))) throw new Error('--kind is only for moments: milestone, decision, growth');
  if (values.date && !(type === 'project' || type === 'moment' ? isPartialDate(values.date) : isExactDate(values.date))) throw new Error('Use a real date. Project / moment dates may use YYYY or YYYY-MM; article / idea dates need YYYY-MM-DD.');
  const entries = await readContent();
  const collection = types[type];
  if (entries.some(entry => entry.collection === collection && entry.data.lang === values.lang && (entry.data.slug === slug || entry.data.translationKey === slug))) throw new Error('This route or translation key already exists. Existing files were not changed.');
  const refs = values.project ? values.project.split(',').map(id => id.trim()) : [];
  if (refs.length && !['article','devlog','thought','retrospective','learning','moment','idea'].includes(type)) throw new Error('--project is for writing, ideas, and timeline moments');
  for (const id of refs) if (!entries.some(entry => entry.collection === 'projects' && entry.id === id)) throw new Error(`Unknown project reference: ${id}`);
  const template = await readFile(new URL(`../templates/${type}.md`, import.meta.url),'utf8');
  const match = template.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error('Invalid template');
  const data = parse(match[1]);
  Object.assign(data,{slug,translationKey:slug,lang:values.lang});
  if (values.occurred) data.occurred = values.occurred;
  if (values.title) data.title = values.title;
  if (values.date) data[type === 'project' ? 'started' : type === 'moment' ? 'occurred' : 'date'] = values.date;
  if (values.kind) data.kind = values.kind;
  if (refs.length) data.relatedProjects = [...new Set(refs)];
  const directory = `src/content/${collection}`;
  await mkdir(directory,{recursive:true});
  const file = `${directory}/${slug}-${values.lang}.md`;
  await writeFile(file, `---\n${stringify(data)}---\n${match[2]}`,{flag:'wx'});
  console.log(`Created ${file}\nLocal review is enabled. It remains an unpublished, pending draft. No date was inferred.\nFill in the text, then run npm run check.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
