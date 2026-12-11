/**
 * Check DRAFT posts before import: house rules (same as audit.mjs) plus readability and flow signals.
 *   node C:\Users\joshw\.agents\skills\uca-blog-strapi\scripts\qa.mjs <dir> [dir...]
 * A dir is a draft folder holding <id>.html + <id>.meta.json, or a batch folder whose subfolders do.
 * Prints one compact block per post. Exit code 1 if any house rule fails.
 * The flow notes are pointers for the reader gate (Playbook section 4), not verdicts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { checkPost, flow, loadBanned } from '../lib/rules.mjs';

const roots = process.argv.slice(2);
if (!roots.length) throw new Error('usage: node qa.mjs <draftDir|batchDir> [...]');
const drafts = [];
const scan = (d, depth) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (depth < 2 && !/^(research|visuals|covers|_|\.)/.test(f)) scan(p, depth + 1); continue; }
    const m = f.match(/^(\d+)\.meta\.json$/);
    if (m && fs.existsSync(path.join(d, `${m[1]}.html`))) drafts.push({ dir: d, id: m[1] });
  }
};
roots.forEach((r) => scan(r, 0));
if (!drafts.length) { console.log('no <id>.html + <id>.meta.json pairs found'); process.exit(1); }
// same rule as push: one copy per id. Backups belong in _-prefixed folders (skipped by qa and push).
const dupes = [...new Set(drafts.map((d) => d.id).filter((id, i, a) => a.indexOf(id) !== i))];
if (dupes.length) {
  dupes.forEach((id) => console.log(`DUPLICATE ${id} in: ${drafts.filter((d) => d.id === id).map((d) => d.dir).join(' | ')}`));
  console.log('Rename backup folders with a leading _ (e.g. _posts-original) so only the working copy is checked and pushed.');
  process.exit(1);
}

const BANNED = loadBanned();
let failed = 0;
for (const { dir, id } of drafts) {
  const meta = JSON.parse(fs.readFileSync(path.join(dir, `${id}.meta.json`), 'utf8'));
  const html = fs.readFileSync(path.join(dir, `${id}.html`), 'utf8');
  const post = { id: Number(id), slug: meta.slug, title: meta.title ?? '', contentHtml: html,
    seo: { title: meta.seoTitle ?? meta.seo?.title ?? '', description: meta.description ?? meta.seo?.description ?? '', focusKeyword: meta.focusKeyword ?? meta.seo?.focusKeyword ?? '' } };
  const { issues, words, faqs } = checkPost(post, BANNED);
  const f = flow(html, post.seo.focusKeyword.toLowerCase());
  if (issues.length) failed++;
  console.log(`\n${id} ${meta.slug ?? ''} | ${words} words | FK grade ${f.fk} | ${faqs} FAQs | ${issues.length ? issues.length + ' rule fail(s)' : 'rules ok'}`);
  issues.forEach((i) => console.log(`  FAIL ${i}`));
  f.notes.forEach((n) => console.log(`  look ${n}`));
}
console.log(`\n${drafts.length} draft(s), ${failed} with rule failures`);
process.exitCode = failed ? 1 : 0;
