/**
 * Skill integrity check: every file path the skill's docs and scripts mention must exist, and nothing may point at
 * removed files. Run after editing the skill (and before committing).
 *   node <skill>/scripts/check-refs.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { SKILL } from '../lib/config.mjs';

const files = [];
const walk = (d) => { for (const f of fs.readdirSync(d)) {
  if (/^(node_modules|\.git|vendor)$/.test(f)) continue;
  const p = path.join(d, f);
  fs.statSync(p).isDirectory() ? walk(p) : /\.(md|json|mjs|mts|py|css|html)$/.test(f) && files.push(p);
} };
walk(SKILL);
const RE = /\b((?:references|scripts|templates|assets|lib)[\\/][\w.@\-\\/]+\.(?:md|json|mjs|mts|ts|py|css|html|pdf|png|jpg|webp))/g;
const STALE = /export-covers\.mjs|uca-blog-strapi|uca-news-blog-strapi|gdoc-(?:apply|edit|diff)|docs-api-quirks|scripts\/audit\.mjs/;
const missing = new Map(); let n = 0, stale = 0;
for (const f of files.filter((x) => !x.endsWith('check-refs.mjs'))) {
  const t = fs.readFileSync(f, 'utf8');
  for (const m of t.matchAll(RE)) {
    n++;
    const p = m[1].replace(/\\/g, '/');
    if (fs.existsSync(path.join(SKILL, p)) || fs.existsSync(path.join(path.dirname(f), p))) continue;
    (missing.get(p) ?? missing.set(p, new Set()).get(p)).add(path.relative(SKILL, f));
  }
  if (f !== path.join(SKILL, 'scripts', 'check-refs.mjs')) {
    const s = t.match(STALE); if (s) { stale++; console.log(`STALE  ${path.relative(SKILL, f)}: mentions ${s[0]}`); }
  }
}
for (const [p, w] of missing) console.log(`MISSING ${p}  <- ${[...w].join(', ')}`);
console.log(`${n} path mentions in ${files.length} files: ${missing.size} missing, ${stale} stale`);
process.exitCode = missing.size || stale ? 1 : 0;
