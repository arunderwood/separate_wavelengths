'use strict';

// Enforces the image rules in Readme.md, and gives post images the attributes that
// keep a page from jumping or over-fetching while it loads.

const fs = require('node:fs');
const { imageSize } = require('image-size');

const MAX_BYTES = 500_000;
const RASTER = /\.(avif|gif|jpe?g|png|webp)$/i;
const IMG = /<img\s[^>]*>/gi;

function dimensions(file) {
  try {
    return imageSize(fs.readFileSync(file));
  } catch (cause) {
    throw new Error(`Cannot read the image ${file}`, { cause });
  }
}

const assets = () => ['Asset', 'PostAsset'].flatMap(name => hexo.model(name).toArray());

// The site path an <img> tag points at, or undefined for remote and data: images.
function localPath(tag) {
  const src = tag.match(/\ssrc=["']([^"']+)["']/i)?.[1];
  if (!src) return;
  const url = new URL(src, hexo.config.url);
  if (url.origin !== new URL(hexo.config.url).origin) return;
  const path = decodeURIComponent(url.pathname);
  return path.startsWith(hexo.config.root) ? path.slice(hexo.config.root.length) : undefined;
}

// Priority 5 runs before Hexo splits the excerpt from the content at priority 10, so
// both get the attributes.
hexo.extend.filter.register('after_post_render', data => {
  const files = new Map(assets().map(asset => [asset.path.replaceAll('\\', '/'), asset.source]));
  let first = true;
  data.content = data.content.replace(IMG, tag => {
    const file = files.get(localPath(tag));
    if (!file || !RASTER.test(file) || !fs.existsSync(file)) return tag;
    let attributes = '';
    if (!/\s(width|height)=/i.test(tag)) {
      const { width, height } = dimensions(file);
      attributes += ` width="${width}" height="${height}"`;
    }
    // The first image is often on screen at once, where lazy loading would delay it.
    if (!first && !/\sloading=/i.test(tag)) attributes += ' loading="lazy"';
    first = false;
    return tag.replace(/\s*\/?>$/, `${attributes}>`);
  });
  return data;
}, 5);

// Reads the finished posts rather than hooking their rendering, because Hexo does not
// render an unchanged post again after one of its images is deleted.
hexo.extend.filter.register('after_generate', () => {
  const problems = [];

  for (const { source } of assets()) {
    if (!RASTER.test(source) || !fs.existsSync(source)) continue;
    const { size } = fs.statSync(source);
    if (size <= MAX_BYTES) continue;
    const file = source.slice(hexo.base_dir.length);
    problems.push(`${file} is ${Math.ceil(size / 1000)} KB; the limit is ${MAX_BYTES / 1000} KB. ` +
      `Shrink it from the original: make image IN=<original> OUT="${file}"`);
  }

  const routes = new Set(hexo.route.list());
  for (const name of ['posts', 'pages']) {
    hexo.locals.get(name).forEach(({ source, content }) => {
      for (const [tag] of (content ?? '').matchAll(IMG)) {
        const path = localPath(tag);
        if (path !== undefined && !routes.has(path)) problems.push(`${source} shows ${path}, which does not exist`);
      }
    });
  }

  if (problems.length) throw new Error(`Image check failed. See "Images" in Readme.md.\n- ${problems.join('\n- ')}`);
});
