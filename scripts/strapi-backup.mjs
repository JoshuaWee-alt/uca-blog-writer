// Full backup of posts as Strapi holds them (published + draft), with the cover file, BEFORE revising live posts.
// Usage: node scripts/strapi-backup.mjs <outDir> <legacyId>...
// Writes <outDir>/<id>-<slug>/<id>.strapi.json (both versions), <id>.live.html and the cover, plus index.json
// (taken-at time, slug, title, live updatedAt). Compare index.json with Strapi after a push to prove live did not move.
// Never prints credentials.
import fs from 'node:fs';
import path from 'node:path';
import { env } from '../lib/config.mjs';

const BASE = String(env.STRAPI_URL || '').replace(/\/$/, ''), TOKEN = env.STRAPI_API_KEY;
if (!BASE || !TOKEN) throw new Error('STRAPI_URL / STRAPI_API_KEY missing in .env (run scripts/doctor.mjs)');
const [out, ...ids] = process.argv.slice(2);
if (!out || !ids.length) { console.error('usage: node scripts/strapi-backup.mjs <outDir> <legacyId>...'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const get = async p => { const r = await fetch(BASE + p, { headers: { Authorization: `Bearer ${TOKEN}` } }); if (!r.ok) throw new Error(`${p.split('?')[0]} -> ${r.status}`); return r.json(); };
const index = [];
for (const id of ids) {
  const rec = { legacyId: Number(id) };
  for (const status of ['published', 'draft']) rec[status] = (await get(`/api/blog-posts?filters[legacyId][$eq]=${id}&status=${status}&populate=*`)).data?.[0] ?? null;
  const d = rec.published ?? rec.draft;
  if (!d) { console.log(`${id}: not found`); continue; }
  const dir = path.join(out, `${id}-${d.slug.slice(0, 60)}`); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${id}.strapi.json`), JSON.stringify(rec, null, 2));
  if (rec.published?.contentHtml) fs.writeFileSync(path.join(dir, `${id}.live.html`), rec.published.contentHtml);
  const cover = rec.published?.cover ?? rec.draft?.cover;
  if (cover?.url) { const u = cover.url.startsWith('http') ? cover.url : BASE + cover.url; const r = await fetch(u); if (r.ok) fs.writeFileSync(path.join(dir, cover.name ?? path.basename(u)), Buffer.from(await r.arrayBuffer())); }
  index.push({ id: Number(id), slug: d.slug, title: d.title, documentId: d.documentId, publishedAt: rec.published?.publishedAt, updatedAt: rec.published?.updatedAt, cover: cover?.name ?? null });
  console.log(`${id}: saved (${rec.published ? 'live' : 'draft only'}${cover?.name ? ', cover ' + cover.name : ''})`);
}
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify({ takenAt: new Date().toISOString(), posts: index }, null, 2));
console.log(`index -> ${path.join(out, 'index.json')}`);
