"""Pixel checks for ucablog-cover renders.

Usage: python check_cover.py render1.png [render2.png ...]
Each render is a 2400x1350 (or 1200x675) PNG from the cover pipeline.
With multiple renders it also asserts series identity of fixed positions.
Requires ffmpeg/ffprobe on PATH. Exit code 0 = all PASS.
"""
import subprocess, sys

GREEN = lambda r, g, b: abs(r - 47) < 22 and abs(g - 127) < 22 and abs(b - 66) < 22
WHITE = lambda r, g, b: r > 240 and g > 240 and b > 240
SOFT = lambda r, g, b: r > 235 and g > 235 and b > 235  # tagline #eef3fa
SAFE = (215, 985)  # measured clear channel between the frame's innermost rings


def load(path):
    probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0",
                            "-show_entries", "stream=width,height", "-of", "csv=p=0", path],
                           capture_output=True, text=True, check=True).stdout.strip()
    w, h = (int(v) for v in probe.split(",")[:2])
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "rawvideo",
                          "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    s = w / 1200.0  # scale vs the 1200x675 design grid

    def px(x, y):
        X, Y = min(w - 1, int(x * s)), min(h - 1, int(y * s))
        i = (Y * w + X) * 3
        return raw[i], raw[i + 1], raw[i + 2]

    return w, h, s, px, raw


def run_rows(px, pred, x0, x1, y0, y1, step=1):
    return [y for y in range(y0, y1)
            if sum(1 for x in range(x0, x1, max(1, step)) if pred(*px(x, y))) > 2]


def bbox(px, pred, x0, x1, y0, y1, step=1):
    pts = [(x, y) for x in range(x0, x1, step) for y in range(y0, y1, step) if pred(*px(x, y))]
    if not pts:
        return None
    return (min(p[0] for p in pts), min(p[1] for p in pts),
            max(p[0] for p in pts), max(p[1] for p in pts))


def text_runs(px, x0, x1, y0, y1):
    rows = run_rows(px, WHITE, x0, x1, y0, y1, step=2)
    runs = []
    if rows:
        s = p = rows[0]
        for y in rows[1:]:
            if y - p > 2:
                runs.append((s, p))
                s = y
            p = y
        runs.append((s, p))
    return runs


def check(path):
    w, h, s, px, raw = load(path)
    res, ok = {}, True
    band = int(12 * s)  # 12px edge band

    # 1. no near-white pixels in the 12px edge bands (full bleed)
    ew = 0
    for y in range(0, h, max(1, int(2 * s))):
        for x in range(0, w, max(1, int(2 * s))):
            if y < band or y >= h - band or x < band or x >= w - band:
                i = (y * w + x) * 3
                if raw[i] > 240 and raw[i + 1] > 240 and raw[i + 2] > 240:
                    ew += 1
    res['edge_white'] = ew
    ok &= (ew == 0)

    # 2. fixed-position probes (design-grid rows)
    plate = run_rows(px, WHITE, 420, 424, 85, 245)
    res['plate_rows'] = (min(plate), max(plate)) if plate else None
    tag = run_rows(px, GREEN, 800, 804, 85, 245)
    res['tag_rows'] = (min(tag), max(tag)) if tag else None
    res['tag_x'] = bbox(px, GREEN, 400, 1050, 120, 200)
    head = run_rows(px, WHITE, 220, 980, 285, 455, step=2)
    res['headline_top'] = min(head) if head else None
    tagl = run_rows(px, SOFT, 300, 900, 495, 585, step=3)
    res['tagline_top'] = min(tagl) if tagl else None
    rule = run_rows(px, GREEN, 565, 635, 455, 485, step=3)
    res['rule_rows'] = (min(rule), max(rule)) if rule else None

    # 3. highlight box: thickness + caps alignment + spill
    box = bbox(px, GREEN, 150, 1050, 285, 455)
    if box:
        x0, y0, x1, y1 = box
        res['hl_box'] = box
        res['hl_thickness'] = y1 - y0
        inside = run_rows(px, WHITE, x0 + 7, x1 - 7, y0 + 2, y1 - 2)  # box interior only
        if inside:
            ci = (min(inside) + max(inside)) / 2
            # neighbor letters must come from the SAME text line (run) as the box
            runs = text_runs(px, 240, 980, 285, 455)
            line = next(((a, b) for a, b in runs if a - 2 <= ci <= b + 2), None)
            if line:
                nb = run_rows(px, WHITE, 240, max(250, x0 - 10), line[0], line[1] + 1)
                if nb:
                    cn = (min(nb) + max(nb)) / 2
                    res['caps_offset'] = round(abs(ci - cn), 1)
                    ok &= res['caps_offset'] <= 1.5
    else:
        res['hl_box'] = None  # no highlight on this cover is allowed

    # 4. text extents inside the safe channel
    xs = [x for x in range(150, 1050) for y in range(285, 560, 3) if SOFT(*px(x, y)) or WHITE(*px(x, y))]
    if xs:
        res['text_extent'] = (min(xs), max(xs))
        ok &= (min(xs) >= SAFE[0] and max(xs) <= SAFE[1])

    print(f'== {path}')
    for k, v in res.items():
        print(f'   {k:15} = {v}')
    # say WHICH check failed and what to change (a bare "FAIL" cost a round in the pilot)
    if res.get('edge_white'):
        print(f"   FAIL edge_white: {res['edge_white']} near-white pixels in the 12px edge band -> the photo must bleed to every edge (crop or darken it)")
    if res.get('caps_offset', 0) > 1.5:
        print(f"   FAIL caps_offset {res['caps_offset']}px: the green box text sits off the line -> keep .hl inline-block, line-height 1, vertical-align baseline")
    te = res.get('text_extent')
    if te and (te[0] < SAFE[0] or te[1] > SAFE[1]):
        print(f"   FAIL text_extent x {te[0]}-{te[1]} is outside the safe zone x {SAFE[0]}-{SAFE[1]} -> shorten the widest line (headline under ~750px, tagline under ~760px); never shrink the font")
    return res, ok


def main(paths):
    all_ok = True
    results = []
    for p in paths:
        r, ok = check(p)
        results.append(r)
        all_ok &= ok
    if len(results) > 1:
        print('== series identity (graphics positions must match exactly)')
        for k in ('plate_rows', 'tag_rows', 'tag_x', 'rule_rows', 'headline_top', 'tagline_top'):
            vals = {str(r.get(k)) for r in results}
            same = len(vals) == 1
            all_ok &= same
            print(f'   {k:15} -> {"IDENTICAL" if same else "DIFFER " + str(vals)}')
        th = [r.get('hl_thickness') for r in results if r.get('hl_thickness')]
        if th:
            same = max(th) - min(th) <= 2
            all_ok &= same
            print(f'   hl_thickness    -> {"UNIFORM" if same else th}')
    print('\nALL CHECKS', 'PASS' if all_ok else 'FAIL')
    return 0 if all_ok else 1


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(2)
    sys.exit(main(sys.argv[1:]))