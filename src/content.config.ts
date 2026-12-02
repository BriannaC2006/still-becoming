import { defineCollection, reference } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { isPartialDate, isExactDate } from './lib/dates.mjs';
import { canPublish } from './lib/publication.mjs';

const blank = (value: unknown) => value == null || value === '' ? undefined : value instanceof Date ? value.toISOString().slice(0, 10) : value;
const partialDate = z.preprocess(blank, z.string().refine(isPartialDate, 'Use YYYY, YYYY-MM, or a real YYYY-MM-DD').optional());
const day = z.preprocess(blank, z.string().refine(isExactDate, 'Use a real YYYY-MM-DD').transform(value => new Date(`${value}T00:00:00Z`)).optional());
const common = z.object({
  title: z.string().min(1), description: z.string(),
  lang: z.enum(['zh', 'en']), slug: z.string().regex(/^[a-z0-9-]+$/),
  translationKey: z.string(), date: day, updated: day,
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(true), reviewStatus: z.enum(['pending', 'approved']).default('pending'),
  placeholder: z.boolean().default(false), localPreview: z.boolean().default(false),
  source: z.object({ kind: z.enum(['manual', 'github', 'project-os']).default('manual'), externalId: z.string().optional(), url: z.url().optional() }).optional(),
});
// Development reads the local working copy. Production reads only reviewed snapshots.
const contentRoot = process.env.SITE_LOCAL_PREVIEW === '1' ? './src/content' : './published/content';
const loader = (name: string) => glob({ pattern: '**/*.{md,mdx}', base: `${contentRoot}/${name}`, generateId: ({ entry }) => entry.replace(/\.(md|mdx)$/, '') });
const projects = defineCollection({
  loader: loader('projects'),
  schema: common.extend({
    started: partialDate,
    status: z.enum(['unknown', 'seed', 'growing', 'resting', 'completed']).default('unknown'),
    featured: z.boolean().default(false), order: z.number().default(100),
    coverLabel: z.string().optional(), tone: z.enum(['paper', 'lilac', 'sage']).default('paper'),
    screenshots: z.array(z.object({
      src: z.string().regex(/^\/media\/projects\/[a-z0-9/-]+\.(png|jpe?g|webp|avif)$/),
      alt: z.string().min(1), width: z.number().int().positive(), height: z.number().int().positive(), caption: z.string().optional(),
    })).default([]),
    links: z.array(z.object({ label: z.string().min(1), url: z.url().refine(value => value.startsWith('https://'), 'Public project links must use HTTPS') })).default([]),
    stack: z.array(z.string()).default([]),
    milestones: z.array(z.object({
      id: z.string().regex(/^[a-z0-9-]+$/), title: z.string().min(1),
      date: partialDate, summary: z.string(), kind: z.enum(['milestone','decision','growth']).default('milestone'),
    })).default([]),
    relatedPosts: z.array(reference('journal')).default([]),
  }),
});
const journal = defineCollection({
  loader: loader('journal'),
  schema: common.extend({
    category: z.enum(['building', 'learning', 'reflection', 'experiment']),
    showInJournal: z.boolean().optional(),
    format: z.enum(['devlog', 'thought', 'retrospective', 'learning']).optional(),
    occurred: partialDate,
    sequence: z.number().int().nonnegative().optional(),
    origin: z.preprocess(blank, z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional()),
    basedOn: z.array(reference('journal')).default([]),
    relatedProjects: z.array(reference('projects')).default([]),
  }).superRefine((data, ctx) => {
    if (canPublish(data) && !data.date) ctx.addIssue({ code: 'custom', path: ['date'], message: 'A published article needs its real publication date.' });
  }),
});
const lab = defineCollection({
  loader: loader('lab'),
  schema: common.extend({
    kind: z.enum(['idea','experiment']).default('experiment'),
    stage: z.enum(['seed','exploring','prototype','project','shelved','experiment']).default('seed'),
    categories: z.array(z.enum(['art-digital','music-sensory','emotional-spaces','education-knowledge','personal-tools'])).default([]),
    order: z.number().default(100),
    images: z.array(z.object({
      src: z.string().regex(/^\/media\/ideas\/[a-z0-9/-]+\.(png|jpe?g|webp|avif)$/),
      alt: z.string().min(1), width: z.number().int().positive(), height: z.number().int().positive(), caption: z.string().optional(),
    })).default([]),
    references: z.array(z.object({label:z.string().min(1),url:z.url().refine(value=>value.startsWith('https://'),'Use a public HTTPS reference')})).default([]),
    relatedIdeas: z.array(reference('lab')).default([]),
    relatedProjects: z.array(reference('projects')).default([]),
    relatedPosts: z.array(reference('journal')).default([]),
    demo: z.enum(['type', 'connections']).optional(),
  }).superRefine((data,ctx)=>{
    if(data.kind==='idea'&&data.stage==='experiment')ctx.addIssue({code:'custom',path:['stage'],message:'Choose an Idea Garden stage: seed, exploring, prototype, project, shelved.'});
  }),
});
const timeline = defineCollection({
  loader: loader('timeline'),
  schema: common.extend({
    occurred: partialDate, kind: z.enum(['milestone', 'decision', 'growth']),
    relatedProjects: z.array(reference('projects')).default([]),
    relatedPosts: z.array(reference('journal')).default([]),
  }),
});
export const collections = { projects, journal, lab, timeline };
