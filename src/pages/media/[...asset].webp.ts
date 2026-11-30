import type { GetStaticPaths } from 'astro';
import { mediaPaths, serveImage } from '../../lib/media-endpoint';
export const getStaticPaths: GetStaticPaths = () => mediaPaths('webp');
export const GET = serveImage;
