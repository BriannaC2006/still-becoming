import { readFile } from 'node:fs/promises';
import type { APIRoute } from 'astro';
import { content } from './content';
import { entryImages } from './content-media.mjs';
import { mediaFile } from './media-path.mjs';

export async function mediaPaths(extension: string) {
  const { projects, lab } = await content();
  const sources = new Set([...projects,...lab].flatMap(entry => entryImages(entry.data).map(image => image.src)).filter(src => src.endsWith(`.${extension}`)));
  return [...sources].map(src => ({ params: { asset: src.slice('/media/'.length, -(extension.length + 1)) }, props: { src } }));
}
export const serveImage: APIRoute = async ({ props }) => {
  const src = props.src as string;
  const bytes = await readFile(mediaFile(src, process.env.SITE_LOCAL_PREVIEW !== '1'));
  const extension = src.split('.').pop()!;
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': extension === 'jpg' || extension === 'jpeg' ? 'image/jpeg' : `image/${extension}` } });
};
