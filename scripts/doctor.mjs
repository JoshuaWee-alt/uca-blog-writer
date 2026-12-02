/**
 * Setup check for the uca-blog-writer skill. Run once on a new machine, and whenever a script fails oddly.
 *   node <skill>/scripts/doctor.mjs
 * Checks: Node version, node modules (npm install), a Chrome/Edge browser, Python + Pillow, ffmpeg/ffprobe, the .env
 * keys (presence only: values are never printed) and that Strapi answers with the API key.
 */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { SKILL, skillPath, env, ENV_FILE, browserPath, DRAFTS_DIR, EXPORT_DIR } from '../lib/config.mjs';

let bad = 0;
const ok = (m) => console.log('  ok   ' + m);
const no = (m, fix) => { bad++; console.log('  FAIL ' + m + (fix ? `\n       fix: ${fix}` : '')); };
const run = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); } catch { return null; } };

console.log(`uca-blog-writer doctor (${SKILL})`);
const major = Number(process.versions.node.split('.')[0]);
major >= 20 ? ok(`node ${process.versions.node}`) : no(`node ${process.versions.node} (need 20+)`, 'install Node.js LTS from nodejs.org');

for (const m of ['sharp', 'playwright-core', 'tsx']) {
  fs.existsSync(skillPath('node_modules', m)) ? ok(`module ${m}`) : no(`module ${m} missing`, `cd "${SKILL}" && npm install`);
}
try { const { default: sharp } = await import('sharp'); await sharp({ create: { width: 2, height: 2, channels: 3, background: '#fff' } }).png().toBuffer(); ok('sharp works'); }
catch (e) { no('sharp does not load: ' + e.message.split('\n')[0], `cd "${SKILL}" && npm install-scripts approve sharp esbuild && npm rebuild`); }

try { ok('browser ' + browserPath()); } catch (e) { no(e.message, 'install Chrome or Edge, or set BROWSER_PATH in .env'); }

const py = env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const pv = run(py, ['-c', 'import PIL,sys;print(sys.version.split()[0],PIL.__version__)']);
pv ? ok(`python + Pillow (${pv})`) : no(`python with Pillow not found (${py})`, 'install Python 3, then: pip install pillow python-docx (or set PYTHON in .env)');
run(py, ['-c', 'import docx']) !== null ? ok('python-docx (bulk caption docs)') : ok('python-docx not installed (fine if your agent has its own Word tool; else pip install python-docx)');
run('ffprobe', ['-version']) && run('ffmpeg', ['-version']) ? ok('ffmpeg + ffprobe') : no('ffmpeg/ffprobe not on PATH (cover checks need them)', 'winget install Gyan.FFmpeg  (macOS: brew install ffmpeg)');

ENV_FILE ? ok(`.env found (${ENV_FILE})`) : no('.env missing', 'copy .env.example to .env in the skill folder and fill in the keys (ONBOARDING.md)');
for (const k of ['STRAPI_URL', 'STRAPI_API_KEY', 'PREVIEW_SECRET']) {
  const has = k === 'STRAPI_API_KEY' ? (env.STRAPI_API_KEY || env.Strapi_API_Key) : env[k];
  has ? ok(`${k} set`) : no(`${k} not set in .env`, 'ask the CMS admin for it');
}
ok(`drafts folder: ${DRAFTS_DIR}${fs.existsSync(DRAFTS_DIR) ? '' : ' (will be created on first batch)'}`);
ok(`cover export folder: ${EXPORT_DIR || 'not set yet (asked on first export)'}`);
const prof = (await import('../lib/config.mjs')).loadProfile();
prof ? ok(`profile: ${prof.name ?? '?'} (author ${prof.authorId ?? '?'})`) : ok('profile: none yet (the agent asks who you are on first run)');

const base = env.STRAPI_URL?.replace(/\/$/, ''), token = env.STRAPI_API_KEY ?? env.Strapi_API_Key;
if (base && token) {
  try {
    const r = await fetch(`${base}/api/blog-posts?pagination[pageSize]=1&fields[0]=slug`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000) });
    r.ok ? ok(`Strapi answers (${r.status})`) : no(`Strapi returned ${r.status}`, r.status === 401 || r.status === 403 ? 'API key wrong or lacks blog-post permissions: ask the CMS admin' : 'check STRAPI_URL');
  } catch (e) { no('Strapi not reachable: ' + e.message, 'check the network / VPN and STRAPI_URL'); }
}
console.log(bad ? `\n${bad} problem(s). Fix them, then run doctor again.` : '\nAll good. Ask your agent: "write a blog on <title>".');
process.exitCode = bad ? 1 : 0;
