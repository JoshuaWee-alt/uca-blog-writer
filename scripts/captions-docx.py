"""Captions file -> Word doc for bulk posting (one post per page: number, title, cover picture, caption, link).
    python <skill>/scripts/captions-docx.py <captions.md> <out.docx>
captions.md blocks (references/captions.md "Delivery"):
    ## <id> <post title>
    cover: <path to the exported cover PNG>      (optional)
    <blank line>
    <caption text, exactly as it will be posted>
Needs python-docx (pip install python-docx).
"""
import re, sys, os
from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_BREAK

if len(sys.argv) != 3:
    sys.exit("usage: captions-docx.py <captions.md> <out.docx>")
src, out = sys.argv[1], sys.argv[2]
text = open(src, encoding="utf-8-sig").read()
blocks = [b for b in re.split(r"(?m)^## ", text) if b.strip() and not b.lstrip().startswith("#")]
if not blocks:
    sys.exit("no '## <id> <title>' blocks found")

doc = Document()
style = doc.styles["Normal"]; style.font.name = "Calibri"; style.font.size = Pt(11)
for n, b in enumerate(blocks, 1):
    lines = b.splitlines()
    title = lines[0].strip()
    body = lines[1:]
    cover = None
    if body and body[0].lower().startswith("cover:"):
        cover = body[0].split(":", 1)[1].strip().strip('"')
        body = body[1:]
    doc.add_heading(f"{n}. {title}", level=1)
    if cover:
        if os.path.exists(cover):
            doc.add_picture(cover, width=Inches(6.0))
        else:
            doc.add_paragraph(f"[cover not found: {cover}]")
    for para in "\n".join(body).strip().split("\n\n"):
        p = doc.add_paragraph()
        for k, line in enumerate(para.split("\n")):
            if k:
                p.add_run().add_break()
            p.add_run(line)
    if n < len(blocks):
        doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)
doc.save(out)
print(f"{len(blocks)} caption(s) -> {out}")
