"""Tracked edits in a Google Doc tab: replace exact passages, highlight the new text yellow, set bold and links,
and add or rewrite comments. For review Docs where every change must show (house rule: whole changed sentences
highlighted, one comment per change in LABEL / Why: format).

  python gdoc-edit.py <spec.json>            dry run: checks every "old" is found (once, or "all": true)
  python gdoc-edit.py <spec.json> --apply    writes the edits, then the comments

spec.json:
{ "doc_id": "...",
  "tabs": { "<tab_id>": [
      { "old": "exact text in the tab (no trailing newline)", "new": "replacement (\\n starts a new paragraph)",
        "all": false,                 # true: replace every occurrence (e.g. H1 and the meta-table cell)
        "bold_all": false,            # true: whole new text bold (else it keeps the bold of the old text's first char)
        "bold": ["substring of new", ...],
        "links": [["substring of new", "https://..."], ...],   # blue #1155CC underlined
        "note": "COMMENT TEXT" } ] },  # optional: new comment quoting the new text
  "patch_comments": { "<comment_id>": "new text" } }

Uses the gworkspace MCP's stored OAuth token (same as gdoc-apply.py). Never prints the token.
Indices are UTF-16 code units, as the Docs API counts them.
"""
import json, sys, io, requests, importlib.util, os

spec_ = importlib.util.spec_from_file_location("gdoc_apply", os.path.join(os.path.dirname(__file__), "gdoc-apply.py"))
ga = importlib.util.module_from_spec(spec_)
spec_.loader.exec_module(ga)

YELLOW = {"color": {"rgbColor": {"red": 1, "green": 1}}}
BLUE = {"color": {"rgbColor": {"red": 0.06666667, "green": 0.33333334, "blue": 0.8}}}


def u16(s):
    return len(s.encode("utf-16-le")) // 2


def tab_map(doc_json, tab_id):
    """Concatenated tab text plus the doc index of every character."""
    chars, idx, bold = [], [], []

    def walk(content):
        for el in content:
            if "paragraph" in el:
                for pe in el["paragraph"].get("elements", []):
                    tr = pe.get("textRun")
                    if not tr:
                        continue
                    i = pe["startIndex"]
                    b = bool(tr.get("textStyle", {}).get("bold"))
                    for ch in tr["content"]:
                        chars.append(ch)
                        idx.append(i)
                        bold.append(b)
                        i += u16(ch)
            elif "table" in el:
                for row in el["table"]["tableRows"]:
                    for cell in row["tableCells"]:
                        walk(cell["content"])

    def find(tabs):
        for t in tabs:
            if t["tabProperties"]["tabId"] == tab_id:
                walk(t["documentTab"]["body"]["content"])
                return True
            if find(t.get("childTabs", [])):
                return True
    find(doc_json["tabs"])
    return "".join(chars), idx, bold


def occurrences(text, old):
    out, s = [], text.find(old)
    while s != -1:
        out.append(s)
        s = text.find(old, s + 1)
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    spec = json.load(io.open(sys.argv[1], encoding="utf-8"))
    apply = "--apply" in sys.argv
    doc = spec["doc_id"]
    H = {"Authorization": "Bearer " + ga.token()}
    dj = requests.get(f"https://docs.googleapis.com/v1/documents/{doc}", headers=H,
                      params={"includeTabsContent": "true"})
    dj.raise_for_status()
    dj = dj.json()
    problems, notes = 0, []
    for tab, edits in spec["tabs"].items():
        text, idx, bolds = tab_map(dj, tab)
        jobs = []  # (doc_start, edit)
        for e in edits:
            occ = occurrences(text, e["old"])
            ok = len(occ) >= 1 if e.get("all") else len(occ) == 1
            print(f"{tab} x{len(occ)} {'ok ' if ok else 'BAD'} {e['old'][:70]!r}")
            if not ok:
                problems += 1
                continue
            for b in e.get("bold", []) + [l[0] for l in e.get("links", [])]:
                if b not in e["new"]:
                    print("   BAD: not in new:", b)
                    problems += 1
            for o in occ:
                jobs.append((idx[o], dict(e, _bold=bolds[o])))
            if e.get("note"):
                notes.append((e["new"].split("\n")[0][:200], e["note"]))
        if problems or not apply:
            continue
        jobs.sort(key=lambda j: -j[0])  # back to front keeps earlier indices valid
        reqs = []
        for start, e in jobs:
            loc = {"index": start, "tabId": tab}
            end = start + u16(e["old"])
            new = e["new"]
            reqs.append({"deleteContentRange": {"range": {"startIndex": start, "endIndex": end, "tabId": tab}}})
            reqs.append({"insertText": {"location": loc, "text": new}})
            rng = lambda a, b: {"startIndex": start + u16(new[:a]), "endIndex": start + u16(new[:b]), "tabId": tab}
            reqs.append({"updateTextStyle": {"range": rng(0, len(new)),
                                             "textStyle": {"bold": bool(e.get("bold_all") or e["_bold"]),
                                                           "backgroundColor": YELLOW},
                                             "fields": "bold,italic,underline,link,foregroundColor,backgroundColor"}})
            for b in e.get("bold", []):
                a = new.find(b)
                reqs.append({"updateTextStyle": {"range": rng(a, a + len(b)), "textStyle": {"bold": True},
                                                 "fields": "bold"}})
            for sub, url in e.get("links", []):
                a = new.find(sub)
                reqs.append({"updateTextStyle": {"range": rng(a, a + len(sub)),
                                                 "textStyle": {"link": {"url": url}, "foregroundColor": BLUE,
                                                               "underline": True},
                                                 "fields": "link,foregroundColor,underline"}})
        r = requests.post(f"https://docs.googleapis.com/v1/documents/{doc}:batchUpdate", headers=H,
                          json={"requests": reqs})
        if r.status_code != 200:
            print("batchUpdate failed", r.status_code, r.text[:400])
            sys.exit(1)
        print(f"{tab}: {len(jobs)} edits written")
    if problems:
        print(f"\n{problems} problem(s): nothing written")
        sys.exit(1)
    # recolor: {"color": [r, g, b] (0-1), "tabs": {tab_id: ["exact text", ...]}}  re-highlights text already in the tab
    rc = spec.get("recolor")
    if rc:
        if apply and spec["tabs"]:
            dj = requests.get(f"https://docs.googleapis.com/v1/documents/{doc}", headers=H,
                              params={"includeTabsContent": "true"}).json()
        col = {"color": {"rgbColor": dict(zip(("red", "green", "blue"), rc["color"]))}}
        for tab, texts in rc["tabs"].items():
            text, idx, _ = tab_map(dj, tab)
            reqs = []
            for t in texts:
                occ = occurrences(text, t)
                print(f"recolor {tab} x{len(occ)} {t[:60]!r}")
                if not occ:
                    problems += 1
                for o in occ:
                    reqs.append({"updateTextStyle": {"range": {"startIndex": idx[o], "endIndex": idx[o] + u16(t),
                                                               "tabId": tab},
                                                     "textStyle": {"backgroundColor": col}, "fields": "backgroundColor"}})
            if apply and reqs and not problems:
                r = requests.post(f"https://docs.googleapis.com/v1/documents/{doc}:batchUpdate", headers=H,
                                  json={"requests": reqs})
                print(f"{tab}: recolored {len(reqs)}", r.status_code)
        if problems:
            print(f"\n{problems} recolor text(s) not found")
            sys.exit(1)
    # comments: [{"quote": "text the note is about", "text": "note"}]  (API comments are not anchored to text)
    notes += [(c["quote"], c["text"]) for c in spec.get("comments", [])]
    if not apply:
        print(f"\ndry run ok: {len(notes)} new comments, {len(spec.get('patch_comments', {}))} patched; nothing written")
        return
    for quote, note in notes:
        r = requests.post(f"https://www.googleapis.com/drive/v3/files/{doc}/comments", headers=H,
                          params={"fields": "id"},
                          json={"content": note, "quotedFileContent": {"mimeType": "text/html", "value": quote}})
        print("comment added", r.status_code)
    for cid, text in spec.get("patch_comments", {}).items():
        r = requests.patch(f"https://www.googleapis.com/drive/v3/files/{doc}/comments/{cid}", headers=H,
                           params={"fields": "id"}, json={"content": text})
        print("comment patched", cid, r.status_code)


if __name__ == "__main__":
    main()
