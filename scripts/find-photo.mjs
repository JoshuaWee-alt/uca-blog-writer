/**
 * Cover backdrop finder: Wikimedia Commons search with licence and credit, then a validated download.
 *   node <skill>/scripts/find-photo.mjs search "<subject words>" [-n 12]
 *       -> candidates: [k] title | WxH | licence | author | credit line | page url   (landscape >= 1600px only)
 *   node <skill>/scripts/find-photo.mjs get "<File:Title.jpg>" <out.jpg>
 *       -> downloads a 2400px-wide copy, refuses anything that is not a real image, prints its mean luminance
 *          (screen: aim for a clear daylight photo; very dark < ~70 buries under the scrim) and the credit line.
 * Search for the SUBJECT the post is about, as a viewer would recognise it at thumbnail size ("bank counter",
 * "bank branch Hanoi", "container port Hai Phong"), not abstract ideas. CC0 / public domain need no credit;
 * CC BY / BY-SA need the credit line (references/covers.md "Credit"). Never use non-free or unknown licences.
 * Unsplash or Pexels photos may be used too (their licence needs no credit); download those with your own tools.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const need = (m) => createRequire('C:/Users/joshw/united-consulting-website/package.json')(m);

const UA = 'uca-blog-writer/1.0 (internal blog cover tool)';
const args = process.argv.slice(2);
const cmd = args.shift();
const nI = args.indexOf('-n'); const n = nI >= 0 ? Number(args.splice(nI, 2)[1]) : 12;
const strip = (s = '') => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const api = async (params) => {
  const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ format: 'json', origin: '*', ...params });
  const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`Commons API ${r.status}`);
  return r.json();
};
const info = (p) => {
  const ii = p.imageinfo?.[0] ?? {}, m = ii.extmetadata ?? {};
  const lic = strip(m.LicenseShortName?.value) || '?';
  const author = strip(m.Artist?.value) || '?';
  const free = /^(cc0|public domain|pd|cc by)/i.test(lic);
  const needsCredit = /^cc by/i.test(lic);
  return { title: p.title, w: ii.width, h: ii.height, mime: ii.mime, lic, author, free, needsCredit, thumb: ii.thumburl ?? ii.url, page: ii.descriptionurl,
    credit: needsCredit ? `Photo: ${author}, ${lic}, via Wikimedia Commons` : '' };
};

if (cmd === 'search') {
  const q = args.join(' ').trim();
  if (!q) throw new Error('usage: find-photo.mjs search "<subject words>" [-n 12]');
  const j = await api({ action: 'query', generator: 'search', gsrnamespace: '6', gsrsearch: `${q} filetype:bitmap`, gsrlimit: String(Math.min(50, n * 3)),
    prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '2400' });
  const rows = Object.values(j.query?.pages ?? {}).map(info).filter((x) => x.free && x.w >= 1600 && x.w > x.h * 1.2 && /jpeg|png/.test(x.mime ?? '')).slice(0, n);
  if (!rows.length) { console.log(`no free landscape photos >= 1600px for "${q}": try other subject words (a place, a building type, an activity)`); process.exit(1); }
  rows.forEach((x, k) => console.log(`[${k + 1}] ${x.title} | ${x.w}x${x.h} | ${x.lic} | ${x.author.slice(0, 40)} | ${x.credit || 'no credit needed'} | ${x.page}`));
  console.log('\nPick by the subject being recognisable at thumbnail size, then: find-photo.mjs get "<File:...>" research/raw/cover/<name>.jpg');
} else if (cmd === 'get') {
  const [title, out] = args;
  if (!title || !out) throw new Error('usage: find-photo.mjs get "<File:Title.jpg>" <out.jpg>');
  const j = await api({ action: 'query', titles: title.startsWith('File:') ? title : `File:${title}`, prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '2400' });
  const p = Object.values(j.query?.pages ?? {})[0];
  if (!p?.imageinfo) throw new Error(`not found on Commons: ${title}`);
  const x = info(p);
  if (!x.free) throw new Error(`licence "${x.lic}" is not free to reuse: pick another photo`);
  const r = await fetch(x.thumb, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(60000) });
  const buf = Buffer.from(await r.arrayBuffer());
  const sharp = need('sharp');
  let meta;
  try { meta = await sharp(buf).metadata(); } catch { throw new Error(`download is not an image (HTTP ${r.status}, ${buf.length} bytes): try again later or pick another photo`); }
  fs.mkdirSync(out.replace(/[\\/][^\\/]+$/, '') || '.', { recursive: true });
  fs.writeFileSync(out, buf);
  const { channels } = await sharp(buf).greyscale().stats();
  const lum = Math.round(channels[0].mean);
  console.log(`saved ${out} (${meta.width}x${meta.height})\nmean luminance ${lum}${lum < 70 ? '  <- DARK: likely buried under the scrim, prefer a brighter daylight photo' : ''}`);
  console.log(`licence ${x.lic} | source ${x.page}\n${x.credit ? 'CREDIT (required): ' + x.credit : 'no credit required'}`);
  console.log('Record the source, licence and credit in brief.md.');
} else {
  console.log('usage: find-photo.mjs search "<subject words>" [-n 12] | get "<File:Title.jpg>" <out.jpg>');
  process.exitCode = 1;
}
