"""Make the textures for the 3D walk from the photos and outlines -> docs/walk/tex/

For each wall: colour photo (c), surface direction (n), depth (h) and line drawing (l).
The depth is estimated: each stone is rounded toward its joints, nubs are raised, and
fine roughness comes from the photo's light and dark. It is not a 3D scan.
Marks we aren't sure about are drawn as rings but not raised.
Name walls to redo only those: python tools/relief.py didyma-01
"""
import json, sys
from pathlib import Path
import cv2
import numpy as np
from trace import ROOT, imread, load_labels

OUT = ROOT / "docs" / "walk" / "tex"
# wall: (texture width, roundness, joint depth reach)
WALLS = {"sacsayhuaman-01": (2048, 1, .3), "sacsayhuaman-02": (2048, 1, .3), "sacsayhuaman-03-snake": (2048, 1, .3),
         "sacsayhuaman-04-duck": (2048, .9, .28), "sacsayhuaman-05-paw": (2048, 1, .3), "cusco-04-coricancha": (2048, .35, .08),
         "cusco-05-long-wall": (4096, .8, .22), "ollantaytambo-01": (2048, .6, .15), "ollantaytambo-02-gate": (2048, .6, .15),
         "vinapu-01": (1600, .35, .07), "delphi-01": (2048, .35, .07), "didyma-01": (1536, .4, .08)}
OUT.mkdir(parents=True, exist_ok=True)
traces = json.loads((ROOT / "data" / "traces.json").read_text(encoding="utf-8"))
only = sys.argv[1:] or list(WALLS)
meta = json.loads((OUT / "walls.json").read_text(encoding="utf-8")) if (OUT / "walls.json").exists() else {}
for key, (W, amount, reach) in WALLS.items():
    if key not in only:
        continue
    spec = traces[key]
    img = imread(ROOT / "photos" / "hires" / f'{spec["photo"]}.jpg')
    H0, W0 = img.shape[:2]
    a, b, c, d = spec.get("crop", [0, 0, 1, 1])
    img = img[int(b * H0):int(d * H0), int(a * W0):int(c * W0)]
    H = round(img.shape[0] * W / img.shape[1])
    img = cv2.resize(img, (W, H), interpolation=cv2.INTER_AREA if img.shape[1] > W else cv2.INTER_CUBIC)
    lab0 = load_labels(ROOT / "docs" / "drawings" / key)
    lab = cv2.resize(lab0.astype(np.float32), (W, H), interpolation=cv2.INTER_NEAREST).astype(np.int32)
    solid = lab < 1000
    # crop to the traced stones
    ys, xs = np.nonzero(solid)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    img, lab, solid = img[y0:y1, x0:x1], lab[y0:y1, x0:x1], solid[y0:y1, x0:x1]
    h, w = lab.shape
    height = np.zeros((h, w), np.float32)
    for i in np.unique(lab[solid]):
        m = (lab == i).astype(np.uint8)
        x, y, bw, bh = cv2.boundingRect(m)
        # the photo's edge is a cut, not a joint, so don't round toward it
        p = cv2.copyMakeBorder(m[y:y + bh, x:x + bw], 1, 1, 1, 1, cv2.BORDER_CONSTANT)
        if y == 0: p[0] = p[1]
        if x == 0: p[:, 0] = p[:, 1]
        if y + bh == h: p[-1] = p[-2]
        if x + bw == w: p[:, -1] = p[:, -2]
        dist = cv2.distanceTransform(p, cv2.DIST_L2, 5)[1:-1, 1:-1]
        r = max(6, reach * np.sqrt(m.sum()))
        v = 1 - (1 - np.clip(dist / r, 0, 1)) ** 2.4
        height[y:y + bh, x:x + bw] = np.maximum(height[y:y + bh, x:x + bw], v * p[1:-1, 1:-1])
    height = cv2.GaussianBlur(height, (0, 0), w / 900) * (.35 + .65 * amount)
    k = W / lab0.shape[1]
    yy, xx = np.mgrid[0:h, 0:w]
    nubs = [[(x * k - x0) / w, (y * k - y0) / h, kind] for x, y, kind in spec.get("nubs", [])]
    for u, v, kind in nubs:
        if kind != "c":
            continue
        size = w / 150 if key.endswith("long-wall") else w / 48
        height += .5 * np.exp(-(((xx - u * w) / size) ** 2 + ((yy - v * h) / (size * .7)) ** 2) ** 1.6)
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    fine = cv2.GaussianBlur(g, (0, 0), 1) - cv2.GaussianBlur(g, (0, 0), w / 160)
    height = np.clip(.08 + .62 * height + .22 * np.clip(fine, -.3, .3), .02, 1)
    height[~solid] = 0
    s = cv2.GaussianBlur(height, (0, 0), .8)
    gx, gy = cv2.Sobel(s, cv2.CV_32F, 1, 0) / 8, cv2.Sobel(s, cv2.CV_32F, 0, 1) / 8
    f = h * .055  # depth in pixels
    n = np.dstack([-gx * f, gy * f, np.ones_like(gx)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    rgb = ((n * .5 + .5) * 255).astype(np.uint8)
    cv2.imencode(".jpg", img, [1, 84])[1].tofile(str(OUT / f"{key}-c.jpg"))
    cv2.imencode(".jpg", rgb[:, :, ::-1], [1, 88])[1].tofile(str(OUT / f"{key}-n.jpg"))
    small = 1024 if W < 3000 else 2048
    hs = cv2.resize(height, (small, round(h * small / w)), interpolation=cv2.INTER_AREA)
    ms = cv2.resize(solid.astype(np.float32), hs.shape[::-1], interpolation=cv2.INTER_AREA)
    hs[ms < .5] = 0
    cv2.imencode(".png", (hs * 255).astype(np.uint8))[1].tofile(str(OUT / f"{key}-h.png"))
    # line drawing: ink on the joints
    e = np.zeros((h, w), np.uint8)
    e[:, :-1] |= (lab[:, :-1] != lab[:, 1:]).astype(np.uint8)
    e[:-1] |= (lab[:-1] != lab[1:]).astype(np.uint8)
    e = cv2.dilate(e, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    ink = 255 - cv2.GaussianBlur(e * 255, (0, 0), 1)
    for u, v, kind in nubs:
        r = int(w / 260 if key.endswith("long-wall") else w / 90)
        cv2.circle(ink, (int(u * w), int(v * h)), r, 60, -1 if kind == "c" else 3, cv2.LINE_AA)
    cv2.imencode(".png", cv2.resize(ink, None, fx=.75, fy=.75, interpolation=cv2.INTER_AREA))[1].tofile(str(OUT / f"{key}-l.png"))
    meta[key] = dict(aspect=round(w / h, 4), nubs=[[round(u, 4), round(v, 4), kind] for u, v, kind in nubs], stones=int(len(np.unique(lab[solid]))))
    print(key, w, h, flush=True)
(OUT / "walls.json").write_text(json.dumps(meta), encoding="utf-8")
