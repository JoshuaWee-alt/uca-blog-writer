/**
 * Check blog posts in the site against the house rules (style JSON + Ian's SEO rules).
 *   cd C:\Users\joshw\united-consulting-website
 *   node C:\Users\joshw\.agents\skills\uca-blog-strapi\scripts\audit.mjs <id> [id...]
 * Reads data/seed/posts.json from the current folder (run it from the website repo root).
 * Prints one line per problem; "ok" when a post passes. For draft files use scripts/qa.mjs.
 */
import fs from 'node:fs';
import { checkPost, loadBanned } from '../lib/rules.mjs';

const ids = process.argv.slice(2).map(Number);
if (!ids.length) throw new Error('usage (from the website repo root): node <skill>/scripts/audit.mjs <id> [id...]');
if (!fs.existsSync('data/seed/posts.json')) throw new Error('run this from the website repo root (C:\\Users\\joshw\\united-consulting-website)');
const posts = JSON.parse(fs.readFileSync('data/seed/posts.json', 'utf8'));
const BANNED = loadBanned();
let failed = 0;
for (const id of ids) {
  const p = posts.find((x) => x.id === id);
  if (!p) { console.log(`${id}: not found`); failed++; continue; }
  const { issues, words, faqs } = checkPost(p, BANNED);
  if (issues.length) { failed++; console.log(`${id} ${p.slug}:\n  - ${issues.join('\n  - ')}`); }
  else console.log(`${id} ${p.slug}: ok (${words} words, ${faqs} FAQs)`);
}
process.exitCode = failed ? 1 : 0;
