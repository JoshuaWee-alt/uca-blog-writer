/**
 * Monday News cover: the canon news cover with only the date line changed.
 *   node <skill>/scripts/render-news-cover.mjs <batch> <slug> "Week of 16–22 November 2026"
 * Writes <batch>/covers/Blog-Post-<slug>-cover-image(.png|.jpg|@2x.png) from templates/news-cover.html
 * (Oswald headline, HCMC skyline, logo plate, blue NEWS UPDATES chip). 2x render in Edge or Chrome, Lanczos down to 1200x675
 * with Python PIL (matches the canon anti-aliasing), JPEG q90, then check_cover.py against assets/canon-cover@2x.png
 * (series identity). One temp browser profile, removed in finally.
 */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
import { need, browserPath, env } from '../lib/config.mjs';
const BASE = SKILL;
const { chromium } = need('playwright-core');
const PY = env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const [batch, slug, tagline] = process.argv.slice(2);
if (!batch || !slug || !tagline) throw new Error('usage: render-news-cover.mjs <batch> <slug> "<tagline>"');
const outDir = path.join(batch, 'covers'); fs.mkdirSync(outDir, { recursive: true });
const base = path.join(outDir, `Blog-Post-${slug}-cover-image`);
let html = fs.readFileSync(path.join(SKILL, 'templates/news-cover.html'), 'utf8')
  .replace('__PHOTO__', pathToFileURL(path.join(SKILL, 'assets/hcmc_skyline_cc0.jpg')).href)
  .replace('__LOGO__', pathToFileURL(path.join(BASE, 'assets/uca-logo-horizontal.png')).href)
  .replace('__TAGLINE__', tagline.replace(/&/g, '&amp;').replace(/</g, '&lt;'));
if (/__[A-Z]+__/.test(html)) throw new Error('unresolved placeholder');
const EDGE = browserPath();
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'uca-news-cover-')); let ctx;
try {
  const tmp = path.join(profile, 'cover.html'); fs.writeFileSync(tmp, html);
  ctx = await chromium.launchPersistentContext(profile, { executablePath: EDGE, headless: true, viewport: { width: 1200, height: 675 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const st = await page.evaluate(() => ({ imgs: [...document.images].every((i) => i.naturalWidth > 0), oswald: document.fonts.check("600 62px 'Oswald'") }));
  if (!st.imgs || !st.oswald) throw new Error('image or Oswald font failed to load: ' + JSON.stringify(st));
  await page.screenshot({ path: base + '@2x.png' });
} finally { if (ctx) await ctx.close(); fs.rmSync(profile, { recursive: true, force: true }); }
execFileSync(PY, ['-c', `from PIL import Image\nm=Image.open(r'${base}@2x.png').convert('RGB').resize((1200,675),Image.LANCZOS)\nm.save(r'${base}.png')\nm.save(r'${base}.jpg',quality=90,optimize=True,progressive=True)`], { stdio: 'inherit' });
const out = execFileSync(PY, [path.join(BASE, 'scripts/check_cover.py'), base + '@2x.png', path.join(SKILL, 'assets/canon-cover@2x.png')], { encoding: 'utf8' });
console.log(out.split('\n').slice(-12).join('\n'));
console.log('cover:', base + '.jpg');
