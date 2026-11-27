// Change notes and comments on a live post's pending revision (the revision preview's left column).
// Talks to /api/uca-preview/comments with PREVIEW_SECRET from .env; looks posts up with the API key.
//
//   node scripts/strapi-notes.mjs notes <legacyId|slug|documentId> <notes.json> [--name "Joshua"] [--dry]
//        notes.json: [{ "quote": "text exactly as it reads in the NEW draft", "note": "Replaced outdated law with current" }, ...]
//        Optional per note: "prefix" (a few words just before the quote, when the quote occurs more than once).
//        Stops (adds nothing) unless the post is live AND its draft differs from the live version, or if any quote is
//        not found in the draft's text (title, body, FAQ). One note per change; no "was" text (the Current tab shows it).
//   node scripts/strapi-notes.mjs list <legacyId|slug|documentId> [--all]   open comments+notes since the last publish (JSON)
//   node scripts/strapi-notes.mjs resolve <commentId> [--name "Joshua"]
//   node scripts/strapi-notes.mjs delete <commentId>                        remove a wrong note
// Acting on a reviewer comment: find its `quote` (with `prefix`) in the pulled draft, edit, push, then resolve it.
// The note author defaults to the name in the user's profile (.user.json, scripts/profile.mjs); --name overrides it.
import fs from 'node:fs';
import { env, loadProfile } from '../lib/config.mjs';

const BASE = String(env.STRAPI_URL || '').replace(/\/$/, ''), TOKEN = env.STRAPI_API_KEY, SECRET = env.PREVIEW_SECRET;
if (!BASE || !TOKEN) throw new Error('STRAPI_URL / STRAPI_API_KEY missing in .env (run scripts/doctor.mjs)');
if (!SECRET) throw new Error('PREVIEW_SECRET missing in .env (ask the CMS admin)');

const args = process.argv.slice(2);
const flag = n => { const i = args.indexOf(n); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : null; };
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1] === '--name'));
const [cmd, a, b] = pos;
const name = typeof flag('--name') === 'string' ? flag('--name') : ((loadProfile() || {}).name || 'United Consulting').split(' ')[0];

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
  if (!live) throw new Error(`"${draft.title}" is not live: change notes are only for revisions of published posts`);
  const same = ['title', 'contentHtml', 'excerpt'].every(k => (draft[k] || '') === (live[k] || '')) && JSON.stringify((draft.faq || []).map(f => [f.question, f.answer])) === JSON.stringify((live.faq || []).map(f => [f.question, f.answer]));
  if (same) throw new Error(`"${draft.title}": the draft matches the live version, so there is nothing to note. Push the revision first.`);
  const notes = JSON.parse(fs.readFileSync(b, 'utf8'));
  if (!Array.isArray(notes) || !notes.length) throw new Error('notes file must be a non-empty array');
  const hay = norm([draft.title, text(draft.contentHtml), ...(draft.faq || []).flatMap(f => [f.question, text(f.answer)])].join(' '));
  const missing = notes.filter(n => !n.quote || !n.note || !hay.includes(norm(n.quote)));
  if (missing.length) { console.error('Not found in the draft (nothing added):\n' + missing.map(n => ' - ' + JSON.stringify(n.quote)).join('\n')); process.exit(1); }
  if (flag('--dry')) { console.log(`ok: ${notes.length} notes would be added to "${draft.title}"`); process.exit(0); }
  for (const n of notes) await cmt('POST', '', {}, { documentId: draft.documentId, kind: 'note', view: 'changes', quote: norm(n.quote), anchorText: norm(n.quote), prefix: norm(n.prefix || ''), text: n.note, name });
  console.log(`added ${notes.length} change notes to "${draft.title}"`);
} else if (cmd === 'list' && a) {
  const post = await findPost(a, 'draft'); if (!post) throw new Error('no post ' + a);
  console.log(JSON.stringify(await cmt('GET', '', { doc: post.documentId, ...(flag('--all') ? { all: '1' } : {}) }), null, 2));
} else if (cmd === 'resolve' && a) {
  await cmt('PATCH', '/' + a, {}, { resolved: true, name }); console.log('resolved', a);
} else if (cmd === 'delete' && a) {
  await cmt('DELETE', '/' + a); console.log('deleted', a);
} else {
  console.error('usage: strapi-notes.mjs notes <post> <notes.json> [--name N] [--dry] | list <post> [--all] | resolve <id> [--name N] | delete <id>');
  process.exit(1);
}
