import type { APIRoute } from 'astro';
import { withBase } from '../lib/site';
export const GET: APIRoute = ({ site }) => {
  const configured = site && site.hostname !== 'example.com';
  return new Response(configured && !import.meta.env.DEV
    ? `User-agent: *\nAllow: /\nSitemap: ${new URL(withBase('sitemap-index.xml'), site)}\n`
    : 'User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
