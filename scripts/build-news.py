"""Build a Monday News post from a bare-tag source into the house markup.

  python build-news.py <batch> <id> <slug> [--viz <file.webp> "<alt>" "<text that ends the paragraph to place it after>"]

Reads  <batch>/_src/<id>.src.html  (bare <p>, <h2>, <h3>, <ul>, <li>, <SPACER>, <TLDR>...</TLDR>, blank line between blocks)
Writes <batch>/<slug>/<id>.html    (wp-block classes as in earlier editions). Run spacing.mjs on the slug afterwards.
--viz places a figure pointing at ../visuals/out/<file.webp> after the paragraph ending with the given text.
"""
import io, re, sys

if len(sys.argv) < 4:
    sys.exit(__doc__)
batch, pid, slug = sys.argv[1:4]
s = io.open(f"{batch}/_src/{pid}.src.html", encoding="utf-8").read()
P = '<p class="has-text-align-justified wp-block-paragraph" style="text-align: justify; margin: 0 0 14px;">'
SP = '<div class="wp-block-spacer" style="height: 18px; margin: 0;" aria-hidden="true"> </div>'
TLDR = ('<p class="has-text-align-justified wp-block-paragraph" style="text-align: justify; margin: 0 0 14px; '
        'border-left: 4px solid #4B4B4B; background: #F3F3F3; padding: 18px 24px;">')
s = (s.replace("<p>", P)
      .replace("<h2>", '<h2 class="wp-block-heading" style="margin: 0 0 14px;">')
      .replace("<h3>", '<h3 class="wp-block-heading" style="margin: 0 0 14px;">')
      .replace("<ul>", '<ul class="wp-block-list" style="margin: 0 0 14px;">')
      .replace("<SPACER>", SP).replace("<TLDR>", TLDR).replace("</TLDR>", "</p>"))
if "--viz" in sys.argv:
    i = sys.argv.index("--viz")
    file, alt, anchor = sys.argv[i + 1:i + 4]
    anchor = anchor + "</p>"
    if anchor not in s:
        sys.exit(f"anchor not found: {anchor}")
    fig = (f'<figure class="wp-block-image size-large" style="margin: 24px 0;">'
           f'<img src="../visuals/out/{file}" alt="{alt}" /></figure>')
    s = s.replace(anchor, anchor + "\n\n" + fig, 1)
left = re.findall(r"<(SPACER|TLDR)>", s)
if left:
    sys.exit(f"unconverted tags: {left}")
blocks = re.split(r"\n\s*\n", s.strip())
out = f"{batch}/{slug}/{pid}.html"
import os
os.makedirs(f"{batch}/{slug}", exist_ok=True)
io.open(out, "w", encoding="utf-8", newline="\n").write("\n\n\n\n\n".join(blocks) + "\n")
print(f"wrote {out} ({len(blocks)} blocks)")
