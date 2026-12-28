// eleventyConfig.addPlugin(goodpart) adds {% goodpart "my-film" %} and copies the component to /goodpart/good-part.js
import { fileURLToPath } from 'node:url';
import { relative } from 'node:path';

const safe = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export default function goodpart(eleventyConfig, { base = '/goodpart' } = {}) {
  const file = relative(process.cwd(), fileURLToPath(new URL('../dist/good-part.min.js', import.meta.url)));
  eleventyConfig.addPassthroughCopy({ [file]: 'goodpart/good-part.js' });
  eleventyConfig.addShortcode('goodpart', (film, title = 'Watch the film') =>
    `<script type="module" src="${safe(base)}/good-part.js"></script>\n<good-part src="${safe(base)}/${safe(film)}/film.json"><a href="${safe(base)}/${safe(film)}/full.mp4">${safe(title)}</a></good-part>`);
}
