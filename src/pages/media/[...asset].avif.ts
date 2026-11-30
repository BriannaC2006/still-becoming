import type { GetStaticPaths } from 'astro';
import { mediaPaths, serveImage } from '../../lib/media-endpoint';
export const getStaticPaths: GetStaticPaths = () => mediaPaths('avif');
export const GET = serveImage;
