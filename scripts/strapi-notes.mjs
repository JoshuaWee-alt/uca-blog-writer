// Comments and change notes in the preview's left column: a live post's pending revision, or a draft (draft review).
// Talks to /api/uca-preview/comments with PREVIEW_SECRET from .env; looks posts up with the API key.
//
//   node scripts/strapi-notes.mjs notes <legacyId|slug|documentId> <notes.json> [--dry] [--draft]
//        notes.json: [{ "quote": "text exactly as it reads in the NEW draft", "note": "Replaced outdated law with current" }, ...]
//        Optional per note: "prefix" (a few words just before the quote, when the quote occurs more than once).
//        Stops (adds nothing) unless the post is live AND its draft differs from the live version, or if any quote is
//        not found in the draft's text (title, body, FAQ). One note per change; no "was" text (the Current tab shows it).
//        Notes carry no name. --draft: allow notes on a draft-only (or unchanged) post, only when the user asks for them.
//   node scripts/strapi-notes.mjs inbox                                      posts with reviewer comments waiting on the writer
//   node scripts/strapi-notes.mjs list <legacyId|slug|documentId> [--all]   open comments+notes since the last publish (JSON)
//   node scripts/strapi-notes.mjs reply <commentId> "what changed, or why not"   marks it addressed; the reviewer closes or
//        reopens it in the preview (a reopen adds a "Follow-up from <name>:" line to the comment)
//   node scripts/strapi-notes.mjs resolve <commentId>                       close outright (only when the user says so)
//   node scripts/strapi-notes.mjs delete <commentId>                        remove a wrong note
// Acting on reviewer comments: inbox or list, find each `quote` (with `prefix`) in the pulled draft, edit, push, then
// reply to each one. Replies are signed with the first name in the user's profile (.user.json); --name overrides it.
import fs from 'node:fs';
import { env, loadProfile } from '../lib/config.mjs';

const BASE = String(env.STRAPI_URL || '').replace(/\/$/, ''), TOKEN = env.STRAPI_API_KEY, SECRET = env.PREVIEW_SECRET;
if (!BASE || !TOKEN) throw new Error('STRAPI_URL / STRAPI_API_KEY missing in .env (run scripts/doctor.mjs)');
if (!SECRET) throw new Error('PREVIEW_SECRET missing in .env (ask the CMS admin)');

const args = process.argv.slice(2);
const flag = n => { const i = args.indexOf(n); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : null; };
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1] === '--name'));
const [cmd, a, b] = pos;
const name = typeof flag('--name') === 'string' ? flag('--name') : ((loadProfile() || {}).name || '').split(' ')[0]; // replies only

const api = async (p) => { const r = await fetch(BASE + p, { headers: { Authorization: `Bearer ${TOKEN}` } }); const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j.error)); return j.data; };
const cmt = async (method, sub = '', params = {}, body) => {
  const u = new URL(BASE + '/api/uca-preview/comments' + sub); u.searchParams.set('secret', SECRET);
  for (const k in params) u.searchParams.set(k, params[k]);
  const r = await fetch(u, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} comments${sub}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : r.json();
};
async function findPost(key, status) {
  const f = /^\d+$/.test(key) ? `filters[legacyId][$eq]=${key}` : /^[a-z0-9]{24}$/.test(key) ? `filters[documentId][$eq]=${key}` : `filters[slug][$eq]=${encodeURIComponent(key)}`;
  return (await api(`/api/blog-posts?${f}&status=${status}&populate[faq]=true&populate[seo]=true`))[0] || null;
}
const text = h => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/&quot;/g, '"').replace(/\s+/g, ' ');
const norm = s => String(s || '').replace(/\s+/g, ' ').trim();

if (cmd === 'notes' && a && b) {
  const draft = await findPost(a, 'draft'), live = await findPost(a, 'published');
  if (!draft) throw new Error('no post ' + a);
  if (!live && !flag('--draft')) throw new Error(`"${draft.title}" is not live: change notes are for revisions of published posts (--draft only if the user asked for notes on this draft)`);
  const same = !!live && ['title', 'contentHtml', 'excerpt'].every(k => (draft[k] || '') === (live[k] || '')) && JSON.stringify((draft.faq || []).map(f => [f.question, f.answer])) === JSON.stringify((live.faq || []).map(f => [f.question, f.answer]));
  if (same && !flag('--draft')) throw new Error(`"${draft.title}": the draft matches the live version, so there is nothing to note. Push the revision first.`);
  const notes = JSON.parse(fs.readFileSync(b, 'utf8'));
  if (!Array.isArray(notes) || !notes.length) throw new Error('notes file must be a non-empty array');
  const hay = norm([draft.title, text(draft.contentHtml), ...(draft.faq || []).flatMap(f => [f.question, text(f.answer)])].join(' '));
  const missing = notes.filter(n => !n.quote || !n.note || !hay.includes(norm(n.quote)));
  if (missing.length) { console.error('Not found in the draft (nothing added):\n' + missing.map(n => ' - ' + JSON.stringify(n.quote)).join('\n')); process.exit(1); }
  if (flag('--dry')) { console.log(`ok: ${notes.length} notes would be added to "${draft.title}"`); process.exit(0); }
  for (const n of notes) await cmt('POST', '', {}, { documentId: draft.documentId, kind: 'note', view: 'changes', quote: norm(n.quote), anchorText: norm(n.quote), prefix: norm(n.prefix || ''), text: n.note });
  console.log(`added ${notes.length} change notes to "${draft.title}"`);
} else if (cmd === 'inbox') {
  const rows = await cmt('GET', '', { inbox: '1' }), by = new Map();
  for (const c of rows) { if (!by.has(c.documentId)) by.set(c.documentId, []); by.get(c.documentId).push(c); }
  if (!by.size) console.log('No reviewer comments waiting.');
  for (const [doc, cs] of [...by].sort((x, y) => y[1].at(-1).createdAt.localeCompare(x[1].at(-1).createdAt))) {
    const p = await findPost(doc, 'draft');
    console.log(`${cs.length} open  ${p ? `${p.legacyId}  ${p.title}` : doc}  (by ${[...new Set(cs.map(c => c.name))].join(', ')}; latest ${cs.at(-1).createdAt.slice(0, 16).replace('T', ' ')})`);
  }
} else if (cmd === 'reply' && a && b) {
  await cmt('PATCH', '/' + a, {}, { reply: b, name }); console.log('replied', a);
} else if (cmd === 'list' && a) {
  const post = await findPost(a, 'draft'); if (!post) throw new Error('no post ' + a);
  console.log(JSON.stringify(await cmt('GET', '', { doc: post.documentId, ...(flag('--all') ? { all: '1' } : {}) }), null, 2));
} else if (cmd === 'resolve' && a) {
  await cmt('PATCH', '/' + a, {}, { resolved: true, name }); console.log('resolved', a);
} else if (cmd === 'delete' && a) {
  await cmt('DELETE', '/' + a); console.log('deleted', a);
} else {
  console.error('usage: strapi-notes.mjs notes <post> <notes.json> [--dry] [--draft] | inbox | list <post> [--all] | reply <id> "text" [--name N] | resolve <id> | delete <id>');
  process.exit(1);
}
