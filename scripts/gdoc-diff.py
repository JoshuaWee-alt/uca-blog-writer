"""Compare a review Google Doc's tabs with the local draft files, so the files carry every Doc edit before `SP push`.

  python gdoc-diff.py <doc_id> <batchFolder> <tab_id>=<post_id> [...]

Per post: meta-table rows that differ from <id>.meta.json, paragraphs only in the Doc, paragraphs only in the html
(text compared after stripping markup, quotes and spacing). Uses gdoc-apply.py's token. Read-only.
"""
import sys, io, json, re, glob, os, subprocess, importlib.util, unicodedata, html as _html
import requests

sp = importlib.util.spec_from_file_location("ga", os.path.join(os.path.dirname(__file__), "gdoc-apply.py"))
ga = importlib.util.module_from_spec(sp)
sp.loader.exec_module(ga)
TO_TEXT = os.path.join(os.path.dirname(__file__), "to-text.mjs")


def norm(s):
    s = unicodedata.normalize("NFKC", _html.unescape(s))
    s = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", s)
    s = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", s)
    s = re.sub(r"\[(image|caption): ?([^\]]*)\]", r"\2", s)
    s = s.replace("**", "").replace("&#8211;", "–").replace("&amp;", "&")
    s = re.sub(r"^[#>\-\*\d\.\s]+", "", s)
    s = re.sub(r"^Q: ", "", s)
    s = s.translate(str.maketrans({"’": "'", "‘": "'", "“": '"', "”": '"', "\xa0": " "}))
    return re.sub(r"\s+", " ", s).strip().lower()


def doc_tabs(doc, H):
    d = requests.get(f"https://docs.googleapis.com/v1/documents/{doc}", headers=H,
                     params={"includeTabsContent": "true"}).json()
    out = {}

    def paras(content, acc, table):
        for el in content:
            if "paragraph" in el:
                acc.append(("".join(pe.get("textRun", {}).get("content", "") for pe in el["paragraph"]["elements"]),
                            el["paragraph"].get("namedStyleType", "")))
            elif "table" in el:
                rows = []
                for r in el["table"]["tableRows"]:
                    cells = []
                    for c in r["tableCells"]:
                        a = []
                        paras(c["content"], a, None)
                        cells.append(" ".join(x[0].strip() for x in a))
                    rows.append(cells)
                table.append(rows)

    for t in d["tabs"]:
        acc, tables = [], []
        paras(t["documentTab"]["body"]["content"], acc, tables)
        out[t["tabProperties"]["tabId"]] = (acc, tables)
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    doc, batch, pairs = sys.argv[1], sys.argv[2], [a.split("=") for a in sys.argv[3:]]
    H = {"Authorization": "Bearer " + ga.token()}
    tabs = doc_tabs(doc, H)
    for tab, pid in pairs:
        html = [p for p in glob.glob(os.path.join(batch, "*", f"{pid}.html")) if not os.path.basename(os.path.dirname(p)).startswith("_")]
        if len(html) != 1:
            print(f"== {pid}: {len(html)} html files found"); continue
        meta = json.load(io.open(html[0][:-5] + ".meta.json", encoding="utf-8"))
        paras, tables = tabs[tab]
        print(f"\n== {pid} ({os.path.basename(os.path.dirname(html[0]))})")
        if tables and tables[0] and len(tables[0][0]) == 2:  # the meta table is the first 2-column table
            for k, v in tables[0]:
                if k in meta and str(meta[k]).strip() != v.strip():
                    print(f"  META {k}: doc={v!r}\n        file={meta[k]!r}")
        md = subprocess.run(["node", TO_TEXT, html[0]], capture_output=True, text=True, encoding="utf-8").stdout
        hp = [norm(l) for l in md.splitlines() if norm(l)]
        dp = [(norm(t), t.strip()) for t, st in paras if norm(t)]
        hs, ds = set(hp), {n for n, _ in dp}
        skip = ("exiting post", "existing post")
        for n, raw in dp[1:]:  # [0] is the H1 (title, checked via meta)
            if n not in hs and not n.startswith(skip):
                print("  DOC ONLY :", raw[:150])
        for n in hp:
            if n not in ds:
                print("  HTML ONLY:", n[:150])


if __name__ == "__main__":
    main()
