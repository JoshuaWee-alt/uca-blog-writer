/**
 * Draft or pulled post HTML -> compact Markdown, so an agent can read a whole post (as a model or for review)
 * at a fraction of the HTML's tokens. Keeps headings, lists, bold, links and the FAQ questions/answers;
 * drops spacers, inline styles, the FAQ <style>/<script> and the TOC.
 *   node C:\Users\joshw\.agents\skills\uca-blog-strapi\scripts\to-text.mjs <id.html> [out.md]
 * Also importable: import { toText } from './to-text.mjs'.
 */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const ent = (s) => s.replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&#8217;|&rsquo;/g, '’')
  .replace(/&#8216;|&lsquo;/g, '‘').replace(/&#8220;|&ldquo;/g, '“').replace(/&#8221;|&rdquo;/g, '”').replace(/&quot;/g, '"');

export function toText(html) {
  const h = html.replace(/<(style|script)[\s\S]*?<\/\1>/g, '')
    .replace(/<div id="ez-toc-container"[\s\S]*?<\/nav>\s*<\/div>/, '')
    .replace(/<div[^>]*wp-block-spacer[^>]*><\/div>/g, '')
    .replace(/<summary>([\s\S]*?)<span[^>]*><\/span><\/summary>/g, '\n\n**Q: $1**\n\n')
    .replace(/<img[^>]*alt="([^"]*)"[^>]*>/g, '\n\n[image: $1]\n\n')
    .replace(/<figcaption[^>]*>([\s\S]*?)<\/figcaption>/g, '\n\n[caption: $1]\n\n')
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, '[$2]($1)')
    .replace(/<\/?(strong|b)>/g, '**')
    .replace(/<\/?(em|i)>/g, '_')
    .replace(/<h([23])[^>]*>([\s\S]*?)<\/h\1>/g, (_, n, t) => `\n\n${'#'.repeat(Number(n))} ${t.trim()}\n\n`)
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/g, '\n- $1')
    .replace(/<p[^>]*>/g, '\n\n').replace(/<\/p>/g, '\n\n')
    .replace(/<[^>]+>/g, '');
  return ent(h).replace(/\*\*\s*\*\*/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [src, out] = process.argv.slice(2);
  if (!src) throw new Error('usage: node to-text.mjs <id.html> [out.md]');
  const md = toText(fs.readFileSync(src, 'utf8'));
  if (out) { fs.writeFileSync(out, md); console.log(`${out}: ${md.split(/\s+/).length} words`); } else process.stdout.write(md);
}
