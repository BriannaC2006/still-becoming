import { compareDates, dateKey } from './dates.mjs';

/** One occurrence per source entry; relationships supply context, not duplicates. */
export function timelineItems({ projects, journal, timeline }, lang) {
  const projectById = new Map(projects.map(project => [project.id, project]));
  return [
    ...projects.filter(entry => entry.data.lang === lang).map(entry => ({
      id: `projects/${entry.id}`, entry, section: 'projects', kind: 'project',
      when: dateKey(entry.data.started), projects: [entry.id],
    })),
    ...projects.filter(entry => entry.data.lang === lang).flatMap(entry => (entry.data.milestones || []).map(node => ({
      id: `projects/${entry.id}#${node.id}`, entry, section: 'projects', kind: node.kind || 'milestone',
      title: node.title, description: node.summary, anchor: `milestone-${node.id}`,
      when: dateKey(node.date), projects: [entry.id],
    }))),
    ...journal.filter(entry => entry.data.lang === lang).map(entry => ({
      id: `journal/${entry.id}`, entry, section: 'journal', kind: entry.data.format==='devlog'?'devlog':'journal', when: dateKey(entry.data.format==='devlog'?entry.data.occurred:entry.data.date),
      projects: [...new Set([...entry.data.relatedProjects.map(ref => ref.id), ...projects.filter(project => project.data.relatedPosts.some(ref => ref.id === entry.id)).map(project => project.id)])].filter(id => projectById.has(id)),
    })),
    ...timeline.filter(entry => entry.data.lang === lang).map(entry => ({
      id: `timeline/${entry.id}`, entry, section: 'timeline', kind: entry.data.kind, when: dateKey(entry.data.occurred),
      projects: entry.data.relatedProjects.map(ref => ref.id).filter(id => projectById.has(id)),
    })),
  ].sort((a, b) => compareDates(a.when, b.when) || a.id.localeCompare(b.id));
}
