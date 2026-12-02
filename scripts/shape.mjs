/**
 * shape.mjs: does the draft have the SHAPE of the live posts it sits beside? (added 1 Dec 2026)
 *
 * Built after post 6635 (Vietnam AI law): Hermes's draft and Claude's first rebuild both passed qa, the AI-isms
 * detector and their own visual scores, yet read worse than the live AI series. The gap was shape, not rules:
 * 4 H3s where siblings had 8-14, 19-word sentences, a statute number in the opening, a product name-drop.
 * This script measures that shape mechanically so any model, strong or weak, gets the same verdict.
 *
 *   node <skill>/scripts/shape.mjs <draft.html> [sibling.html | siblingDir]...
 *
 * Siblings: 2-3 live posts of the same series or post type, pulled read-only with `SP pull "<batch>/_model" <ids>`.
 * With no siblings it compares against the house baseline below (the 10 live AI posts, Nov 2026).
 * Output: one table (draft vs sibling range), then FAIL lines (fix all) and look lines (read the spot, decide).
 * Exit code 1 when any FAIL.
 */
import fs from 'node:fs';
import path from 'node:path';

const BASELINE = { h3Per1k: 3.5, avgSentence: 16, intLinks: 12, lists: 2, boldPerSection: 1 };
// AI assistants. Naming tools is allowed (Ian, 1 Dec 2026: Odoo, Gmail and the like are fine, neutrally); direct
// competitors are caught by qa via lib/competitors.json. This list only drives a `look`: one assistant named alone,
// again and again, reads like an endorsement; a few side by side reads as the market and sparks curiosity.
const PRODUCT_FAIL = ['ChatGPT', 'Gemini', 'Copilot', 'Claude', 'Midjourney', 'Perplexity', 'DeepSeek', 'OpenAI',
  'Anthropic', 'Grok', 'Jasper', 'Notion AI'];

const args = process.argv.slice(2);
if (!args.length) { console.error('usage: shape.mjs <draft.html> [sibling.html|dir]...'); process.exit(2); }
const [draftPath, ...sibArgs] = args;
const sibFiles = sibArgs.flatMap((a) => fs.statSync(a).isDirectory()
  ? fs.readdirSync(a).filter((f) => f.endsWith('.html')).map((f) => path.join(a, f)) : [a])
  .filter((f) => path.resolve(f) !== path.resolve(draftPath));

const strip = (s) => s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, "'").replace(/&[a-z#0-9]+;/gi, ' ')
  .replace(/\s+/g, ' ').trim();
const count = (s, re) => (s.match(re) || []).length;

function measure(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const faqAt = raw.search(/>\s*Frequently Asked Questions\s*</i);
  const body = faqAt > 0 ? raw.slice(0, faqAt) : raw;
  const text = strip(body);
  const words = text.split(' ').filter(Boolean).length;
  const paras = [...body.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => strip(m[1])).filter((t) => t.split(' ').length > 3);
  const sentences = paras.join(' ').split(/(?<=[.!?])\s+/).filter((s) => s.split(' ').length > 2);
  const avgSentence = sentences.length ? sentences.reduce((a, s) => a + s.split(' ').length, 0) / sentences.length : 0;
  const h2 = count(body, /<h2\b/gi), h3 = count(body, /<h3\b/gi);
  // bold per H2 section, outside links
  // (Conclusion and "How United Consulting Can Help" are exempt: their bold is the CTA)
  const sections = body.split(/<h2\b/i).slice(1).filter((s) => !/^[^>]*>\s*(Conclusion|How United Consulting)/i.test(s));
  const boldsBySection = sections.map((s) => count(s.replace(/<a\b[\s\S]*?<\/a>/gi, ''), /<(strong|b)\b[^>]*>/gi));
  const firstH2 = body.search(/<h2\b/i);
  const opening = paras.length ? paras[0] : '';
  const openingBlock = strip(firstH2 > 0 ? body.slice(0, firstH2) : '');
  return {
    file: path.basename(file), words, h2, h3, h3Per1k: words ? (h3 * 1000) / words : 0,
    lists: count(body, /<(ol|ul)\b/gi), ol: count(body, /<ol\b/gi), tables: count(body, /<table\b/gi),
    imgs: count(body, /<img\b/gi), intLinks: count(body, /href="(https?:\/\/(www\.)?unitedconsulting\.asia)?\/[^"]*"/gi),
    avgSentence, longSentences: sentences.filter((s) => s.split(' ').length > 30).length,
    longParas: paras.filter((p) => p.split(' ').length > 75).length,
    minBold: boldsBySection.length ? Math.min(...boldsBySection) : 0,
    emptyBoldSections: boldsBySection.filter((b) => b === 0).length,
    opening, openingWords: opening.split(' ').filter(Boolean).length, openingBlock, text: strip(body),
    products: PRODUCT_FAIL.filter((p) => new RegExp(`\\b${p}\\b`).test(strip(raw))),
    h3Text: [...body.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/gi)].map((m) => strip(m[1])),
  };
}

const d = measure(draftPath);
const sibs = sibFiles.map(measure);
const range = (k) => {
  if (!sibs.length) return null;
  const v = sibs.map((s) => s[k]);
  return [Math.min(...v), Math.max(...v)];
};
const f1 = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const rows = [
  ['words (no FAQ)', 'words'], ['H2', 'h2'], ['H3', 'h3'], ['H3 per 1,000 words', 'h3Per1k'], ['lists (ol+ul)', 'lists'],
  ['numbered lists', 'ol'], ['tables', 'tables'], ['images', 'imgs'], ['internal links', 'intLinks'],
  ['avg sentence (words)', 'avgSentence'], ['sentences > 30 words', 'longSentences'], ['paragraphs > 75 words', 'longParas'],
  ['H2 sections with 0 bold', 'emptyBoldSections'], ['opening paragraph words', 'openingWords'],
];
console.log(`shape: ${d.file}${sibs.length ? ` vs ${sibs.map((s) => s.file).join(', ')}` : ' vs house baseline (no siblings given)'}`);
for (const [label, k] of rows) {
  const r = range(k);
  console.log(`  ${label.padEnd(26)} ${f1(d[k]).padStart(6)}   ${r ? `siblings ${f1(r[0])}-${f1(r[1])}` : ''}`);
}

const fails = [], looks = [];
const h3Floor = sibs.length ? range('h3Per1k')[0] * 0.8 : BASELINE.h3Per1k;
if (d.h3Per1k < h3Floor) fails.push(`H3 density ${f1(d.h3Per1k)}/1k words < ${f1(h3Floor)}: break long H2 sections into question H3s the reader would ask (siblings: ${sibs.length ? f1(range('h3Per1k')[0]) + '-' + f1(range('h3Per1k')[1]) : 'baseline'})`);
const sentCap = sibs.length ? range('avgSentence')[1] + 1.5 : BASELINE.avgSentence + 1.5;
if (d.avgSentence > sentCap) fails.push(`average sentence ${f1(d.avgSentence)} words > ${f1(sentCap)}: split at "and/but/which", one idea per sentence`);
const linkFloor = sibs.length ? range('intLinks')[0] : BASELINE.intLinks;
if (d.intLinks < linkFloor) fails.push(`internal links ${d.intLinks} < ${linkFloor}: link every sibling and service page the post touches`);
if (d.products.length === 1) looks.push(`only one AI tool named (${d.products[0]}): fine if neutral; naming 2-3 side by side reads as the market, not a recommendation (references/preferences.md, naming)`);
if (d.emptyBoldSections > (sibs.length ? range('emptyBoldSections')[1] : 1)) fails.push(`${d.emptyBoldSections} H2 section(s) with no bold beyond links: bold the one rule, number or takeaway a skimmer must catch`);
if (sibs.length && range('ol')[0] > 0 && d.ol === 0) fails.push('no numbered list while every sibling has one: steps, checklists and ordered actions go in an <ol>');
if (d.imgs === 0) fails.push('no in-article visual');

// Opening (the part readers judge in 5 seconds): one concrete scene or problem in the reader's world, not a statute.
if (/\b\d{1,4}\/\d{4}\/[A-Z]|\bLaw No\.?|\bDecree\s+(No\.?\s*)?\d|\bCircular\s+\d/i.test(d.opening)) looks.push('opening paragraph cites a law/decree number: open on the reader\'s situation, bring the instrument in after');
if (!/\b(you|your)\b/i.test(d.opening)) looks.push('opening paragraph never says "you/your": put the reader in the scene');
if (d.openingWords > 70) looks.push(`opening paragraph ${d.openingWords} words: hooks in the siblings run 30-60`);
if (/^(in today|in an era|as (ai|technology))/i.test(d.opening)) looks.push('opening starts on an era line: start on the reader\'s question, a surprising fact, a claim or a moment');
// Self-narration (2 Dec 2026, post 6636): lines that announce the structure instead of saying the point.
const narr = (d.text.match(/[^.?!]*\b(this (guide|post|article) (sets out|explains|covers|walks|looks at)|the (list|table|chart) below (groups|shows|sets|compares|lists|breaks)|read (it|them) as an? |find yourself in (that|the|this))\b[^.?!]*[.?!]/gi) || []);
if (narr.length) looks.push(`narrates its own structure (${narr.length}): "${narr[0].trim().slice(0, 80)}": say the point instead`);
// Label H3s: the service H3s under "How United Consulting Can Help" may be labels; elsewhere use reader questions.
const labelH3 = d.h3Text.filter((t) => !/\?$/.test(t));
const labelShare = (m) => (m.h3Text.length ? m.h3Text.filter((t) => !/\?$/.test(t)).length / m.h3Text.length : 0);
const labelCap = sibs.length ? Math.max(...sibs.map(labelShare)) : 0.25;
if (labelShare(d) > labelCap + 0.05) looks.push(`${labelH3.length} of ${d.h3Text.length} H3s are labels, not questions (siblings up to ${Math.round(labelCap * 100)}%): ${labelH3.slice(0, 4).map((t) => `"${t}"`).join(', ')}`);
if (d.longParas > (sibs.length ? range('longParas')[1] : 1)) looks.push(`${d.longParas} paragraph(s) over 75 words: split at a sentence boundary`);

for (const f of fails) console.log('FAIL ' + f);
for (const l of looks) console.log('look ' + l);
if (!fails.length && !looks.length) console.log('ok   shape matches the siblings');
process.exit(fails.length ? 1 : 0);
