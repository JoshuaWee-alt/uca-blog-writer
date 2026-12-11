/**
 * Render in-article visual HTML files to sharp WebP (default since 20 Nov 2026; replaces <web>/tools/ai-posts/render-viz.mjs for blog visuals).
 *   node C:\Users\joshw\.agents\skills\uca-blog-strapi\scripts\render-viz.mjs <srcDir> <outDir> [name ...] [--scale 3] [--width 613]
 * Each <srcDir>/<name>.html is laid out at --width CSS px (613 = blog column design width) and captured at --scale
 * (default 3, so 1839px wide). Output: <outDir>/<name>.webp, LOSSLESS. Why: the old renderer exported lossy WebP q90 at 2x,
 * whose 4:2:0 chroma subsampling blurs small coloured text and the logo (Joshua, 20 Nov 2026: "too low quality").
 * Waits for webfonts and fails the file if a font in document.fonts did not load. One browser, one temp profile, removed in finally.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const REPO = 'C:/Users/joshw/united-consulting-website';
const req = createRequire(path.join(REPO, 'package.json'));
const { chromium } = req('playwright-core');
const sharp = req('sharp');

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return Number(v); };
const scale = opt('--scale', 3);
const width = opt('--width', 613);
const [srcDir, outDir, ...only] = args;
if (!srcDir || !outDir) throw new Error('usage: render-viz.mjs <srcDir> <outDir> [name ...] [--scale 3] [--width 613]');
const names = only.length ? only : fs.readdirSync(srcDir).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => fs.existsSync(p));
fs.mkdirSync(outDir, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'uca-viz-'));
let ctx;
let failed = 0;
try {
  ctx = await chromium.launchPersistentContext(profile, { executablePath: EDGE, headless: true, viewport: { width, height: 400 }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  for (const name of names) {
    await page.setViewportSize({ width, height: 400 });
    await page.goto('file:///' + path.resolve(srcDir, name + '.html').replace(/\\/g, '/'), { waitUntil: 'networkidle' });
    const bad = await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === 'error').map((f) => f.family + ' ' + f.weight); });
    const imgs = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
    if (bad.length || imgs.length) { console.log(`${name}: FAIL fonts ${bad.join(', ') || 'ok'} | images ${imgs.join(', ') || 'ok'}`); failed++; continue; }
    const h = await page.evaluate(() => Math.ceil(document.body.getBoundingClientRect().height));
    await page.setViewportSize({ width, height: h });
    const png = await page.screenshot({ fullPage: true });
    const out = path.join(outDir, `${name}.webp`);
    await sharp(png).webp({ lossless: true, effort: 6 }).toFile(out);
    const meta = await sharp(out).metadata();
    console.log(`${name}: ${meta.width}x${meta.height}, ${Math.round(fs.statSync(out).size / 1024)} KB`);
  }
} finally {
  await ctx?.close().catch(() => {});
  fs.rmSync(profile, { recursive: true, force: true });
}
if (failed) process.exit(1);
