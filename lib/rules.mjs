// Shared house-rule checks for UCA blog posts (style JSON + the SEO rules).
// Used by scripts/qa.mjs (draft files) and scripts/strapi.mts audit (what Strapi holds).
import fs from 'node:fs';

import { skillPath } from './config.mjs';
export const STYLE = skillPath('references', 'style.json');

export const text = (h) => h.replace(/<(style|script)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, '’').replace(/&#8216;|&lsquo;/g, '‘')
  .replace(/&#8220;|&ldquo;/g, '“').replace(/&#8221;|&rdquo;/g, '”').replace(/&#[0-9]+;|&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();

// service pages: /our-services/... plus the root-level service pages (marketing, permits, sourcing, health check)
const SERVICE = /unitedconsulting\.asia\/(our-services\/|marketing-strategy-campaigns|compliance-licensing-permits|supply-chain-sourcing-advisory|business-health-check)/;
// the FAQ heading and everything after it (the spacer before the heading may stay; it holds no words)
const FAQ_START = /<h2[^>]*>(?:<span[^>]*><\/span>)?Frequently Asked Questions[\s\S]*$/;

// banned phrases come from the vault style JSON so the rules live in one place
export function loadBanned() {
  try {
    return JSON.parse(fs.readFileSync(STYLE, 'utf8')).core.banned.phrases
      .map((p) => p.replace(/\(.*?\)/g, '').replace(/\.\.\.|…/g, ''))
      .flatMap((p) => p.split(/\s*\/\s*/))
      .map((p) => p.replace(/['"‘’“”.]/g, '').trim().toLowerCase())
      .filter((p) => p.length > 3 && !/^our|^uca$|\bx\b/.test(p));
  } catch { console.warn('style JSON not found; banned-phrase check skipped'); return []; }
}

export function loadCompetitors() {
  try { return JSON.parse(fs.readFileSync(new URL('./competitors.json', import.meta.url), 'utf8')).tokens; } catch { return []; }
}

export function loadCompetitorNames() {
  try { return JSON.parse(fs.readFileSync(new URL('./competitors.json', import.meta.url), 'utf8')).names || []; } catch { return []; }
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// p = { id, slug, title, contentHtml, seo: { title, description, focusKeyword } }
export function checkPost(p, BANNED = loadBanned()) {
  const h = p.contentHtml;
  const issues = [];
  const title = text(p.title);
  const seoTitle = p.seo?.title ?? '';
  const desc = p.seo?.description ?? '';
  const kw = (p.seo?.focusKeyword ?? '').toLowerCase();

  // title, year, meta
  const year = title.match(/20\d\d/)?.[0];
  if (!year) issues.push('no year in title');
  else if (!seoTitle.includes(year)) issues.push(`SEO title lacks ${year}`);
  if (seoTitle.length > 60) issues.push(`SEO title ${seoTitle.length} chars (max 60)`);
  if (/\b(best|proven|ultimate)\b/i.test(seoTitle)) issues.push('clickbait word in SEO title');
  if (desc.length < 140 || desc.length > 158) issues.push(`description ${desc.length} chars (140-158)`);

  // main search phrase
  const body = h.replace(/<div id="ez-toc-container"[\s\S]*?<\/nav>\s*<\/div>/, '');
  if (!kw) issues.push('no focus keyword');
  else {
    const firstP = text(body.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '').toLowerCase();
    const h2s = [...body.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => text(m[1]).toLowerCase());
    if (!title.toLowerCase().includes(kw)) issues.push(`keyword "${kw}" not in title`);
    if (!firstP.includes(kw)) issues.push(`keyword "${kw}" not in first paragraph`);
    if (!h2s.some((x) => x.includes(kw))) issues.push(`keyword "${kw}" not in any H2`);
  }

  // links
  if (!SERVICE.test(body)) issues.push('no service-page link');
  const sections = body.split(/<h2[^>]*>/);
  sections.forEach((s, i) => {
    const targets = [...s.replace(/<div class="uca-faq">[\s\S]*$/, '').matchAll(/href="https:\/\/www\.unitedconsulting\.asia\/blog\/([^"/#]+)\/?"/g)].map((m) => m[1]);
    if (targets.includes(p.slug)) issues.push(`links to itself (section ${i})`);
    const dup = targets.filter((t, k) => targets.indexOf(t) !== k);
    if (dup.length) issues.push(`same post linked twice in section ${i}: ${[...new Set(dup)].join(', ')}`);
  });

  // opening section (everything before the first H2): at least 2 internal links (service page or sibling post) and
  // 1 external source link (editor, 20 Nov 2026). Monday News is exempt.
  if (!/week-in-review/.test(p.slug ?? '')) {
    const open = sections[0] ?? '';
    const hrefs = [...open.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
    const inn = hrefs.filter((u) => /unitedconsulting\.asia/.test(u)).length;
    const ext = hrefs.length - inn;
    if (inn < 2 || ext < 1) issues.push(`opening section has ${inn} internal + ${ext} external links (want 2+ internal, 1+ external)`);
  }

  // CTAs
  const mailtos = [...body.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].filter((m) => m[1].includes('mailto:') && !m[0].includes('uca-faq')).map((m) => m[1].trim());
  if (mailtos.length !== 2) issues.push(`${mailtos.length} mailto CTAs (want 2)`);
  if (mailtos.some((m) => !/^<strong>[\s\S]*<\/strong>$/.test(m))) issues.push('a mailto CTA is not fully bold');

  // FAQ
  const faqIdx = body.search(/<h2[^>]*>(?:<span[^>]*><\/span>)?Frequently Asked Questions/);
  const items = [...body.matchAll(/<details class="uca-faq-item"([^>]*)>/g)];
  if (faqIdx < 0) issues.push('no FAQ');
  else {
    if (items.length < 3 || items.length > 5) issues.push(`${items.length} FAQ questions (3-5)`);
    if (!/\bopen\b/.test(items[0]?.[1] ?? '')) issues.push('first FAQ not open');
    if (!body.includes('document.currentScript')) issues.push('FAQ script missing (run spacing.mjs)');
    const lastCta = body.lastIndexOf('mailto:');
    if (lastCta > faqIdx && !body.slice(faqIdx).match(/uca-faq[\s\S]*mailto:/)) issues.push('closing CTA after the FAQ');
  }

  // writing
  const t = text(body);
  if (/[—–]/.test(t)) issues.push('em or en dash in text');
  if (/\breported by\b|\baccording to\b|\(Source:/i.test(t)) issues.push('"reported by"/"according to" phrasing');
  if (/!/.test(text(body.replace(/<div class="uca-faq">[\s\S]*$/, '')).replace(/<!--/g, ''))) issues.push('exclamation mark');
  const prose = t;
  if (/\bUCA\b/.test(prose)) issues.push('"UCA" in prose (write "United Consulting")');
  if (/\bour (\w+ )?team\b/i.test(prose)) issues.push('"our team" / "our X team" in prose');
  for (const ph of BANNED) if (new RegExp(`\\b${esc(ph)}\\b`, 'i').test(prose)) issues.push(`banned phrase "${ph}"`);
  if (/href="https:\/\/www\.unitedconsulting\.asia\/blog\/united-consulting-blog-1\//.test(body)) issues.push('old /blog/united-consulting-blog-1/ link format');
  const extBold = [...body.matchAll(/<a href="https?:\/\/(?!www\.unitedconsulting\.asia)[^"]*"[^>]*>\s*<strong>/g)].length;
  if (extBold) issues.push(`${extBold} external link(s) bolded (external anchors stay plain)`);
  for (const c of loadCompetitors()) if (h.toLowerCase().includes(c)) issues.push(`competitor "${c}" named or linked (Playbook 1: de-name, re-home the link)`);
  for (const n of loadCompetitorNames()) if (new RegExp(`\\b${esc(n)}\\b`, 'i').test(h)) issues.push(`competitor "${n}" named (direct competitor: de-name it)`);
  // acronyms (style JSON core.readability.acronyms): "Full Form (ABBR)" on first body use, short form after.
  // Headings count too: they may use the short form only once the body has expanded it. Added 20 Nov 2026 after a
  // partner draft used PT PMA, KBLI and IDR several times before spelling them out and nothing caught it.
  for (const m of acronymIssues(body)) issues.push(m);

  // length counts the body without the FAQ (style JSON core.length): floor 1,350, around 1,500-2,000, over when needed
  const words = text(body.replace(FAQ_START, '')).split(' ').filter((w) => /[a-z]/i.test(w)).length;
  if (words < 1350) issues.push(`${words} words without the FAQ (floor 1,350)`);

  // spacing
  if (/<(p|ul|ol)\b[^>]*margin: 0 0 14px/.test(body)) issues.push('old 14px paragraph/list margin (run spacing.mjs)');
  if (/class="wp-block-spacer"><\/div>\s*<(p|ul|ol|figure)\b/.test(body)) issues.push('spacer before a paragraph, list or image');
  if (/<figure class="wp-block-image[^"]*" style="margin: 0 0 14px;/.test(body)) issues.push('old figure margin');

  return { issues, words, faqs: items.length };
}

// Readability and flow signals for drafts (advisory: they point the reader gate at likely trouble).
// Thresholds are set against the AI-series model posts (5784-5793, measured 20 Nov 2026): a note fires only where
// a draft is worse than those posts, so agents do not "fix" prose the house already treats as good.
const syll = (w) => { w = w.toLowerCase().replace(/[^a-z]/g, ''); if (w.length <= 3) return 1; w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, ''); return Math.max(1, (w.match(/[aeiouy]{1,2}/g) || []).length); };
const SPELLED = /\b(ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/i;
const OUTLET_REPORTED = /\b(reported|said|says|wrote|announced)\b/i;

export function flow(h, kw = "") {
  const body = h.replace(FAQ_START, '').replace(/<(style|script)[\s\S]*?<\/\1>/g, '');
  const paras = [...body.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => ({ html: m[1], t: text(m[1]) })).filter((p) => p.t);
  const notes = [];
  const all = paras.map((p) => p.t).join(' ');
  const sentences = all.split(/(?<=[.?])\s+(?=[A-Z“‘"])/).filter((s) => /[a-z]/i.test(s));
  const words = all.split(/\s+/).filter((w) => /[a-z]/i.test(w));
  const fk = 0.39 * (words.length / Math.max(sentences.length, 1)) + 11.8 * (words.reduce((a, w) => a + syll(w), 0) / Math.max(words.length, 1)) - 15.59;
  const bodyWords = text(body).split(' ').filter((w) => /[a-z]/i.test(w)).length;
  if (bodyWords > 2000) notes.push(`${bodyWords} words without the FAQ: over ~2,000 is fine when the detail is needed; say why in the hand-back and check nothing repeats`);
  // the TL;DR is exempt (style JSON core.tldr); the model posts have 0-8 long sentences, usually ~3
  const proseS = paras.filter((p) => !/^TL;DR/.test(p.t)).map((p) => p.t).join(' ').split(/(?<=[.?])\s+(?=[A-Z“‘"])/);
  const longS = proseS.filter((s) => s.split(/\s+/).length > 30);
  if (longS.length > 5) notes.push(`${longS.length} sentences over 30 words outside the TL;DR (model posts: ~3), e.g. "${longS[0].slice(0, 90)}..."`);
  const longP = paras.filter((p) => !/TL;DR|TL;DR/.test(p.t) && p.t.split(/\s+/).length > 75);
  if (longP.length) notes.push(`${longP.length} paragraph(s) over 75 words, e.g. "${longP[0].t.slice(0, 70)}..."`);
  const notX = (all.match(/\bnot [^.,;]{2,40}, (it is|it's|but)\b/gi) || []).length;
  if (notX > 2) notes.push(`"not X, it is Y" contrast used ${notX} times (max 2)`);
  const openers = {};
  paras.forEach((p) => { const k = p.t.split(/\s+/).slice(0, 2).join(' ').toLowerCase(); if (k.length > 4) openers[k] = (openers[k] || 0) + 1; });
  const rep = Object.entries(openers).filter(([, n]) => n >= 3).map(([k, n]) => `"${k}..." x${n}`);
  if (rep.length) notes.push(`repeated paragraph openers: ${rep.join(', ')}`);
  const spelled = paras.filter((p) => SPELLED.test(p.t)).length;
  if (spelled) notes.push(`${spelled} paragraph(s) with spelled-out numbers 10+ (use digits)`);
  const colonHits = [...all.matchAll(/(\S+ \S+[a-z][:;]) ([A-Z][a-z]+)/g)].filter((m) => !/^(I|Vietnam|Vietnamese|English|Decree|Law|Circular|Article|Step|Rule)$/.test(m[2]));
  if (colonHits.length) notes.push(`${colonHits.length} capital(s) after a colon/semicolon (lowercase in prose; proper nouns and a new full sentence are fine), e.g. ${colonHits.slice(0, 3).map((m) => `"${m[1]} ${m[2]}"`).join(', ')}`);
  // bolding (SKILL section 0 item 4): each H2 section wants 1-2 bold phrases beyond link anchors and the CTAs
  const thin = body.split(/<h2[^>]*>/).slice(1).map((s) => ({ h: text(s.split('</h2>')[0]), n: (s.replace(/<a [^>]*>[\s\S]*?<\/a>/g, '').replace(/<p[^>]*>\s*<strong>[\s\S]*?mailto[\s\S]*?<\/p>/g, '').match(/<strong>/g) || []).length }))
    .filter((s) => s.n === 0 && !/^(conclusion|frequently asked)/i.test(s.h));
  if (thin.length) notes.push(`${thin.length} H2 section(s) with no bold beyond links (aim 1-2: the key term, rule or number): ${thin.slice(0, 4).map((s) => `"${s.h.slice(0, 50)}"`).join(', ')}`);
  // 3-item chains are normal in the model posts (6-12 per post); 4+ items in one prose sentence usually wants a list
  const chainP = paras.filter((p) => !/^TL;DR/.test(p.t) && /\b\w+(?: \w+)?, \w+(?: \w+)?, \w+(?: \w+)?,? (and|or) \w+/.test(p.t));
  if (chainP.length > 3) notes.push(`${chainP.length} paragraphs with comma chains of 4+ items (model posts: 0-5; would a list read faster?), e.g. "${chainP[0].t.slice(0, 70)}..."`);
  const bare = paras.filter((p) => OUTLET_REPORTED.test(p.t) && /\b[A-Z][a-z]+ (?:News|Times|Post|Agency|Ministry|Reuters|Bloomberg)\b/.test(p.t) && !/<a /.test(p.html)).length;
  if (bare) notes.push(`${bare} paragraph(s) with an outlet attribution but no link`);
  // theme repeats: the same 4-word phrase in 3+ different H2 sections
  const secs = body.split(/<h2[^>]*>/).map((s) => text(s).toLowerCase().split(/\s+/));
  const seen = {};
  secs.forEach((ws, i) => { const local = new Set(); for (let k = 0; k + 3 < ws.length; k++) { const g = ws.slice(k, k + 4).join(' '); if (/^[a-z’' ]+$/.test(g) && !/^(the|a|an|and|of|to|in|for|is|it|that|this|with|on|you|your) /.test(g)) local.add(g); } local.forEach((g) => (seen[g] ||= new Set()).add(i)); });
  const themes = Object.entries(seen).filter(([g, s]) => s.size >= 3 && !(kw && (kw.includes(g) || g.includes(kw.toLowerCase())))).map(([g]) => g).slice(0, 5);
  if (themes.length) notes.push(`phrases repeated across 3+ sections (theme repeats?): ${themes.map((g) => `"${g}"`).join(', ')}`);
  return { fk: Math.round(fk * 10) / 10, sentences: sentences.length, notes };
}

// Acronym order and form (FAIL lines). Reads the body text in order, FAQ, <style> and <script> excluded.
export function acronymIssues(h) {
  const t = text(h.replace(FAQ_START, '').replace(/<(style|script)[\s\S]*?<\/\1>/g, ''));
  const out = [];
  const defs = new Map();
  // a definition: lowercase/comma/quote, space, then (ABBR), e.g. "Online Single Submission (OSS)"
  for (const m of t.matchAll(/[a-z,’'] \(([A-Z][A-Z0-9&]{1,6}(?: [A-Z]{2,6})?)\)/g)) {
    const a = m[1];
    if (defs.has(a)) { out.push(`acronym "${a}" spelled out twice`); continue; }
    defs.set(a, m.index);
  }
  for (const [a, at] of defs) {
    const re = new RegExp('(?<![A-Za-z0-9])' + a.replace(/[.*+?^${}()|[\]\\&]/g, '\\$&') + '(?![A-Za-z0-9])');
    const first = t.search(re);
    if (first >= 0 && first < at) out.push(`acronym "${a}" used before its spelled-out form (write "Full Form (${a})" at the first use)`);
  }
  // the reverse gloss "ABBR (Full Form)" is not house style
  for (const m of t.matchAll(/(?<![A-Za-z])([A-Z][A-Z0-9]{1,6}(?: [A-Z]{2,6})?) \(([A-Z][a-z]+(?: [A-Za-z]+){1,7})\)/g))
    out.push(`acronym-first gloss "${m[1]} (${m[2]})": write "${m[2]} (${m[1]})"`);
  return out;
}
