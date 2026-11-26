/**
 * Even out block spacing and upgrade the FAQ accordion in the AI post work files.
 *   node <skill>/scripts/spacing.mjs <draftDir|batchDir>
 * Spacing: paragraphs and lists 17px apart; no spacer after a list or before a paragraph
 * (gap above and below a list is the same); figures 24px above and below with no spacers;
 * every section break before a heading is 35px (17 + 18 spacer, or 24 + 11 after a figure);
 * an 18px spacer before the FAQ heading.
 * FAQ: one item always open (first by default), one at a time, fixed height so the page
 * doesn't move, no blue glow. Service-page links outside the FAQ are bold.
 * Safe to run twice.
 */
import fs from 'node:fs';
import path from 'node:path';

const [dir] = process.argv.slice(2);
if (!dir) throw new Error('usage: node <skill>/scripts/spacing.mjs <draftDir|batchDir>');

const SPACER = (h) => `<div style="height: ${h}px; margin: 0;" aria-hidden="true" class="wp-block-spacer"></div>`;
const SPACER_RE = /<div style="height: \d+px; margin: 0;" aria-hidden="true" class="wp-block-spacer"><\/div>/g;
const FAQ_JS = `<script>(function(){var s=document.currentScript,w=s&&s.previousElementSibling;if(!w||!w.classList.contains('uca-faq'))return;var it=[].slice.call(w.querySelectorAll('details.uca-faq-item'));if(!it.length)return;it.forEach(function(d){d.querySelector('summary').addEventListener('click',function(e){if(d.open){e.preventDefault();return;}it.forEach(function(x){if(x!==d)x.open=false;});});});function fit(){var cur=it.filter(function(d){return d.open;})[0]||it[0],m=0;w.style.minHeight='';it.forEach(function(d){it.forEach(function(x){x.open=x===d;});m=Math.max(m,w.offsetHeight);});it.forEach(function(x){x.open=x===cur;});w.style.minHeight=m+'px';}fit();var t;addEventListener('resize',function(){clearTimeout(t);t=setTimeout(fit,150);});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);})();</script>`;

for (const f of fs.readdirSync(dir).filter((x) => /^\d+\.html$/.test(x))) {
  const file = path.join(dir, f);
  let h = fs.readFileSync(file, 'utf8');
  const before = h;

  // 1. paragraph and list spacing 14 -> 17 (headings keep 14 to their text)
  h = h.replace(/<(p|ul|ol)( class="[^"]*")? style="([^"]*?)margin: 0 0 14px;/g, '<$1$2 style="$3margin: 0 0 17px;');
  // 2. figures: a little more air, no spacers
  h = h.replace(/<figure class="wp-block-image([^"]*)" style="margin: [^"]*;">/g, '<figure class="wp-block-image$1" style="margin: 24px 0;">');

  // 3. spacers: decide by the blocks on either side
  h = h.replace(SPACER_RE, (m, off, s) => {
    const prev = s.slice(0, off).match(/<\/(p|ul|ol|figure|h[1-6]|div|details|style|script)>\s*$/);
    const next = s.slice(off + m.length).match(/^\s*<([a-z0-9]+)/);
    const n = next?.[1];
    if (n === 'p' || n === 'ul' || n === 'ol' || n === 'figure') return '';
    if (prev?.[1] === 'figure' && /^h[1-6]$/.test(n ?? '')) return SPACER(11);
    return SPACER(18);
  });

  // 4. FAQ heading: same section break as any other heading
  h = h.replace(/(<\/(?:p|ul|ol|figure)>)\s*(?:<div style="height: \d+px; margin: 0;" aria-hidden="true" class="wp-block-spacer"><\/div>\s*)?<h2 class="wp-block-heading"( style="[^"]*")?>Frequently Asked Questions<\/h2>/,
    `$1\n\n\n\n${SPACER(18)}\n\n\n\n<h2 class="wp-block-heading" style="margin: 0 0 14px;">Frequently Asked Questions</h2>`);

  // 5. FAQ behaviour and styling
  h = h.replace(/\.uca-faq-item\[open\]\{border-color:#004bac;box-shadow:[^}]*\}/, '.uca-faq-item[open]{border-color:#004bac;box-shadow:0 14px 28px -22px rgba(6,37,94,.35)}');
  if (!h.includes('.uca-faq-item summary:focus')) {
    h = h.replace('.uca-faq-item summary::-webkit-details-marker{display:none}',
      '.uca-faq-item summary::-webkit-details-marker{display:none}\n.uca-faq-item summary{-webkit-tap-highlight-color:transparent}\n.uca-faq-item summary:focus{outline:none}\n.uca-faq-item summary:focus-visible{outline:2px solid #004bac;outline-offset:3px;border-radius:12px}');
  }
  let first = true;
  h = h.replace(/<details class="uca-faq-item"[^>]*>/g, () => {
    const tag = `<details class="uca-faq-item" name="uca-faq"${first ? ' open' : ''}>`;
    first = false;
    return tag;
  });
  h = h.replace(/(<div class="uca-faq">[\s\S]*?<\/details>\s*<\/div>)(\s*<script>\(function\(\)\{var s=document\.currentScript[\s\S]*?<\/script>)?/, `$1\n${FAQ_JS}`);

  // 6. service-page CTA links in the body are bold, like the closing one
  h = h.split('\n').map((line) => line.includes('uca-faq') ? line
    : line.replace(/<a href="https:\/\/www\.unitedconsulting\.asia\/our-services\/ai-services\/">(?!<strong>)([^<]+)<\/a>/g,
      '<a href="https://www.unitedconsulting.asia/our-services/ai-services/"><strong>$1</strong></a>')).join('\n');

  // 7. mid-article email CTA is bold as a whole, like the closing CTA
  h = h.replace(/(<p [^>]*>)(?!<strong>)([^<]*\? Email <a href="mailto:info@unitedconsulting\.asia">[\s\S]*?)<\/p>/g, '$1<strong>$2</strong></p>');

  if (h !== before) { fs.writeFileSync(file, h); console.log(`updated ${f}`); }
}
