/**
 * Content processing applied when a post is saved from the admin or the
 * publishing API – the equivalent of the WordPress `the_content` filters the
 * site relied on (Easy Table of Contents: heading anchors + TOC block).
 */
import type { TocSettings } from './types';
import { decodeEntities, stripTags } from '../render/escape';

/** Easy TOC header (title + toggle) exactly as the plugin printed it. */
const TOC_HEAD = `<div id="ez-toc-container" class="ez-toc-v2_0_89 ez-toc-wrap-left counter-hierarchy ez-toc-counter ez-toc-transparent ez-toc-container-direction">
<div class="ez-toc-title-container">
<p class="ez-toc-title" style="cursor:inherit">Table of Contents</p>
<span class="ez-toc-title-toggle"><a href="#" class="ez-toc-pull-right ez-toc-btn ez-toc-btn-xs ez-toc-btn-default ez-toc-toggle" aria-label="Toggle Table of Content"><span class="ez-toc-js-icon-con"><span class=""><span class="eztoc-hide" style="display:none;">Toggle</span><span class="ez-toc-icon-toggle-span"><svg style="fill: #999;color:#999" xmlns="http://www.w3.org/2000/svg" class="list-377408" width="20px" height="20px" viewBox="0 0 24 24" fill="none"><path d="M6 6H4v2h2V6zm14 0H8v2h12V6zM4 11h2v2H4v-2zm16 0H8v2h12v-2zM4 16h2v2H4v-2zm16 0H8v2h12v-2z" fill="currentColor"></path></svg><svg style="fill: #999;color:#999" class="arrow-unsorted-368013" xmlns="http://www.w3.org/2000/svg" width="10px" height="10px" viewBox="0 0 24 24" version="1.2" baseProfile="tiny"><path d="M18.2 9.3l-6.2-6.3-6.2 6.3c-.2.2-.3.4-.3.7s.1.5.3.7c.2.2.4.3.7.3h11c.3 0 .5-.1.7-.3.2-.2.3-.5.3-.7s-.1-.5-.3-.7zM5.8 14.7l6.2 6.3 6.2-6.3c.2-.2.3-.5.3-.7s-.1-.5-.3-.7c-.2-.2-.4-.3-.7-.3h-11c-.3 0-.5.1-.7.3-.2.2-.3.5-.3.7s.1.5.3.7z"/></svg></span></span></span></a></span></div>
`;
const MIN_HEADINGS = 2;

export const DEFAULT_TOC: TocSettings = { enabled: true, headingLevels: [2, 3, 4, 5, 6] };

/** Remove a previously generated TOC block and heading anchors. */
export function stripToc(html: string): string {
  return html
    .replace(/<div id="ez-toc-container"[\s\S]*?<\/nav><\/div>\n?/, '')
    .replace(/<span class="ez-toc-section" id="[^"]*"(?: ez-toc-data-id="[^"]*")?><\/span>/g, '')
    .replace(/<span class="ez-toc-section-end"><\/span>/g, '');
}

/** Easy TOC anchor ids: punctuation removed, spaces to underscores. */
export function tocAnchor(text: string, used: Set<string>): string {
  let base = decodeEntities(stripTags(text))
    // remove_accents(): "Giấy Phép" -> "Giay Phep", "đ" -> "d"
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[‘’“”'"]/g, '')
    // Easy TOC keeps en/em dashes, url-encoded
    .replace(/–/g, '\u0000E2\u000080\u000093')
    .replace(/—/g, '\u0000E2\u000080\u000094')
    .replace(/[^A-Za-z0-9\s_\u0000-]/g, '')
    .replace(/\u0000/g, '%')
    .trim()
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_');
  if (!base) base = 'section';
  let id = base;
  for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
  used.add(id);
  return id;
}

interface Heading {
  level: number;
  text: string;
  id: string;
}

function buildList(headings: Heading[]): string {
  let out = '';
  let counter = 0;
  const render = (items: Heading[], top: boolean): string => {
    let html = top ? "<ul class='ez-toc-list ez-toc-list-level-1 ' >" : `<ul class='ez-toc-list-level-${items[0].level}' >`;
    let i = 0;
    let first = true;
    while (i < items.length) {
      const h = items[i];
      // children: following headings deeper than h
      let j = i + 1;
      while (j < items.length && items[j].level > h.level) j++;
      const kids = items.slice(i + 1, j);
      counter++;
      const cls = top || !first ? `ez-toc-page-1 ez-toc-heading-level-${h.level}` : `ez-toc-heading-level-${h.level}`;
      html += `<li class='${cls}'><a class="ez-toc-link ez-toc-heading-${counter}" href="#${h.id}" >${h.text}</a>`;
      if (kids.length) html += render(kids, false);
      html += '</li>';
      first = false;
      i = j;
    }
    return html + '</ul>';
  };
  out = render(headings, true);
  return `<nav>${out}</nav>`;
}

/** Insert heading anchors + a TOC at the top of the content (posts only). */
export function processContent(html: string, toc: TocSettings = DEFAULT_TOC): string {
  let content = stripToc(html);
  if (!toc.enabled) return content;
  const levels = new Set(toc.headingLevels?.length ? toc.headingLevels : DEFAULT_TOC.headingLevels);
  const used = new Set<string>();
  const headings: Heading[] = [];
  content = content.replace(/<h([1-6])([^>]*)>([\s\S]*?)<\/h\1>/g, (whole, lv: string, attrs: string, inner: string) => {
    const level = Number(lv);
    if (!levels.has(level)) return whole;
    const text = decodeEntities(stripTags(inner)).trim();
    if (!text) return whole;
    const id = tocAnchor(text, used);
    headings.push({ level, text: stripTags(inner), id });
    return `<h${lv}${attrs}><span class="ez-toc-section" id="${id}"></span>${inner}<span class="ez-toc-section-end"></span></h${lv}>`;
  });
  if (headings.length < MIN_HEADINGS) return stripToc(content);
  // Elementor's widget indentation ("\n\t\t\t\t\t") precedes the TOC; the post's own whitespace follows it
  const lead = /^\n\t*/.exec(content)?.[0] ?? '';
  return `${lead}${TOC_HEAD}${buildList(headings)}</div>\n${content.slice(lead.length)}`;
}
