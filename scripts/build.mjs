// 由唯一原始碼 skills/good-part/assets/good-part.js 產生 dist。不要手改 dist
import { readFileSync, writeFileSync } from 'node:fs';
import { minify } from 'terser';
const at = p => new URL('../' + p, import.meta.url), source = readFileSync(at('skills/good-part/assets/good-part.js'), 'utf8'), { version } = JSON.parse(readFileSync(at('package.json')));
if (!source.includes(`static version = '${version}'`)) throw Error(`元件內的版本號與 package.json 的 ${version} 不同，請先改成一致`);
const out = await minify(source, { module: true, compress: { passes: 2 }, format: { comments: false, preamble: `/* GoodPart ${version} */` } });
writeFileSync(at('dist/good-part.js'), source); writeFileSync(at('dist/good-part.min.js'), out.code + '\n');
console.log(`dist 已更新：${version}，壓縮版 ${(out.code.length / 1024).toFixed(0)} KB`);
