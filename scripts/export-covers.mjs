/**
 * Stage 8: copy each post's final cover (the lossless PNG render) to the folder Joshua posts from, named so he can
 * pick the right image at a glance. Same naming as every earlier series:
 *   series post (meta.exportLabel, e.g. "Legal 4", "AI P")  Blogs\<Series> Blog Images\<label> <title>.png
 *   Monday News (postType monday_news)                       United Consulting\UCA Monday News\<D><Mon>_Image.png
 *   anything else                                            Blogs\Other Blogs\<title>.png
 *   node C:\Users\joshw\.agents\skills\uca-blog-strapi\scripts\export-covers.mjs <batchDir> [--dry]
 * Title = meta.title (the pushed title; run after the last title change). Windows-invalid characters are removed,
 * "/" becomes "-". Never overwrites a different file and never deletes: older files for the same label are listed
 * so Joshua can remove them.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const UC = 'C:/Users/joshw/OneDrive/Desktop/United Consulting';
const BLOGS = `${UC}/Blogs`;
const args = process.argv.slice(2);
const dry = args.includes('--dry');
const root = args.find((a) => !a.startsWith('--'));
if (!root) throw new Error('usage: node export-covers.mjs <batchDir> [--dry]');

const drafts = [];
const scan = (d, depth) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (depth < 2 && !/^(research|visuals|covers|checks|_|\.)/.test(f)) scan(p, depth + 1); continue; }
    const m = f.match(/^(\d+)\.meta\.json$/);
    if (m) drafts.push({ dir: d, id: m[1] });
  }
};
scan(root, 0);
const ids = drafts.map((d) => d.id);
if (ids.some((id, i) => ids.indexOf(id) !== i)) throw new Error('duplicate draft ids: move backups into _-prefixed folders first');

const clean = (t) => t.replace(/\//g, '-').replace(/[:?"*<>|\\]/g, '').replace(/\s+/g, ' ').trim();
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pngSize = (f) => { const b = fs.readFileSync(f); return b.toString('ascii', 1, 4) === 'PNG' ? [b.readUInt32BE(16), b.readUInt32BE(20)] : null; };

let problems = 0;
for (const { dir, id } of drafts) {
  const meta = JSON.parse(fs.readFileSync(path.join(dir, `${id}.meta.json`), 'utf8'));
  const src0 = meta.cover?.source;
  if (!src0) { console.log(`${id} SKIP no cover.source in meta (cover not replaced in this batch)`); continue; }
  const src = path.resolve(dir, src0).replace(/\.(webp|jpe?g)$/i, '.png');
  if (!fs.existsSync(src)) { console.log(`${id} MISSING lossless render ${src} (render-cover writes <name>.png next to the WebP)`); problems++; continue; }
  const size = pngSize(src);
  if (!size || size[0] !== 1200 || size[1] !== 675) { console.log(`${id} WARN ${src} is ${size ? size.join('x') : 'not a PNG'}, want 1200x675`); problems++; }

  let destDir, name, label = meta.exportLabel?.trim();
  if (meta.postType === 'monday_news') {
    const d = new Date(meta.postDate);
    const day = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: 'numeric' }).format(d));
    const mon = MON[Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', month: 'numeric' }).format(d)) - 1];
    destDir = `${UC}/UCA Monday News`; name = `${day}${mon}_Image.png`; label = null;
  } else if (label) {
    destDir = `${BLOGS}/${label.split(/\s+/)[0]} Blog Images`; name = `${label} ${clean(meta.title)}.png`;
  } else {
    destDir = `${BLOGS}/Other Blogs`; name = `${clean(meta.title)}.png`;
  }
  const dest = path.join(destDir, name);
  if (dest.length > 259) { console.log(`${id} PATH TOO LONG (${dest.length}): ${dest}`); problems++; continue; }

  let action = 'copy';
  if (fs.existsSync(dest)) action = sha(dest) === sha(src) ? 'same' : 'differs';
  if (action === 'differs') { console.log(`${id} EXISTS, different bytes, not overwritten: ${dest}`); problems++; }
  else if (action === 'same') console.log(`${id} up to date: ${dest}`);
  else {
    if (!dry) { fs.mkdirSync(destDir, { recursive: true }); fs.copyFileSync(src, dest); }
    console.log(`${id} ${dry ? '[dry] would copy' : 'copied'} -> ${dest}`);
  }
  if (label && fs.existsSync(destDir)) {
    const stale = fs.readdirSync(destDir).filter((f) => f.startsWith(`${label} `) && f !== name);
    stale.forEach((f) => console.log(`${id}   older file for "${label}" (title changed?): ${f}  (ask Joshua before deleting)`));
  }
}
console.log(`\n${drafts.length} post(s), ${problems} needing attention${dry ? ' (dry run, nothing copied)' : ''}`);
process.exitCode = problems ? 1 : 0;
