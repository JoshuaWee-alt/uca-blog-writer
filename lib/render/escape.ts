/** WordPress-compatible escaping helpers (esc_html / esc_attr semantics). */

const HTML_ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };

/**
 * esc_attr()/esc_html(): encode special chars but do not double-encode
 * existing valid entities (WordPress behaviour).
 */
export function escAttr(s: string): string {
  return String(s ?? '').replace(/&(?!(?:#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);)|[<>"']/gi, (c) => HTML_ESC[c] ?? c);
}
export const escHtml = escAttr;

/** Plain escaping (always encodes &). */
export function escText(s: string): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => HTML_ESC[c]);
}

export function decodeEntities(s: string): string {
  return String(s ?? '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&hellip;/g, '…')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&amp;/g, '&');
}

export function stripTags(s: string): string {
  return String(s ?? '')
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<[^>]+>/g, '');
}

/** JSON for embedding inside <script> (matches wp_json_encode default flags: escapes slashes). */
export function wpJson(v: unknown): string {
  return JSON.stringify(v)
    .replace(/\//g, '\\/')
    .replace(/[\u007f-￿]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}

/** wp_localize_script(): JSON_HEX_TAG | JSON_UNESCAPED_SLASHES, unicode escaped. */
export function wpLocalizeJson(v: unknown): string {
  return JSON.stringify(v)
    .replace(/</g, '\\u003C')
    .replace(/>/g, '\\u003E')
    .replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}
