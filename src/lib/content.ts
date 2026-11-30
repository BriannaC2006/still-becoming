import { getCollection, type CollectionEntry } from 'astro:content';
import { isVisible } from './publication.mjs';
import type { Lang } from './site';
import { compareDates } from './dates.mjs';
export type Project = CollectionEntry<'projects'>;
export type Post = CollectionEntry<'journal'>;
export type Experiment = CollectionEntry<'lab'>;
export type Moment = CollectionEntry<'timeline'>;
export type Entry = Project | Post | Experiment | Moment;
export async function content() {
  const [projects, journal, lab, timeline] = await Promise.all([
    getCollection('projects'), getCollection('journal'), getCollection('lab'), getCollection('timeline'),
  ]);
  const visible = <T extends Entry>(entries: T[]) => entries
    .filter((entry) => isVisible(entry.data, import.meta.env.DEV))
    .sort((a, b) => a.data.date && b.data.date ? compareDates(b.data.date, a.data.date) : compareDates(a.data.date, b.data.date));
  const writingDate=(post: Post)=>post.data.format==='devlog'?post.data.occurred:post.data.date;
  const writings=visible(journal).sort((a,b)=>writingDate(a)&&writingDate(b)?compareDates(writingDate(b),writingDate(a)):compareDates(writingDate(a),writingDate(b)));
  return { projects: visible(projects).sort((a, b) => a.data.order - b.data.order), journal: writings, lab: visible(lab), timeline: visible(timeline) };
}
export const inLanguage = <T extends Entry>(entries: T[], lang: Lang) => entries.filter(e => e.data.lang === lang);
export function postsFor(project: Project, posts: Post[]) {
  return posts.filter(post => project.data.relatedPosts.some(ref => ref.id === post.id)
    || post.data.relatedProjects.some(ref => ref.id === project.id));
}
export function projectsFor(post: Post, projects: Project[]) {
  return projects.filter(project => post.data.relatedProjects.some(ref => ref.id === project.id)
    || project.data.relatedPosts.some(ref => ref.id === post.id));
}
export function readingTime(entry: Entry, lang: Lang) {
  const body = entry.body || '';
  const chinese = (body.match(/[\u4e00-\u9fff]/g) || []).length;
  const words = body.replace(/[\u4e00-\u9fff]/g, '').split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(chinese / 350 + words / 220));
  return lang === 'zh' ? `${minutes} 分钟阅读` : `${minutes} min read`;
}
export const momentsFor = (project: Project, moments: Moment[]) => moments
  .filter(moment => moment.data.relatedProjects.some(ref => ref.id === project.id))
  .sort((a, b) => compareDates(a.data.occurred, b.data.occurred));
