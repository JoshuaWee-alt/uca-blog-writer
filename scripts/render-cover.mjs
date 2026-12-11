/**
 * Render UCA blog covers from the house template, then check them and make one contact sheet.
 *   node C:\Users\joshw\.agents\skills\uca-blog-strapi\scripts\render-cover.mjs <covers.json> <outDir> [--draft]
 *
 * covers.json = [{ "name": "work-permit-2026", "photo": "C:/.../backdrop.jpg", "tag": "BUSINESS INSIGHTS",
 *                  "headline": "WORK PERMITS IN *VIETNAM*|WHAT CHANGES IN 2026", "tagline": "One line, max ~760px",
 *                  "css": "optional extra CSS, e.g. the news variant or a per-photo .photo filter" }, ...]
 *   headline: "|" = line break, *word* = the green highlight box (one per headline). Uppercase is applied by the template.
 * Writes <outDir>/<name>.png + .jpg (1200x675, JPEG q90), <name>@2x.png (master), and contact-sheet.png.
 * Runs check_cover.py over ALL masters in one call (series identity). --draft skips the checks (quick wording drafts).
 * Uses playwright-core + sharp from the website repo; Edge or Chrome as the browser; one temp profile, removed in finally.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'C:/Users/joshw/united-consulting-website';
const req = createRequire(path.join(REPO, 'package.json'));
const { chromium } = req('playwright-core');
const sharp = req('sharp');

const [specFile, outDir, flag] = process.argv.slice(2);
if (!specFile || !outDir) throw new Error('usage: render-cover.mjs <covers.json> <outDir> [--draft]');
const covers = JSON.parse(fs.readFileSync(specFile, 'utf8'));
const template = fs.readFileSync(path.join(SKILL, 'templates/cover-template.html'), 'utf8');
const logo = path.join(SKILL, 'assets/uca-logo-horizontal.png');
if (!fs.existsSync(logo)) throw new Error('logo missing: ' + logo);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const src = (p) => (/^https?:/.test(p) ? p : pathToFileURL(path.resolve(path.dirname(specFile), p)).href);
fs.mkdirSync(outDir, { recursive: true });

const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => fs.existsSync(p));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'uca-cover-'));
const masters = [];
let ctx;
try {
  ctx = await chromium.launchPersistentContext(profile, { executablePath: EDGE, headless: true, viewport: { width: 1200, height: 675 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  for (const c of covers) {
    if (!/^https?:/.test(c.photo) && !fs.existsSync(path.resolve(path.dirname(specFile), c.photo))) throw new Error(`${c.name}: photo not found ${c.photo}`);
    const headline = c.headline.split('|').map((l) => esc(l).replace(/\*([^*]+)\*/g, "<span class='hl'>$1</span>")).join('<br>');
    let html = template.replace('__PHOTO__', src(c.photo)).replace('__LOGO__', pathToFileURL(logo).href)
      .replace('__TAG_TEXT__', esc(c.tag)).replace('__HEADLINE_HTML__', headline).replace('__TAGLINE__', esc(c.tagline));
    if (c.css) html = html.replace('</style>', `${c.css}\n</style>`);
    const left = html.match(/__[A-Z_]+__/g);
    if (left) throw new Error(`${c.name}: unresolved placeholders ${left.join(', ')}`);
    if (/<circle/.test(html)) throw new Error(`${c.name}: frame rings present (removed from the house system)`);
    const tmp = path.join(profile, `${c.name}.html`);
    fs.writeFileSync(tmp, html);
    await page.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const state = await page.evaluate(() => ({
      imgs: [...document.images].map((i) => [i.className, i.complete && i.naturalWidth > 0]),
      oswald: document.fonts.check("600 62px 'Oswald'"), barlow: document.fonts.check("500 34px 'Barlow'"),
      widest: Math.max(...[...document.querySelectorAll('.headline')].map((e) => e.scrollWidth)),
    }));
    const bad = state.imgs.filter(([, ok]) => !ok).map(([k]) => k);
    if (bad.length) throw new Error(`${c.name}: image(s) failed to load: ${bad.join(', ')}`);
    if (!state.oswald || !state.barlow) throw new Error(`${c.name}: webfont fell back (Oswald ${state.oswald}, Barlow ${state.barlow}); check the network and re-run`);
    const master = path.join(outDir, `${c.name}@2x.png`);
    await page.screenshot({ path: master, clip: { x: 0, y: 0, width: 1200, height: 675 } });
    const img = sharp(master).resize(1200, 675, { kernel: 'lanczos3' });
    await img.clone().png().toFile(path.join(outDir, `${c.name}.png`));
    await img.clone().jpeg({ quality: 90, mozjpeg: true }).toFile(path.join(outDir, `${c.name}.jpg`));
    masters.push(master);
    console.log(`${c.name}: rendered`);
  }
} finally {
  if (ctx) await ctx.close().catch(() => {});
  fs.rmSync(profile, { recursive: true, force: true });
}

// one contact sheet to look at instead of N separate images
execFileSync(process.execPath, [path.join(SKILL, 'scripts/contact-sheet.mjs'), path.join(outDir, 'contact-sheet.png'), ...covers.map((c) => path.join(outDir, `${c.name}.png`))], { stdio: 'inherit' });

// the checks run on drafts too, so wording that will not fit is fixed BEFORE it is shown for approval
// (pilot 26 Nov 2026: an approved tagline failed the final render)
if (flag === '--draft') console.log('\nDRAFT CHECK (fix any FAIL before showing the wording for approval):');
try {
  const outp = execFileSync(process.env.PYTHON || 'python', [path.join(SKILL, 'scripts/check_cover.py'), ...masters], { encoding: 'utf8' });
  const lines = outp.split('\n');
  console.log(lines.filter((l) => /FAIL|DIFFER|ALL CHECKS|series identity|UNIFORM|IDENTICAL/.test(l)).join('\n'));
} catch (e) { console.log(((e.stdout || '') + (e.stderr || '')).split('\n').filter((l) => /FAIL|DIFFER|ALL CHECKS|Error|error/.test(l)).join('\n')); process.exitCode = 1; }
