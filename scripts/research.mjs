/**
 * Compact research helpers for UCA blogs. Node 18+, no dependencies. Keeps raw pages OUT of the agent's context:
 * results and page text go to files, only short summaries print.
 *
 *   node research.mjs queries "<seed>" [-o file.md]        real search phrasing from autocomplete (pain point -> queries)
 *   node research.mjs search "<q1>" ["<q2>" ...] [-o file.md] [-n 8]   web results: title | site | snippet | url
 *   node research.mjs ranking "<q>" ["<q2>"] [-o file.md] [-n 6]   what the top pages are titled and headed (title, meta,
 *                                                         H1-H3, size) + the phrasing they share: the keyword evidence
 *   node research.mjs ranking --urls <url1> <url2> ... [-o file.md]   the same analysis on URLs from your own web search
 *                                                         (use it when the script search hits a bot check)
 *   node research.mjs fetch <url> <outFile.txt>             readable page text to a file; prints title, date, words, opening
 *
 * Sources: autocomplete = Google suggest (gl=vn, en); search = DuckDuckGo HTML. Banned sources (Playbook 1) are marked.
 */
import fs from 'node:fs';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const BANNED_SOURCES = /(^|\.)vietnam\.vn$/;
let COMPETITORS = [];
try { COMPETITORS = JSON.parse(fs.readFileSync(new URL('../lib/competitors.json', import.meta.url), 'utf8')).tokens; } catch {}
const args = process.argv.slice(2);
const cmd = args.shift();
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const out = opt('-o');
const n = Number(opt('-n', 8));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const decode = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#0*39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const get = async (url, tries = 2, lang = true) => {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { headers: lang ? { 'User-Agent': UA, 'Accept-Language': 'en' } : { 'User-Agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.text();
    } catch (e) { if (i >= tries) throw e; await sleep(1500); }
  }
};
const emit = (s) => { if (out) fs.appendFileSync(out, s + '\n'); else console.log(s); };

if (cmd === 'queries') {
  const seed = args.join(' ').trim();
  if (!seed) throw new Error('usage: research.mjs queries "<seed>"');
  const variants = ['', 'how to ', 'what is ', 'why ', 'can ', 'is ', 'does ', 'cost of ', 'best way to '].map((p) => p + seed)
    .concat(['cost', 'requirements', 'vs', 'for foreigners', 'for small business', 'problems', 'process', 'law', '2026'].map((s) => `${seed} ${s}`));
  const seen = new Set();
  const found = [];
  for (const v of variants) {
    try {
      const j = JSON.parse(await get(`https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=vn&q=${encodeURIComponent(v)}`));
      for (const s of j[1] || []) if (!seen.has(s)) { seen.add(s); found.push(s); }
    } catch (e) { console.warn(`  (skip "${v}": ${e.message})`); }
    await sleep(250);
  }
  const q = found.filter((s) => /^(how|what|why|can|is|does|do|when|where|which|who|should)\b/.test(s));
  const rest = found.filter((s) => !q.includes(s));
  // appends: run several seeds into the same file
  emit(`# Real queries for "${seed}" (${found.length})\n\n## Questions (${q.length})\n${q.map((s) => '- ' + s).join('\n')}\n\n## Other phrasing (${rest.length})\n${rest.map((s) => '- ' + s).join('\n')}\n`);
  if (out) console.log(`${found.length} queries (${q.length} questions) for "${seed}" -> appended to ${out}`);
  if (!found.length) console.log('0 queries: autocomplete only knows short phrases. Shorten the seed to 2-4 words ("vietnam bank account", "open bank account vietnam") and run again.');
} else if (cmd === 'search' || cmd === 'ranking') {
  if (!args.length) throw new Error(`usage: research.mjs ${cmd} "<query>" [...] [-o file.md] [-n ${cmd === 'ranking' ? 6 : 8}]`);
  if (out) fs.writeFileSync(out, '');
  // one results page -> organic rows, or null on a bot check
  const ddg = async (q) => {
    const html = await get(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`, 0, false);
    if (!/result__a/.test(html)) return null;
    const rows = [];
    for (const b of html.split(/<div class="result results_links/).slice(1)) {
      const a = b.match(/class="result__a" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
      if (!a) continue;
      let url = a[1].replace(/&amp;/g, '&');
      const u = url.match(/[?&]uddg=([^&]+)/); if (u) url = decodeURIComponent(u[1]);
      if (/duckduckgo\.com\/y\.js|bing\.com\/aclick/.test(url)) continue; // ads
      const host = (() => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return '?'; } })();
      rows.push({ title: decode(a[2]), host, url, snip: decode(b.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/)?.[1] ?? '').slice(0, 180),
        banned: BANNED_SOURCES.test(host), competitor: COMPETITORS.some((c) => url.toLowerCase().includes(c)) });
    }
    return rows;
  };
  const BOT = cmd === 'ranking'
    ? 'BOT CHECK: the script search is blocked here. Do not retry it. Run your built-in web search for the same query, take the top 5-6 organic URLs (skip ads, banned sources), then: research.mjs ranking --urls <url1> <url2> ... -o <same file>. That gives the same title/heading/phrasing analysis.'
    : 'BOT CHECK or empty page: stopped. Do not retry; use the built-in web search tool (or the browser) for the rest.';
  const domains = {};
  let total = 0;
  const pages = []; // ranking: what the top pages are titled and headed
  const flag = (r) => (r.banned ? ' (BANNED SOURCE)' : '') + (r.competitor ? ' (COMPETITOR: study the phrasing, never cite or link)' : '');
  // --urls: analyse pages found with the agent's own web search (when the script search is bot-checked)
  const urlMode = cmd === 'ranking' && args[0] === '--urls';
  const queries = urlMode ? ['(urls from web search)'] : args;
  for (const q of queries) {
    let rows;
    if (urlMode) {
      rows = args.slice(1).map((url) => { const host = (() => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return '?'; } })();
        return { title: url, host, url, banned: BANNED_SOURCES.test(host), competitor: COMPETITORS.some((c) => url.toLowerCase().includes(c)) }; });
      if (!rows.length) throw new Error('usage: research.mjs ranking --urls <url1> <url2> ... [-o file.md]');
    } else {
      try { rows = await ddg(q); } catch (e) { emit(`## ${q}\n(failed: ${e.message})\n`); continue; }
      if (!rows) { emit(`## ${q}\n(${BOT})\n`); console.log(BOT); break; }
      rows = rows.slice(0, cmd === 'ranking' ? (Number(opt('-n', 0)) || Math.min(n, 6)) : n);
    }
    rows.forEach((r) => (domains[r.host] = (domains[r.host] || 0) + 1));
    total += rows.length;
    if (cmd === 'search') { emit(`## ${q}\n${rows.map((r) => `- ${r.title} | ${r.host}${flag(r)} | ${r.snip} | ${r.url}`).join('\n') || '(no results)'}\n`); await sleep(2500); continue; }
    emit(`# Ranking for "${q}"\n`);
    for (const [i, r] of rows.entries()) {
      let html = '';
      try { html = await get(r.url, 0); } catch (e) { emit(`## ${i + 1}. ${r.title} | ${r.host}${flag(r)}\n(fetch failed: ${e.message}; search title only)\n`); pages.push({ heads: [r.title] }); continue; }
      const BOILER = /^(contact|leave a (reply|comment)|related|recent|share|subscribe|online support|keep learning|categories|tags|search|menu|comments?|newsletter|follow us|frequently asked questions|faqs?)\b|©/i;
      const tag = (re) => [...html.matchAll(re)].map((m) => decode(m[1])).filter((s) => s && s.length < 160 && !BOILER.test(s));
      const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? r.title);
      const desc = decode(html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i)?.[1] ?? '');
      const h1 = tag(/<h1[^>]*>([\s\S]*?)<\/h1>/gi).slice(0, 2), h2 = tag(/<h2[^>]*>([\s\S]*?)<\/h2>/gi).slice(0, 14), h3 = tag(/<h3[^>]*>([\s\S]*?)<\/h3>/gi).slice(0, 10);
      const words = decode(html.replace(/<(script|style|nav|header|footer|aside)[\s\S]*?<\/\1>/gi, ' ')).split(/\s+/).length;
      emit(`## ${i + 1}. ${title} | ${r.host}${flag(r)} | ~${words} words on page\nmeta: ${desc}\nH1: ${h1.join(' / ')}\nH2: ${h2.join(' | ')}\nH3: ${h3.join(' | ')}\n`);
      pages.push({ heads: [title, ...h1, ...h2], h2 });
      await sleep(1200);
    }
    await sleep(2500);
  }
  if (cmd === 'ranking' && pages.length) {
    // phrases the top pages share in titles and headings (counted once per page): the vocabulary that is working
    const STOP = /^(the|a|an|and|or|of|to|in|for|on|with|your|you|how|what|why|is|are|do|does|can|our|us|it|its|by|at|from|this|that|vs|guide|2024|2025|2026|2027)$/;
    const df = {};
    for (const p of pages) {
      const seen = new Set();
      for (const h of p.heads) {
        const w = h.toLowerCase().replace(/[^\p{L}\p{N}’' ]/gu, ' ').split(/\s+/).filter(Boolean);
        for (let k = 2; k <= 4; k++) for (let j = 0; j + k <= w.length; j++) { const g = w.slice(j, j + k); if (!STOP.test(g[0]) && !STOP.test(g[k - 1])) seen.add(g.join(' ')); }
      }
      seen.forEach((g) => (df[g] = (df[g] || 0) + 1));
    }
    const shared = Object.entries(df).filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
      .filter(([g], i, a) => !a.slice(0, i).some(([h, c]) => h.includes(g) && c === df[g])).slice(0, 15);
    const h2s = pages.flatMap((p) => p.h2 ?? []);
    const qShare = h2s.length ? Math.round((100 * h2s.filter((h) => /\?$|^(how|what|why|when|which|who|can|is|do|does|should)\b/i.test(h)).length) / h2s.length) : 0;
    const years = pages.filter((p) => /20\d\d/.test(p.heads[0] ?? '')).length;
    const summary = `\n# Shared phrasing across ${pages.length} top pages\n${shared.map(([g, c]) => `- "${g}" in ${c} pages`).join('\n') || '- (no phrase in 2+ pages)'}\nStyle: ${qShare}% of H2s are questions; ${years}/${pages.length} titles carry a year.\n`;
    emit(summary);
    if (out) console.log(summary.trim());
  }
  if (out) console.log(`${total} results for ${args.length} queries -> ${out}\ntop sites: ${Object.entries(domains).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([d, c]) => `${d} ${c}`).join(', ')}`);
} else if (cmd === 'fetch') {
  const [url, file] = args;
  if (!url || !file) throw new Error('usage: research.mjs fetch <url> <outFile.txt>');
  const r0 = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en' }, redirect: 'follow', signal: AbortSignal.timeout(30000) });
  if (!r0.ok) { console.log(`FAILED: HTTP ${r0.status} for ${url} (bot-walled or gone: use another source for the same fact)`); process.exit(1); }
  const buf = Buffer.from(await r0.arrayBuffer());
  if (/pdf/i.test(r0.headers.get('content-type') ?? '') || buf.subarray(0, 5).toString() === '%PDF-') {
    const pdf = file.replace(/\.\w+$/, '') + '.pdf';
    fs.writeFileSync(pdf, buf);
    console.log(`PDF (${Math.round(buf.length / 1024)} KB) saved -> ${pdf}\nRead it with your agent's PDF reader (only the pages you need); this script does not extract PDF text.`);
    process.exit(0);
  }
  const html = buf.toString('utf8');
  const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '');
  const date = html.match(/(?:article:published_time|datePublished|pubdate|publish-date)["']?\s*(?:content=|:)\s*["']([^"']{8,30})/i)?.[1] ?? '';
  let body = html.match(/<article[\s\S]*<\/article>/i)?.[0] ?? html.match(/<main[\s\S]*<\/main>/i)?.[0] ?? html;
  body = body.replace(/<(script|style|noscript|svg|nav|header|footer|aside|form|iframe)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/(p|h[1-6]|li|tr|div|section|blockquote)>/gi, '\n').replace(/<br\s*\/?>/gi, '\n').replace(/<h([1-6])[^>]*>/gi, (m, l) => '\n' + '#'.repeat(Number(l)) + ' ');
  const lines = decode(body.replace(/\n/g, ' \u0001 ')).split('\u0001').map((s) => s.trim()).filter((s) => s.length > 30 || /^#/.test(s));
  const textOut = lines.join('\n');
  fs.writeFileSync(file, `SOURCE: ${url}\nTITLE: ${title}\nDATE: ${date}\n\n${textOut}\n`);
  const words = textOut.split(/\s+/).length;
  console.log(`${title}\n${date ? 'date ' + date + ' | ' : ''}${words} words -> ${file}\nopening: ${textOut.replace(/\n/g, ' ').slice(0, 350)}...`);
  if (words < 120 || /request rejected|access denied|just a moment|captcha|enable javascript/i.test(title + ' ' + textOut.slice(0, 400))) {
    console.log('WARNING: this looks like a block page, a listing page or a JS-only page, not the article. Do not use it as a source: open the article in your web/browser tool or pick another outlet.');
    process.exitCode = 1;
  }
} else {
  console.log('commands: queries "<seed>" | search "<q>"... [-o file] [-n 8] | ranking "<q>"... [-o file] [-n 6] | fetch <url> <outFile>');
  process.exitCode = 1;
}
