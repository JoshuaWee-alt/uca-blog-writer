/**
 * Who is using this copy of the skill: <skill>/.user.json (git-ignored, one per person).
 *   node <skill>/scripts/profile.mjs show
 *   node <skill>/scripts/profile.mjs set name="Jane Tran" authorId=12 exportDir="C:/Users/jane/Downloads"
 * "show" prints the profile, or FIRST RUN when there is none (then follow SKILL.md "First run").
 */
import fs from 'node:fs';
import { PROFILE_FILE, loadProfile } from '../lib/config.mjs';

const [cmd, ...pairs] = process.argv.slice(2);
if (cmd === 'show') {
  const p = loadProfile();
  console.log(p ? JSON.stringify(p, null, 2) : 'FIRST RUN: no profile yet (ask who the user is: SKILL.md "First run")');
} else if (cmd === 'set') {
  const p = loadProfile() ?? {};
  for (const kv of pairs) {
    const i = kv.indexOf('='); if (i < 1) throw new Error(`not key=value: ${kv}`);
    const k = kv.slice(0, i), v = kv.slice(i + 1);
    if (!['name', 'authorId', 'exportDir'].includes(k)) throw new Error(`unknown key ${k} (name, authorId, exportDir)`);
    p[k] = k === 'authorId' ? Number(v) : v.replace(/\\/g, '/');
  }
  fs.writeFileSync(PROFILE_FILE, JSON.stringify(p, null, 2) + '\n');
  console.log('saved', JSON.stringify(p));
} else throw new Error('usage: profile.mjs show | set key=value ...');
