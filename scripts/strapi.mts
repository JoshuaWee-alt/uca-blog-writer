// Blog posts between a draft folder and Strapi (the live site reads PUBLISHED Strapi entries through the Worker).
// Run from anywhere (tsx comes from this skill's node_modules):
//   npx --prefix <skill> tsx <skill>/scripts/strapi.mts <command> ...      (SKILL.md calls this "SP")
//   next-id | list [regex] | pull <draftDir> <id|slug>... | push <draftDir|batchDir> [--dry] [--keep-media]
//   audit <id|slug>... | preview <id|slug>... [--live] | prune-media <draftDir> [name ...] [--dry] | publish <id>...
// push on an update also removes images the new draft no longer uses (backup first; kept while the live version uses them).
// A draft folder holds <id>.html + <id>.meta.json (id = Strapi legacyId). push writes DRAFTS only, never publishes,
// matches by legacyId (re-running updates), refuses to change an existing slug, uploads the cover and every local
// image the body links to (relative or absolute paths; legacy /wp-content/uploads/... only when UCA_WEB_REPO is set).
// publish <id>... publishes ONLY the named posts, and only when the editor has said so in the session.
// Reads STRAPI_URL / STRAPI_API_KEY / PREVIEW_SECRET from <skill>/.env and never prints them.
import fs from 'node:fs';
import path from 'node:path';
import { processContent, stripToc } from '../lib/content/process.ts';
// @ts-ignore plain JS modules from this skill
import { checkPost, loadBanned } from '../lib/rules.mjs';
// @ts-ignore
import { env as ENV, WEB_REPO } from '../lib/config.mjs';

const REPO: string = WEB_REPO;
const env: Record<string, string> = ENV;
const BASE: string = env.STRAPI_URL?.replace(/\/$/, ''), TOKEN: string = env.STRAPI_API_KEY ?? env.Strapi_API_Key;
if (!BASE || !TOKEN) throw new Error('STRAPI_URL / STRAPI_API_KEY missing in the skill .env (see ONBOARDING.md)');
const TOC = { enabled: true, headingLevels: [1, 2, 3, 4, 5, 6] };
const [cmd, ...rest] = process.argv.slice(2);
const dry = rest.includes('--dry');
const args = rest.filter((a) => !a.startsWith('--'));

async function api(method: string, p: string, body?: unknown, isForm = false): Promise<any> {
  const r = await fetch(BASE + p, { method, headers: { Authorization: `Bearer ${TOKEN}`, ...(isForm ? {} : { 'Content-Type': 'application/json' }) }, body: isForm ? (body as FormData) : body ? JSON.stringify(body) : undefined });
  const t = await r.text(); const j = t ? JSON.parse(t) : null;
  if (!r.ok) throw new Error(`${method} ${p.replace(/secret=[^&]+/, 'secret=…')} -> ${r.status} ${JSON.stringify(j?.error ?? j).slice(0, 400)}`);
  return j;
}
const POP = 'populate[cover]=true&populate[author]=true&populate[categories]=true&populate[tags]=true&populate[seo]=true&populate[faq]=true';
async function findPost(key: string, status = 'draft') {
  const field = /^\d+$/.test(key) ? 'legacyId' : 'slug';
  return (await api('GET', `/api/blog-posts?filters[${field}][$eq]=${encodeURIComponent(key)}&status=${status}&${POP}`)).data[0];
}
async function byLegacy(type: string, id: number) {
  const d = (await api('GET', `/api/${type}?filters[legacyId][$eq]=${id}`)).data[0];
  if (!d) throw new Error(`${type} with legacyId ${id} not in Strapi`);
  return d.documentId as string;
}
const strip = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, '’').replace(/\s+/g, ' ').trim();
const mimeOf = (f: string) => ({ '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.pdf': 'application/pdf' } as Record<string, string>)[path.extname(f).toLowerCase()] || 'application/octet-stream';

async function uploadFile(file: string, alt = ''): Promise<{ id: number; url: string } | null> {
  const name = path.basename(file);
  const ex = (await api('GET', `/api/upload/files?filters[name][$eq]=${encodeURIComponent(name)}`))[0];
  if (ex) return { id: ex.id, url: ex.url.startsWith('http') ? ex.url : BASE + ex.url };
  if (dry) { console.log(`  [dry] upload ${name}`); return { id: 0, url: `${BASE}/uploads/[dry]${name}` }; }
  const fd = new FormData();
  fd.append('files', new Blob([fs.readFileSync(file)], { type: mimeOf(file) }), name);
  fd.append('fileInfo', JSON.stringify({ name, alternativeText: alt, caption: '' }));
  const f = (await api('POST', '/api/upload', fd, true))[0];
  console.log(`  uploaded ${name}`);
  return { id: f.id, url: f.url.startsWith('http') ? f.url : BASE + f.url };
}

// image refs inside the body: src, href, data-full, srcset entries
const REF = /(\b(?:src|href|data-full)=")([^"]+)"|(\bsrcset=")([^"]+)"/g;
function localFile(ref: string, dir: string): string | null {
  if (/^https?:\/\/cms\.unitedconsulting\.asia\//.test(ref) || /^(mailto:|tel:|#)/.test(ref)) return null;
  const m = ref.match(/^(?:https?:\/\/(?:www\.)?unitedconsulting\.asia)?(\/wp-content\/uploads\/[^?#]+)$/);
  if (m) { if (!REPO) return null; const f = path.join(REPO, 'public', decodeURIComponent(m[1])); return fs.existsSync(f) ? f : null; }
  if (/^[a-z]+:\/\//i.test(ref) && !/^file:/i.test(ref)) return null;
  const p = ref.replace(/^file:\/\/\/?/i, '');
  if (!/\.(webp|png|jpe?g|gif|svg|pdf)$/i.test(p)) return null;
  const f = path.isAbsolute(p) ? p : path.resolve(dir, p);
  return fs.existsSync(f) ? f : null;
}
async function localiseBody(html: string, dir: string) {
  const missing: string[] = []; const map = new Map<string, string>();
  const refs = new Set<string>();
  for (const m of html.matchAll(REF)) {
    if (m[2]) refs.add(m[2]);
    else m[4].split(',').map((s) => s.trim().split(/\s+/)[0]).filter(Boolean).forEach((u) => refs.add(u));
  }
  for (const r of refs) {
    const f = localFile(r, dir);
    if (f) { const u = await uploadFile(f); if (u) map.set(r, u.url); }
    else if (/^(?:https?:\/\/(?:www\.)?unitedconsulting\.asia)?\/wp-content\/uploads\//.test(r) || (/\.(webp|png|jpe?g|gif|svg|pdf)$/i.test(r) && !/^[a-z]+:\/\//i.test(r.replace(/^file:/i, '')))) missing.push(r);
  }
  const out = html.replace(REF, (whole, a, v, b, set) => a ? `${a}${map.get(v) ?? v}"` : `${b}${set.split(',').map((s: string) => { const [u, ...w] = s.trim().split(/\s+/); return [map.get(u) ?? u, ...w].join(' '); }).join(', ')}"`);
  return { html: out, uploaded: map.size, missing };
}

// ---- replaced-media cleanup (editor, 20 Nov 2026): when a refreshed image replaces an old one, the old upload is
// removed from the media library, unless the PUBLISHED version still uses it (that copy is the rollback until the new
// version goes live; it is listed in <draftDir>/_replaced-media/pending.json and `prune-media <draftDir>` clears it
// later). Every file is downloaded to <draftDir>/_replaced-media/ before deletion, and nothing is deleted while any
// blog post (draft or live) or job still references it.
const UP = /(?:https?:\/\/cms\.unitedconsulting\.asia)?(\/uploads\/[^"'\s?#)]+)/g;
const mediaRefs = (entry: any) => {
  const s = new Set<string>();
  if (!entry) return s;
  for (const m of (entry.contentHtml ?? '').matchAll(UP)) s.add(m[1]);
  const c = entry.cover?.url; if (c) s.add(c.replace(/^https?:\/\/[^/]+/, ''));
  return s;
};
let corpus: string | null = null;
async function allContent() {
  if (corpus !== null) return corpus;
  const parts: string[] = [];
  for (const type of ['blog-posts', 'jobs']) for (const status of ['draft', 'published']) for (let p = 1; ; p++) {
    const j = await api('GET', `/api/${type}?status=${status}&populate=*&pagination[pageSize]=100&pagination[page]=${p}`);
    for (const d of j.data) parts.push(JSON.stringify(d));
    if (p >= j.meta.pagination.pageCount) break;
  }
  return (corpus = parts.join('\n'));
}
async function deleteMedia(urlPath: string, dir: string) {
  const f = (await api('GET', `/api/upload/files?filters[url][$eq]=${encodeURIComponent(urlPath)}`))[0];
  if (!f) { console.log(`  media ${urlPath}: not in the library (already gone)`); return true; }
  if ((await allContent()).includes(urlPath)) { console.log(`  media ${f.name}: still used by a post or job, kept`); return false; }
  const bdir = path.join(dir, '_replaced-media'); fs.mkdirSync(bdir, { recursive: true });
  if (dry) { console.log(`  [dry] would back up and delete ${f.name}`); return true; }
  const r = await fetch(BASE + f.url); if (!r.ok) throw new Error(`backup download failed for ${f.name}: ${r.status}`);
  fs.writeFileSync(path.join(bdir, f.name), Buffer.from(await r.arrayBuffer()));
  await api('DELETE', `/api/upload/files/${f.id}`);
  console.log(`  media ${f.name}: backed up to _replaced-media/ and deleted from the library`);
  return true;
}
const pendingFile = (dir: string) => path.join(dir, '_replaced-media', 'pending.json');
function addPending(dir: string, urls: string[]) {
  const f = pendingFile(dir); fs.mkdirSync(path.dirname(f), { recursive: true });
  const cur: string[] = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
  fs.writeFileSync(f, JSON.stringify([...new Set([...cur, ...urls])], null, 2) + '\n');
}

function drafts(root: string) {
  const out: { dir: string; id: number }[] = [];
  const scan = (d: string, depth: number) => {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) { if (depth < 2 && !/^(research|visuals|covers|_|\.)/.test(f)) scan(p, depth + 1); continue; }
      const m = f.match(/^(\d+)\.meta\.json$/);
      if (m && fs.existsSync(path.join(d, `${m[1]}.html`))) out.push({ dir: d, id: Number(m[1]) });
    }
  };
  scan(root, 0);
  // a backup copy of a draft (e.g. posts-original/) would be pushed too, and the last one pushed wins: refuse
  const dupes = [...new Set(out.map((d) => d.id).filter((id, i, a) => a.indexOf(id) !== i))];
  if (dupes.length) throw new Error(`duplicate draft ids ${dupes.join(', ')} under ${root}:\n` + out.filter((d) => dupes.includes(d.id)).map((d) => `  ${d.id} ${d.dir}`).join('\n')
    + '\nRename backup folders with a leading _ (e.g. _posts-original); push and qa skip them.');
  return out;
}

if (cmd === 'next-id') {
  // the frozen WordPress-era seed files also hold ids; read them only when the website repo is configured
  let max = 0;
  for (const n of ['posts', 'media']) { const f = REPO && `${REPO}/data/seed/${n}.json`; if (f && fs.existsSync(f)) max = Math.max(max, ...JSON.parse(fs.readFileSync(f, 'utf8')).map((x: any) => x.id)); }
  for (const type of ['blog-posts', 'jobs']) for (const status of ['draft', 'published']) {
    const j = await api('GET', `/api/${type}?status=${status}&sort=legacyId:desc&pagination[pageSize]=1&fields[0]=legacyId`);
    max = Math.max(max, j.data[0]?.legacyId ?? 0);
  }
  console.log(max + 1);
} else if (cmd === 'pull') {
  const [dir, ...keys] = args;
  if (!dir || !keys.length) throw new Error('usage: pull <draftDir> <legacyId|slug> [...]');
  fs.mkdirSync(dir, { recursive: true });
  for (const k of keys) {
    const d = await findPost(k);
    if (!d) { console.log(`${k}: not in Strapi`); continue; }
    if (!d.legacyId) { console.log(`${k}: has no legacyId (made in the admin); give it one in Strapi first`); continue; }
    const pub = await findPost(String(d.legacyId), 'published');
    const meta = {
      id: d.legacyId, slug: d.slug, title: d.title, seoTitle: d.seo?.metaTitle ?? '', description: d.seo?.metaDescription ?? '',
      focusKeyword: d.seo?.focusKeyword ?? '', postType: d.postType, series: d.series ?? null, postDate: d.postDate,
      authorId: d.author?.legacyId ?? null, categoryIds: (d.categories ?? []).map((c: any) => c.legacyId), tagIds: (d.tags ?? []).map((t: any) => t.legacyId),
      excerpt: d.excerpt ?? '', cardExcerpt: d.cardExcerpt ?? '', servicePagePath: d.servicePagePath ?? null,
      cover: d.cover ? { existing: d.cover.name, alt: d.cover.alternativeText ?? '' } : null,
      _strapi: { documentId: d.documentId, published: !!pub, draftDiffersFromLive: !!pub && pub.updatedAt !== d.updatedAt },
    };
    fs.writeFileSync(path.join(dir, `${d.legacyId}.html`), stripToc(d.contentHtml ?? '').trim() + '\n');
    fs.writeFileSync(path.join(dir, `${d.legacyId}.meta.json`), JSON.stringify(meta, null, 2) + '\n');
    console.log(`${d.legacyId} ${d.slug}: pulled (${pub ? 'published' : 'draft only'})`);
  }
} else if (cmd === 'push') {
  if (!args.length) throw new Error('usage: push <draftDir|batchDir> [--dry]');
  const list = args.flatMap(drafts);
  if (!list.length) throw new Error('no <id>.html + <id>.meta.json pairs found');
  for (const { dir, id } of list) {
    const meta = JSON.parse(fs.readFileSync(path.join(dir, `${id}.meta.json`), 'utf8').replace(/^﻿/, ''));
    console.log(`${id} ${meta.slug}`);
    if (meta.id && Number(meta.id) !== id) throw new Error(`${id}: meta.json id ${meta.id} does not match the file name`);
    const ex = await findPost(String(id));
    if (ex && ex.slug !== meta.slug) throw new Error(`${id}: Strapi slug is "${ex.slug}", meta says "${meta.slug}". Slugs never change: fix meta.json`);
    if (!ex) {
      const clash = await findPost(meta.slug);
      if (clash) throw new Error(`${id}: slug "${meta.slug}" already used by legacyId ${clash.legacyId}`);
      for (const k of ['slug', 'title', 'seoTitle', 'description', 'focusKeyword', 'postDate', 'authorId']) if (!meta[k]) throw new Error(`${id}: meta.json needs "${k}" for a new post`);
    }
    const raw = fs.readFileSync(path.join(dir, `${id}.html`), 'utf8');
    const body = await localiseBody(raw, dir);
    if (body.missing.length) console.log(`  ! local files not found (links left as they are): ${body.missing.join(', ')}`);
    const contentHtml = processContent('\n' + body.html.trim() + '\n', TOC).trim();
    const faq = [...contentHtml.matchAll(/<details class="uca-faq-item"[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map((x) => ({ question: strip(x[1]), answer: strip(x[2]) }));
    const data: Record<string, unknown> = {
      title: meta.title, slug: meta.slug, contentHtml, faq,
      seo: { metaTitle: meta.seoTitle, metaDescription: meta.description, focusKeyword: meta.focusKeyword || null, ...(ex?.seo?.canonicalUrl ? { canonicalUrl: ex.seo.canonicalUrl } : {}), ...(ex?.seo?.robots ? { robots: ex.seo.robots } : {}) },
    };
    if (meta.postType) data.postType = meta.postType;
    if ('series' in meta) data.series = meta.series || null;
    if (meta.postDate) data.postDate = meta.postDate;
    if (meta.excerpt || !ex) data.excerpt = meta.excerpt || meta.description;
    if (meta.cardExcerpt) data.cardExcerpt = meta.cardExcerpt;
    if (meta.servicePagePath) data.servicePagePath = meta.servicePagePath;
    if (meta.authorId) data.author = await byLegacy('authors', meta.authorId);
    if (meta.categoryIds) data.categories = await Promise.all(meta.categoryIds.map((c: number) => byLegacy('categories', c)));
    if (meta.tagIds) data.tags = await Promise.all(meta.tagIds.map((t: number) => byLegacy('tags', t)));
    if (ex) data.modifiedDate = new Date().toISOString();
    if (meta.cover?.source) {
      const src = path.isAbsolute(meta.cover.source) ? meta.cover.source : path.resolve(dir, meta.cover.source);
      if (!fs.existsSync(src)) throw new Error(`${id}: cover not found: ${src}`);
      const up = await uploadFile(src, meta.cover.alt ?? '');
      if (up?.id) data.cover = up.id;
    }
    const norm = (h: string) => stripToc(h).replace(/>\s+</g, '><').trim();
    const same = !ex ? 'new' : (ex.contentHtml ?? '').trim() === contentHtml ? 'body identical' : norm(ex.contentHtml ?? '') === norm(contentHtml) ? 'content unchanged (TOC/whitespace only)' : 'body changed';
    if (dry) { console.log(`  [dry] ${ex ? 'update' : 'create'} draft | ${same} | ${body.uploaded} body files | ${faq.length} FAQs`); continue; }
    const res = ex ? await api('PUT', `/api/blog-posts/${ex.documentId}?status=draft`, { data })
      : await api('POST', `/api/blog-posts?status=draft`, { data: { ...data, legacyId: id } });
    console.log(`  ${ex ? 'updated' : 'created'} draft | ${body.uploaded} body files | ${faq.length} FAQs | admin: ${BASE}/admin/content-manager/collection-types/api::blog-post.blog-post/${res.data.documentId}`);
    if (ex && !rest.includes('--keep-media')) {
      const now = await findPost(String(id)); const live = await findPost(String(id), 'published');
      const keep = new Set([...mediaRefs(now), ...mediaRefs(live)]);
      const gone = [...mediaRefs(ex)].filter((u) => !keep.has(u));
      const rollback = [...mediaRefs(ex)].filter((u) => !mediaRefs(now).has(u) && mediaRefs(live).has(u));
      corpus = null;
      for (const u of gone) await deleteMedia(u, dir);
      if (rollback.length) { addPending(dir, rollback); console.log(`  kept for rollback (the live version uses them): ${rollback.map((u) => path.basename(u)).join(', ')}; run prune-media "${dir}" after publishing`); }
    }
  }
  console.log(dry ? 'dry run done, nothing written' : 'done (drafts only: publish only when the editor says so)');
} else if (cmd === 'audit') {
  if (!args.length) throw new Error('usage: audit <legacyId|slug> [...]');
  const BANNED = loadBanned(); let failed = 0;
  for (const k of args) {
    const d = await findPost(k);
    if (!d) { console.log(`${k}: not in Strapi`); failed++; continue; }
    const p = { id: d.legacyId, slug: d.slug, title: d.title, contentHtml: d.contentHtml ?? '', seo: { title: d.seo?.metaTitle ?? '', description: d.seo?.metaDescription ?? '', focusKeyword: d.seo?.focusKeyword ?? '' } };
    const { issues, words, faqs } = checkPost(p, BANNED);
    const extra: string[] = [];
    if (!d.cover) extra.push('no cover');
    if (/\/wp-content\/uploads\//.test(p.contentHtml.replace(/https?:\/\/(?!(?:www\.)?unitedconsulting\.asia)[^"'\s]+/g, ''))) extra.push('body still links /wp-content/uploads (not on the CMS)');
    if (faqs && !(d.faq ?? []).length) extra.push('FAQ in body but faq[] empty (no FAQ schema)');
    const all = [...issues, ...extra];
    if (all.length) { failed++; console.log(`${d.legacyId} ${d.slug}:\n  - ${all.join('\n  - ')}`); }
    else console.log(`${d.legacyId} ${d.slug}: ok (${words} words, ${faqs} FAQs)`);
  }
  process.exitCode = failed ? 1 : 0;
} else if (cmd === 'list') {
  // posts for sibling links / previous editions: legacyId, live or draft, slug, title. Optional regex on slug+title.
  const re = new RegExp(args[0] ?? '.', 'i'); const live = new Set<number>(); const rows: any[] = [];
  for (const status of ['published', 'draft']) for (let p = 1; ; p++) {
    const j = await api('GET', `/api/blog-posts?status=${status}&sort=postDate:desc&pagination[pageSize]=100&pagination[page]=${p}&fields[0]=legacyId&fields[1]=slug&fields[2]=title&fields[3]=postDate`);
    for (const d of j.data) { if (status === 'published') { live.add(d.legacyId); rows.push(d); } else if (!live.has(d.legacyId)) rows.push({ ...d, draftOnly: true }); }
    if (p >= j.meta.pagination.pageCount) break;
  }
  for (const d of rows.filter((d) => re.test(d.slug + ' ' + d.title))) console.log(`${d.legacyId} ${d.draftOnly ? 'draft' : 'live '} ${d.postDate?.slice(0, 10)} ${d.slug} | ${d.title}`);
} else if (cmd === 'preview') {
  // preview <legacyId|slug>... [--live]: the same link the admin Preview button opens (draft by default).
  // Needs PREVIEW_SECRET in the skill .env. The link works without a login, so it is shared inside the company only.
  const secret = env.PREVIEW_SECRET;
  if (!secret) throw new Error('PREVIEW_SECRET missing in the skill .env (ask the CMS admin; see ONBOARDING.md)');
  if (!args.length) throw new Error('usage: preview <legacyId|slug>... [--live]');
  const status = rest.includes('--live') ? 'published' : 'draft';
  for (const k of args) {
    const d = await findPost(k, status);
    if (!d) { console.log(`${k}: no ${status} version in Strapi`); continue; }
    console.log(`${d.legacyId} ${d.slug}\n  ${BASE}/api/uca-preview/${d.documentId}?status=${status}&secret=${encodeURIComponent(secret)}`);
  }
} else if (cmd === 'prune-media') {
  // prune-media <draftDir> [file name or /uploads/ path ...]: with no names, clears <draftDir>/_replaced-media/pending.json
  // (media kept as a rollback while the live version used them). Backs up, then deletes only what nothing references.
  const [dir, ...names] = args;
  if (!dir) throw new Error('usage: prune-media <draftDir> [name|/uploads/path ...] [--dry]');
  let targets: string[] = [];
  if (names.length) for (const n of names) {
    if (n.startsWith('/uploads/')) { targets.push(n); continue; }
    const f = (await api('GET', `/api/upload/files?filters[name][$eq]=${encodeURIComponent(n)}`))[0];
    if (f) targets.push(f.url.replace(/^https?:\/\/[^/]+/, '')); else console.log(`  ${n}: not in the library`);
  } else if (fs.existsSync(pendingFile(dir))) targets = JSON.parse(fs.readFileSync(pendingFile(dir), 'utf8'));
  const left: string[] = [];
  for (const u of targets) if (!(await deleteMedia(u, dir))) left.push(u);
  if (!names.length && fs.existsSync(pendingFile(dir)) && !dry) {
    if (left.length) fs.writeFileSync(pendingFile(dir), JSON.stringify(left, null, 2) + '\n'); else fs.rmSync(pendingFile(dir));
  }
  console.log(targets.length ? 'prune done' : 'nothing to prune');
} else if (cmd === 'authors') {
  // authors: the byline ids for meta.authorId (Strapi legacyId + name)
  for (const a of (await api('GET', '/api/authors?pagination[pageSize]=100&sort=legacyId:asc')).data) console.log(`${a.legacyId} ${a.name ?? a.displayName ?? a.slug ?? ''}`);
} else if (cmd === 'author-add') {
  // author-add "<Full Name>" [--dry]: creates a published author (next free legacyId) and prints its id for
  // meta.authorId. Only after the user has confirmed they are not an existing author (SKILL.md "First run").
  const name = args.join(' ').trim();
  if (!name) throw new Error('usage: author-add "<Full Name>" [--dry]');
  const all = (await api('GET', '/api/authors?pagination[pageSize]=100&status=draft')).data;
  const same = all.find((a: any) => a.name?.toLowerCase() === name.toLowerCase());
  if (same) { console.log(`exists: ${same.legacyId} ${same.name} (use this id)`); process.exit(0); }
  const legacyId = Math.max(0, ...all.map((a: any) => a.legacyId ?? 0)) + 1;
  const slug = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (dry) { console.log(`[dry] would create author ${legacyId} ${name} (${slug})`); process.exit(0); }
  try { await api('POST', '/api/authors?status=published', { data: { name, slug, legacyId } }); }
  catch (e: any) { throw new Error(`could not create the author (${e.message.slice(0, 120)}). The API key may lack create on authors: ask the CMS admin to add "${name}" in the Strapi admin, then run SP authors`); }
  console.log(`created author ${legacyId} ${name}`);
} else if (cmd === 'publish') {
  // publish <id>...: the current draft of each named post goes live (~30 s). Only ids the editor named in the session.
  if (!args.length) throw new Error('usage: publish <legacyId> [legacyId...]');
  for (const id of args) {
    const d = await findPost(id);
    if (!d) { console.log(`${id}: no draft found`); continue; }
    await api('PUT', `/api/blog-posts/${d.documentId}?status=published`, { data: {} });
    const live = await findPost(String(d.legacyId), 'published');
    console.log(`${d.legacyId} ${d.slug}: ${live ? 'published' : 'NOT published (check the admin)'} -> https://www.unitedconsulting.asia/blog/${d.slug}/`);
  }
} else {
  console.log('commands: authors | author-add "<name>" | publish <id>... | next-id | list [regex] | pull <dir> <id|slug>... | push <dir> [--dry] [--keep-media] | prune-media <dir> [names] | preview <id|slug>... [--live] | audit <id|slug>...');
}
