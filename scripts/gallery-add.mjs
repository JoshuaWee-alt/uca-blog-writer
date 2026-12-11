/**
 * Add an approved cover or in-article visual to the reference gallery (references/gallery/), so later posts can be
 * matched against real, approved work instead of memory.
 *   node <skill>/scripts/gallery-add.mjs cover  <image.png|webp> <name>      -> gallery/covers/<name>.jpg (800x450)
 *   node <skill>/scripts/gallery-add.mjs visual <image.webp> <name> [src.html] -> gallery/visuals/<name>.webp (1226w) (+ .html)
 *   node <skill>/scripts/gallery-add.mjs sheets                                -> rebuilds covers-sheet.jpg and visuals-sheet.jpg
 * Then add a line for it in references/gallery/README.md (what it shows, why it is a reference).
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WEB = process.env.UCA_WEB_REPO || 'C:/Users/joshw/united-consulting-website';
let sharp;
try { sharp = createRequire(path.join(SKILL, 'package.json'))('sharp'); } catch { sharp = createRequire(path.join(WEB, 'package.json'))('sharp'); }
const G = path.join(SKILL, 'references', 'gallery');
const [kind, src, name, html] = process.argv.slice(2);

async function sheet(dir, out, cols, cellW) {
  const files = fs.readdirSync(dir).filter((f) => /\.(jpg|webp|png)$/.test(f)).sort();
  if (!files.length) return;
  const label = 26, pad = 14;
  const cells = await Promise.all(files.map(async (f) => {
    const buf = await sharp(path.join(dir, f)).resize({ width: cellW }).png().toBuffer();
    return { f, buf, h: (await sharp(buf).metadata()).height };
  }));
  const rows = Math.ceil(cells.length / cols);
  const rowH = [...Array(rows)].map((_, r) => Math.max(...cells.slice(r * cols, r * cols + cols).map((c) => c.h)) + label + pad);
  const W = cols * (cellW + pad) + pad, H = rowH.reduce((a, b) => a + b, pad);
  const comp = []; let y = pad;
  for (let r = 0; r < rows; r++) {
    cells.slice(r * cols, r * cols + cols).forEach((c, k) => {
      const x = pad + k * (cellW + pad);
      const n = c.f.replace(/\.\w+$/, '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
      comp.push({ input: Buffer.from(`<svg width="${cellW}" height="${label}"><text x="2" y="18" font-family="Arial" font-size="15" fill="#122344">${n}</text></svg>`), left: x, top: y });
      comp.push({ input: c.buf, left: x, top: y + label });
    });
    y += rowH[r];
  }
  await sharp({ create: { width: W, height: H, channels: 3, background: '#ffffff' } }).composite(comp).jpeg({ quality: 82 }).toFile(out);
  console.log(`sheet: ${cells.length} -> ${out} (${W}x${H})`);
}

if (kind === 'cover') {
  if (!src || !name) throw new Error('usage: gallery-add.mjs cover <image> <name>');
  fs.mkdirSync(path.join(G, 'covers'), { recursive: true });
  const out = path.join(G, 'covers', `${name}.jpg`);
  await sharp(src).resize(800, 450).jpeg({ quality: 84, mozjpeg: true }).toFile(out);
  console.log('cover ->', out);
} else if (kind === 'visual') {
  if (!src || !name) throw new Error('usage: gallery-add.mjs visual <image> <name> [src.html]');
  fs.mkdirSync(path.join(G, 'visuals'), { recursive: true });
  const out = path.join(G, 'visuals', `${name}.webp`);
  await sharp(src).resize({ width: 1226, withoutEnlargement: true }).webp({ quality: 90 }).toFile(out);
  if (html) fs.copyFileSync(html, path.join(G, 'visuals', `${name}.html`));
  console.log('visual ->', out, html ? '(+ source)' : '');
} else if (kind === 'sheets') {
  await sheet(path.join(G, 'covers'), path.join(G, 'covers-sheet.jpg'), 4, 400);
  await sheet(path.join(G, 'visuals'), path.join(G, 'visuals-sheet.jpg'), 4, 360);
} else throw new Error('usage: gallery-add.mjs cover|visual|sheets ...');
