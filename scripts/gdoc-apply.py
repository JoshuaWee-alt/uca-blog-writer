"""Apply text replacements per tab and rewrite comments in a Google Doc.

Uses the gworkspace MCP's stored OAuth token (Joshua's work account), which the MCP lacks tools for
(no replaceAllText scoped to a tab, no comment edit). Never prints the token.

  python gdoc-apply.py <updates.json>            dry run: per-tab match counts + every comment (id, start)
  python gdoc-apply.py <updates.json> --apply    replaceAllText per tab, then PATCH comments listed in
                                                 updates["comment_ids"] = {tab_id: comment_id}
                                                 and updates["comment_text"] = {comment_id: text}
  python gdoc-apply.py <updates.json> --dump <out.json>   save every comment (full text) to a file

updates.json: {"doc_id": "...", "tabs": {tab_id: {"replace": [[old, new], ...], "comment": "text"}},
               "comment_ids": {tab_id: comment_id}}
"""
import json, sys, io, requests

CRED = r"C:\Users\joshw\.google_workspace_mcp\credentials\joshua.wee@unitedconsulting.asia.json"


def token():
    c = json.load(open(CRED))
    r = requests.post(c["token_uri"], data=dict(client_id=c["client_id"], client_secret=c["client_secret"],
                                                 refresh_token=c["refresh_token"], grant_type="refresh_token"))
    r.raise_for_status()
    return r.json()["access_token"]


def tab_texts(doc, H):
    r = requests.get(f"https://docs.googleapis.com/v1/documents/{doc}", headers=H,
                     params={"includeTabsContent": "true"})
    r.raise_for_status()
    out = {}

    def walk_tabs(tabs):
        for t in tabs:
            buf = []

            def walk(content):
                for el in content:
                    if "paragraph" in el:
                        for pe in el["paragraph"].get("elements", []):
                            buf.append(pe.get("textRun", {}).get("content", ""))
                    elif "table" in el:
                        for row in el["table"]["tableRows"]:
                            for cell in row["tableCells"]:
                                walk(cell["content"])
            walk(t["documentTab"]["body"]["content"])
            out[t["tabProperties"]["tabId"]] = (t["tabProperties"]["title"], "".join(buf))
            walk_tabs(t.get("childTabs", []))
    walk_tabs(r.json()["tabs"])
    return out


def comments(doc, H):
    res, pt = [], None
    while True:
        p = {"fields": "nextPageToken,comments(id,content,quotedFileContent,resolved)", "pageSize": 100}
        if pt:
            p["pageToken"] = pt
        r = requests.get(f"https://www.googleapis.com/drive/v3/files/{doc}/comments", headers=H, params=p)
        r.raise_for_status()
        j = r.json()
        res += j.get("comments", [])
        pt = j.get("nextPageToken")
        if not pt:
            return res


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    u = json.load(io.open(sys.argv[1], encoding="utf-8"))
    apply = "--apply" in sys.argv
    doc = u["doc_id"]
    H = {"Authorization": "Bearer " + token()}
    texts = tab_texts(doc, H)
    reqs = []
    for tab, spec in u["tabs"].items():
        title, txt = texts[tab]
        for old, new in spec.get("replace", []):
            n = txt.count(old)
            print(f"{tab} [{title}] x{n}: {old[:70]}")
            if n:
                reqs.append({"replaceAllText": {"containsText": {"text": old, "matchCase": True},
                                                "replaceText": new, "tabsCriteria": {"tabIds": [tab]}}})
    if "--dump" in sys.argv:
        out = sys.argv[sys.argv.index("--dump") + 1]
        json.dump(comments(doc, H), io.open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print("comments dumped to", out)
        return
    if not apply:
        print("\n-- comments")
        for c in comments(doc, H):
            q = c.get("quotedFileContent", {}).get("value", "")[:50].replace("\n", " ")
            print(c["id"], "resolved" if c.get("resolved") else "open", "|", q, "|",
                  c["content"][:90].replace("\n", " / "))
        print("\ndry run, nothing written")
        return
    if reqs:
        r = requests.post(f"https://docs.googleapis.com/v1/documents/{doc}:batchUpdate", headers=H,
                          json={"requests": reqs})
        r.raise_for_status()
        print("replacements applied:", [x.get("replaceAllText", {}).get("occurrencesChanged", 0)
                                        for x in r.json().get("replies", [])])
    for tab, cid in u.get("comment_ids", {}).items():
        r = requests.patch(f"https://www.googleapis.com/drive/v3/files/{doc}/comments/{cid}", headers=H,
                           params={"fields": "id"}, json={"content": u["tabs"][tab]["comment"]})
        print("comment", tab, cid, r.status_code)
    for cid, text in u.get("comment_text", {}).items():
        r = requests.patch(f"https://www.googleapis.com/drive/v3/files/{doc}/comments/{cid}", headers=H,
                           params={"fields": "id"}, json={"content": text})
        if r.status_code != 200:
            print("comment", cid, r.status_code, r.text[:150])
    print("comments patched:", len(u.get("comment_ids", {})) + len(u.get("comment_text", {})))


if __name__ == "__main__":
    main()
