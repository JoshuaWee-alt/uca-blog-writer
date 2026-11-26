/**
 * Export for posting: cover images (and, with captions-docx.py, a Word doc of captions).
 *   node <skill>/scripts/export.mjs covers <batchDir | id | slug>... [--to <folder>] [--dry]
 * A batch dir exports each draft's lossless cover PNG from covers/. An id or slug exports the cover Strapi holds
 * (published version first, else the draft), converted to a 1200x675 PNG. Works for any post, not only this session's.
 * Folder: --to, else UCA_EXPORT_DIR (.env), else the profile's exportDir. None set: stop and ask the user
 * (SKILL.md "Export"; their Downloads folder is the fallback). Names, so the right image is easy to pick:
 *   series post (meta.exportLabel "AI 3")  <label> <title>.png      Monday News  <D><Mon>_Image.png      else  <title>.png
 * Never overwrites a different file. Prints one line per post: id | title | slug | file (used for captions.md).
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { EXPORT_DIR, env, need } from '../lib/config.mjs';

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const toI = args.indexOf('--to');
const to = toI >= 0 ? args.splice(toI, 2)[1] : EXPORT_DIR;
const [cmd, ...targets] = args.filter((a) => a !== '--dry');
if (cmd !== 'covers' || !targets.length) throw new Error('usage: export.mjs covers <batchDir|id|slug>... [--to <folder>] [--dry]');
if (!to) { console.log('NO EXPORT FOLDER: ask the user where covers should go (suggest their Downloads folder), then re-run with --to "<folder>" and save it: profile.mjs set exportDir="<folder>"'); process.exit(2); }

const sharp = need('sharp');
const clean = (t) => t.replace(/\//g, '-').replace(/[:?"*<>|\\]/g, '').replace(/\s+/g, ' ').trim();
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fileName = (m) => {
  if (m.postType === 'monday_news') {
    const d = new Date(m.postDate), f = (o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', ...o }).format(d);
    return `${Number(f({ day: 'numeric' }))}${MON[Number(f({ month: 'numeric' })) - 1]}_Image.png`;
  }
  return `${m.exportLabel ? m.exportLabel.trim() + ' ' : ''}${clean(m.title)}.png`;
};

// Strapi (only when an id or slug is given)
const BASE = env.STRAPI_URL?.replace(/\/$/, ''), TOKEN = env.STRAPI_API_KEY ?? env.Strapi_API_Key;
async function strapiPost(key) {
  if (!BASE || !TOKEN) throw new Error('STRAPI_URL / STRAPI_API_KEY missing in .env');
  const field = /^\d+$/.test(key) ? 'legacyId' : 'slug';
  for (const status of ['published', 'draft']) {
    const r = await fetch(`${BASE}/api/blog-posts?filters[${field}][$eq]=${encodeURIComponent(key)}&status=${status}&populate[cover]=true`, { headers: { Authorization: `Bearer ${TOKEN}` } });
    const d = (await r.json()).data?.[0];
    if (d) return { ...d, live: status === 'published' };
  }
  return null;
}

const jobs = []; // { id, title, slug, src: Buffer|path, meta }
for (const t of targets) {
  if (fs.existsSync(t) && fs.statSync(t).isDirectory()) {
    const scan = (d, depth) => { for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) { if (depth < 2 && !/^(research|visuals|covers|checks|_|\.)/.test(f)) scan(p, depth + 1); continue; }
      const m = f.match(/^(\d+)\.meta\.json$/);
      if (m) {
        const meta = JSON.parse(fs.readFileSync(p, 'utf8').replace(/^﻿/, ''));
        if (!meta.cover?.source) { console.log(`${m[1]} SKIP no cover.source in meta (cover not replaced in this batch: export it by id instead)`); continue; }
        const png = path.resolve(d, meta.cover.source).replace(/\.(webp|jpe?g)$/i, '.png');
        jobs.push({ id: m[1], title: meta.title, slug: meta.slug, src: fs.existsSync(png) ? png : path.resolve(d, meta.cover.source), meta });
      }
    } };
    scan(t, 0);
  } else {
    const d = await strapiPost(t);
    if (!d) { console.log(`${t} NOT FOUND in Strapi`); continue; }
    if (!d.cover?.url) { console.log(`${d.legacyId} ${d.slug} has no cover in Strapi`); continue; }
    const url = d.cover.url.startsWith('http') ? d.cover.url : BASE + d.cover.url;
    const r = await fetch(url); if (!r.ok) { console.log(`${d.legacyId} cover download failed (${r.status})`); continue; }
    jobs.push({ id: String(d.legacyId), title: d.title, slug: d.slug, src: Buffer.from(await r.arrayBuffer()), meta: { title: d.title, postType: d.postType, postDate: d.postDate }, draft: !d.live });
  }
}

let problems = 0;
if (!dry) fs.mkdirSync(to, { recursive: true });
for (const j of jobs) {
  const buf = await sharp(j.src).resize(1200, 675, { fit: 'cover' }).png().toBuffer();
  const dest = path.join(to, fileName(j.meta));
  if (dest.length > 259) { console.log(`${j.id} PATH TOO LONG: ${dest}`); problems++; continue; }
  let note = '';
  if (fs.existsSync(dest)) {
    if (sha(fs.readFileSync(dest)) === sha(buf)) note = ' (already there)';
    else { console.log(`${j.id} EXISTS with different bytes, not overwritten: ${dest}`); problems++; continue; }
  } else if (!dry) fs.writeFileSync(dest, buf);
  console.log(`${j.id} | ${j.title} | ${j.slug}${j.draft ? ' (DRAFT: not live yet)' : ''} | ${dry ? '[dry] ' : ''}${dest}${note}`);
}
console.log(`\n${jobs.length} cover(s) -> ${to}${problems ? `, ${problems} needing attention` : ''}${dry ? ' (dry run)' : ''}`);
process.exitCode = problems ? 1 : 0;
