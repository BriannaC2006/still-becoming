export type Lang = 'zh' | 'en';
export type Section = 'home' | 'projects' | 'journal' | 'timeline' | 'lab' | 'learning' | 'about';
export const site = {
  title: '未完', englishTitle: 'Still Becoming',
  description: '记录个人成长、技术探索、产品开发与创意实验的公开个人空间。',
  // Only add verified personal information here after review.
  name: null, email: null, github: null,
};
export const labels = {
  zh: { home: '首页', projects: '项目', journal: '手记', timeline: '时间线', lab: '灵感花园', learning: '学习工坊', about: '关于' },
  en: { home: 'Home', projects: 'Projects', journal: 'Journal', timeline: 'Timeline', lab: 'Idea Garden', learning: 'Learning', about: 'About' },
};
export const sections: Section[] = ['home', 'projects', 'journal', 'timeline', 'lab', 'learning', 'about'];
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const withBase = (path: string) => `${base}/${path.replace(/^\//, '')}`;
export function routeFor(lang: Lang, section: Section = 'home', slug?: string) {
  return withBase([lang === 'en' ? 'en' : '', section === 'home' ? '' : section, slug || ''].filter(Boolean).join('/') + '/');
}
export const dateLabel = (date: Date, lang: Lang) => new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
  year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
}).format(date);
export const categoryLabel = (value: string, lang: Lang) => ({
  building: lang === 'zh' ? '开发' : 'Development',
  experiment: lang === 'zh' ? '实验' : 'Experiment',
  learning: lang === 'zh' ? '学习' : 'Learning',
  reflection: lang === 'zh' ? '感想' : 'Reflection',
}[value] || value);
export const statusLabel = (value: string, lang: Lang) => ({
  unknown: lang === 'zh' ? '状态待确认' : 'Status to confirm',
  completed: lang === 'zh' ? '已完成' : 'Completed',
  growing: lang === 'zh' ? '生长中' : 'Growing',
  seed: lang === 'zh' ? '种子' : 'Seed',
  resting: lang === 'zh' ? '暂歇' : 'Resting',
  experiment: lang === 'zh' ? '实验中' : 'Experiment',
}[value] || value);
export const momentLabel = (kind: string, lang: Lang) => ({
  project: lang === 'zh' ? '项目起点' : 'Project beginning',
  devlog: lang === 'zh' ? '开发日志' : 'Dev Log',
  journal: lang === 'zh' ? '个人手记' : 'Journal entry',
  milestone: lang === 'zh' ? '阶段节点' : 'Milestone',
  decision: lang === 'zh' ? '关键决定' : 'Decision',
  growth: lang === 'zh' ? '成长记录' : 'Growth',
}[kind] || kind);
