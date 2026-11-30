import type { Project, Post, Moment } from './content';
import type { Lang } from './site';
export interface TimelineItem {
  id: string;
  entry: Project | Post | Moment;
  section: 'projects' | 'journal' | 'timeline';
  kind: 'project' | 'devlog' | 'journal' | 'milestone' | 'decision' | 'growth';
  when?: string;
  projects: string[];
  title?: string;
  description?: string;
  anchor?: string;
}
export function timelineItems(source: {projects: Project[]; journal: Post[]; timeline: Moment[]}, lang: Lang): TimelineItem[];
