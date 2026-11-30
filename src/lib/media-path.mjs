import path from 'node:path';
export function mediaFile(src, published = false) {
  if (typeof src !== 'string' || !/^\/media\/(?:projects|ideas)\/[a-z0-9/-]+\.(png|jpe?g|webp|avif)$/.test(src)) throw new Error('Use /media/(projects|ideas)/<entry>/<image>.(png|jpg|webp|avif)');
  const root = path.resolve(published ? 'published/media' : 'content-media');
  const file = path.resolve(root, src.slice('/media/'.length));
  if (!file.startsWith(root + path.sep)) throw new Error('Media path escaped content-media');
  return file;
}
