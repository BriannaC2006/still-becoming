import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { canPublish } from './publication.mjs';
import { routeFor, withBase, type Lang } from './site';

export async function feed(lang: Lang, site: URL | undefined) {
  const entries = await getCollection('journal', entry => canPublish(entry.data) && !!entry.data.date && entry.data.lang === lang);
  return rss({
    title: lang === 'zh' ? '未完 · 手记与开发日志' : 'Still becoming · Journal & Dev Logs',
    description: lang === 'zh' ? '构建、探索与慢慢生长的记录。' : 'Notes on building, exploring, and growing slowly.',
    site: new URL(withBase(''), site || new URL('https://example.com')),
    items: entries.sort((a, b) => b.data.date!.getTime() - a.data.date!.getTime()).map(entry => ({
      title: entry.data.title, description: entry.data.description, pubDate: entry.data.date,
      link: routeFor(lang, 'journal', entry.data.slug), categories: [entry.data.format==='devlog'?'Dev Log':'Journal',...entry.data.tags],
    })),
    customData: `<language>${lang === 'zh' ? 'zh-CN' : 'en'}</language>`,
  });
}
