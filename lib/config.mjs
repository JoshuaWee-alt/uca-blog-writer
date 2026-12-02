// Shared paths and settings for every script in this skill. Nothing here is machine-specific: the skill folder is
// found from this file's location, settings come from <skill>/.env (never committed; see .env.example), and the
// browser is found on the usual Windows / macOS / Linux install paths.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const skillPath = (...p) => path.join(SKILL, ...p);
export const skillUrl = (...p) => 'file:///' + skillPath(...p).replace(/\\/g, '/').replace(/^\//, '');

// .env: KEY=value lines. Looked for in order: UCA_BLOG_ENV (a path), <skill>/.env, then an existing Strapi .env
// (~/uca-strapi/.env), so anyone who already has the CMS keys needs no second copy. Values are never printed.
export const ENV_FILE = [process.env.UCA_BLOG_ENV, skillPath('.env'), path.join(os.homedir(), 'uca-strapi', '.env')]
  .find((f) => f && fs.existsSync(f)) || '';
export function loadEnv() {
  const f = ENV_FILE;
  const env = {};
  if (f) for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const i = l.indexOf('='); if (i < 1 || l.trim().startsWith('#')) continue;
    env[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^"|"$/g, '');
  }
  const KEYS = ['STRAPI_URL', 'STRAPI_API_KEY', 'PREVIEW_SECRET', 'UCA_DRAFTS_DIR', 'UCA_EXPORT_DIR', 'UCA_WEB_REPO', 'BROWSER_PATH', 'PYTHON'];
  for (const k of new Set([...Object.keys(env), ...KEYS])) if (process.env[k]) env[k] = process.env[k];
  return env;
}
const ENV = loadEnv();
const home = (p) => p && p.replace(/^~(?=$|[\\/])/, os.homedir());

// the person using this copy of the skill: <skill>/.user.json (git-ignored), written by scripts/profile.mjs on the
// first run. { name, authorId, exportDir }. Missing = first run: the agent asks (SKILL.md "First run").
export const PROFILE_FILE = skillPath('.user.json');
export function loadProfile() {
  try { return JSON.parse(fs.readFileSync(PROFILE_FILE, 'utf8').replace(/^﻿/, '')); } catch { return null; }
}
const PROFILE = loadProfile() ?? {};

// where batch folders go, and where exported cover images go (.env wins, then the profile; export asks when unset)
export const DRAFTS_DIR = home(ENV.UCA_DRAFTS_DIR) || path.join(os.homedir(), 'UCA Blogs', 'Drafts');
export const EXPORT_DIR = home(ENV.UCA_EXPORT_DIR) || home(PROFILE.exportDir) || '';
export const DOWNLOADS_DIR = path.join(os.homedir(), 'Downloads');
// optional: the website repo, only for legacy /wp-content/uploads images and the frozen posts.json in next-id
export const WEB_REPO = home(ENV.UCA_WEB_REPO) || '';

// node modules installed in the skill folder (npm install), so no other repo is needed
const req = createRequire(skillPath('package.json'));
export const need = (m) => {
  try { return req(m); } catch { throw new Error(`missing node module "${m}": run "npm install" in ${SKILL} (see ONBOARDING.md)`); }
};

// a Chromium browser for headless renders: BROWSER_PATH in .env wins, else the usual install paths
export function browserPath() {
  const c = [home(ENV.BROWSER_PATH),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe', path.join(os.homedir(), 'AppData/Local/Google/Chrome/Application/chrome.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'].filter(Boolean);
  const f = c.find((p) => fs.existsSync(p));
  if (!f) throw new Error('no Chrome or Edge found: install one or set BROWSER_PATH in .env');
  return f;
}
export const env = ENV;
