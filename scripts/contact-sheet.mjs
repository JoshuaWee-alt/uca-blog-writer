/**
 * Combine several images into ONE labelled sheet, so an agent looks at one picture instead of many.
 *   node C:\Users\joshw\.agents\skills\uca-blog-strapi\scripts\contact-sheet.mjs <out.png> <img1> <img2> ... [--cols 3] [--width 600]
 * Uses sharp from the website repo.
 */
import path from 'node:path';
import { createRequire } from 'node:module';

const sharp = createRequire('C:/Users/joshw/united-consulting-website/package.json')('sharp');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = Number(args[i + 1]); args.splice(i, 2); return v; };
let cols = opt("--cols", 3); const cellW = opt('--width', 600);
const [out, ...imgs] = args;
if (!out || !imgs.length) throw new Error('usage: contact-sheet.mjs <out.png> <img...> [--cols 3] [--width 600]');
const label = 28, pad = 12;
const cells = (await Promise.all(imgs.map(async (f) => {
  try {
    const buf = await sharp(f).resize({ width: cellW }).png().toBuffer();
    const { height } = await sharp(buf).metadata();
    return { f, buf, h: height };
  } catch (e) { console.log(`SKIPPED ${f}: not a readable image (${e.message.split('\n')[0]}). Re-download or delete it.`); return null; }
}))).filter(Boolean);
if (!cells.length) throw new Error('no readable images');
cols = Math.min(cols, cells.length);
const rows = Math.ceil(cells.length / cols);
const rowH = [...Array(rows)].map((_, r) => Math.max(...cells.slice(r * cols, r * cols + cols).map((c) => c.h)) + label + pad);
const W = cols * (cellW + pad) + pad, H = rowH.reduce((a, b) => a + b, pad);
const comp = [];
let y = pad;
for (let r = 0; r < rows; r++) {
  cells.slice(r * cols, r * cols + cols).forEach((c, k) => {
    const x = pad + k * (cellW + pad);
    const name = path.basename(c.f).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    comp.push({ input: Buffer.from(`<svg width="${cellW}" height="${label}"><text x="2" y="20" font-family="Arial" font-size="16" fill="#122344">${name}</text></svg>`), left: x, top: y });
    comp.push({ input: c.buf, left: x, top: y + label });
  });
  y += rowH[r];
}
await sharp({ create: { width: W, height: H, channels: 3, background: '#ffffff' } }).composite(comp).png().toFile(out);
console.log(`contact sheet: ${cells.length} images -> ${out} (${W}x${H})`);
