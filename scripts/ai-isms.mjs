/**
 * The humanizer check without loading the avoid-ai-writing skill: runs its detector (pattern catalogue, read-only)
 * on each draft's text and prints a compact verdict plus the flagged phrases.
 *   node <skill>/scripts/ai-isms.mjs <draftDir|batchDir> [...]
 * House style wins conflicts (style JSON core.banned.humanizer_pass), so the bold-count flag is dropped:
 * bolded internal anchors and bold-lead list items are house canon.
 * Baseline (20 Nov 2026): the AI-series model post 5792 scores 1, "Minimal AI signals", HUMAN_ONLY.
 * Rewrite only the flagged spots, following references/ai-isms.md (never inject voice, facts or experience).
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { toText } from './to-text.mjs';

import { skillPath } from '../lib/config.mjs';
const DETECTOR = skillPath('vendor', 'avoid-ai-writing', 'bin', 'avoid-ai-writing.js'); // MIT, conorbronsdon/avoid-ai-writing
const roots = process.argv.slice(2);
if (!roots.length) throw new Error('usage: node ai-isms.mjs <draftDir|batchDir> [...]');
if (!fs.existsSync(DETECTOR)) throw new Error(`detector not found at ${DETECTOR}`);

const files = [];
const scan = (d, depth) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (depth < 2 && !/^(research|visuals|covers|checks|_|\.)/.test(f)) scan(p, depth + 1); continue; }
    if (/^\d+\.html$/.test(f)) files.push(p);
  }
};
roots.forEach((r) => (fs.statSync(r).isDirectory() ? scan(r, 0) : files.push(r)));
if (!files.length) { console.log('no <id>.html drafts found'); process.exit(1); }

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const md = /\.html?$/i.test(f) ? toText(raw) : raw; // a captions.md or .txt is scored as it is
  const r = JSON.parse(execFileSync(process.execPath, [DETECTOR, '--source-mode', 'rendered-markdown'], { input: md, encoding: 'utf8' }));
  const issues = (r.issues ?? []).filter((i) => !/bold phrases/i.test(i.text ?? ''));
  console.log(`\n${path.basename(f, '.html')} | score ${r.score} | ${r.label} | ${r.document_classification}`);
  issues.forEach((i) => console.log(`  ${i.severity ?? ''} ${i.type}: ${i.text}${i.suggestion ? ` -> ${i.suggestion}` : ''}`));
  // highlights are character spans into the text the detector scored
  (r.highlight_sentence_for_ai ?? []).slice(0, 5).forEach((s) => console.log(`  ${s.hitCount} hits: "${md.slice(s.start, s.end).replace(/\s+/g, ' ').slice(0, 160)}"`));
}
