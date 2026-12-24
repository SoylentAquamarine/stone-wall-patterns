"""Find stones that appear in more than one photo -> data/overlaps.json

  python tools/overlaps.py

Matches every pair of photos of the same site by their fine detail, works out how one
photo maps onto the other, then moves the outlines across. Two outlines that mostly
cover each other are the same stone. Pairs with too little agreement are left alone,
unless someone has matched a few stones by eye (SEEDS).
"""
import json
from itertools import combinations
from pathlib import Path
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
DRAW = ROOT / "docs" / "drawings"
walls = sorted(p.parent.name for p in DRAW.glob("*/stones.json"))
load = {}
for k in walls:
    img = cv2.imdecode(np.fromfile(str(DRAW / k / "photo.jpg"), np.uint8), cv2.IMREAD_GRAYSCALE)
    d = json.loads((DRAW / k / "stones.json").read_text(encoding="utf-8"))
    f = d["width"] / img.shape[1]
    kp, de = cv2.SIFT_create(12000, contrastThreshold=.02).detectAndCompute(img, None)
    load[k] = dict(d=d, pts=np.float32([p.pt for p in kp]) * f, de=de)


def fill(poly, box):
    x0, y0, w, h = box
    m = np.zeros((h, w), np.uint8)
    cv2.fillPoly(m, [np.round(np.float32(poly) - (x0, y0)).astype(np.int32)], 1)
    return m


# matched by eye: photos too different in light and angle for the software (stone in a, same stone in b)
SEEDS = {("sacsayhuaman-01", "sacsayhuaman-03-snake"): [(24, 25), (15, 12), (16, 14), (13, 9), (12, 8), (20, 21), (21, 22), (22, 23), (23, 24), (27, 27), (28, 28)]}
out = []
for a, b in combinations(walls, 2):
    if a.split("-")[0] != b.split("-")[0]:
        continue
    A, B = load[a], load[b]
    seeds = SEEDS.get((a, b))
    if seeds:
        mid = lambda D, i: np.float32(next(t for t in D["d"]["stones"] if t["id"] == i)["outline"]).mean(0)
        p, q = np.float32([mid(A, i) for i, _ in seeds]), np.float32([mid(B, j) for _, j in seeds])
        H, ok = cv2.findHomography(p, q, 0)
        pairs, good = seeds, len(seeds)
    else:
        pairs = [m for m, n in cv2.BFMatcher().knnMatch(A["de"], B["de"], k=2) if m.distance < .75 * n.distance]
        if len(pairs) < 15:
            continue
        p, q = A["pts"][[m.queryIdx for m in pairs]], B["pts"][[m.trainIdx for m in pairs]]
        H, ok = cv2.findHomography(p, q, cv2.RANSAC, 6)
        good = int(ok.sum()) if ok is not None else 0
        if good < 20:
            continue
    same = []
    for s in A["d"]["stones"]:
        s2 = cv2.perspectiveTransform(np.float32(s["outline"])[None], H)[0]
        x0, y0 = np.floor(s2.min(0)).astype(int) - 2
        x1, y1 = np.ceil(s2.max(0)).astype(int) + 2
        if x1 - x0 > 4000 or y1 - y0 > 4000 or x1 < 0 or y1 < 0 or x0 > B["d"]["width"] or y0 > B["d"]["height"]:
            continue
        m = fill(s2, (x0, y0, x1 - x0, y1 - y0))
        best = max(((int((m & (n := fill(t["outline"], (x0, y0, x1 - x0, y1 - y0)))).sum()), cv2.contourArea(np.float32(t["outline"])), t["id"]) for t in B["d"]["stones"]), default=(0, 1, 0))
        inside = m[max(0, -y0):max(0, B["d"]["height"] - y0), max(0, -x0):max(0, B["d"]["width"] - x0)].sum()  # the part this photo can show
        share = best[0] / max(1, inside + best[1] - best[0])
        if share > .4:
            same.append([s["id"], best[2], round(float(share), 2)])
    taken = {}
    for i, j, v in sorted(same, key=lambda t: -t[2]):
        taken.setdefault(j, [i, j, v])
    same = sorted(taken.values())
    print(a, b, "matches", len(pairs), "agree", good, "same stones", len(same))
    if same:
        out.append(dict(a=a, b=b, method="by eye" if seeds else "software", matches=len(pairs), agree=good, same=same))

# count each real stone once
parent = {}
find = lambda x: x if parent.setdefault(x, x) == x else find(parent[x])
records = [(k, s["id"]) for k in walls for s in load[k]["d"]["stones"]]
for o in out:
    for i, j, _ in o["same"]:
        parent[find((o["a"], i))] = find((o["b"], j))
unique = len({find(r) for r in records})
(ROOT / "data" / "overlaps.json").write_text(json.dumps(dict(outlines=len(records), unique_stones=unique, pairs=out), indent=1), encoding="utf-8")
print("outlines", len(records), "different stones", unique)
