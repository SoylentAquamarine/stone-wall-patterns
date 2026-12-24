"""Turn a wall photo into a line drawing and measure every stone.

  python tools/trace.py            # trace everything listed in data/traces.json
  python tools/trace.py KEY ...    # trace only these

How it works: each stone is marked once by eye with a short line (see "stones"
in data/traces.json; "background" marks grass, sky and modern repairs). Joints
are darker than the stones beside them, so a black-hat filter lights them up,
and a second filter keeps long continuous lines and mutes speckle. Every mark
then grows outward, and crossing a joint is expensive, so growth stops there.
Where shadows defeat that, the stones are outlined by hand ("polygons").

So the choice of what counts as one stone is a judgement. Walls listed with
"polygons" were outlined entirely by hand; only the others are traced by software. Photos are not corrected for camera angle or lens distortion.
"""
import heapq, json, math, sys
from pathlib import Path
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "drawings"  # served by the web page
WIDTH = 1100


def save_labels(folder, lab):
    """Which stone each pixel belongs to, as a 16-bit PNG (nothing is lost)."""
    cv2.imencode(".png", lab.astype(np.uint16), [cv2.IMWRITE_PNG_COMPRESSION, 9])[1].tofile(str(folder / "labels.png"))


def load_labels(folder):
    return cv2.imdecode(np.fromfile(str(folder / "labels.png"), np.uint8), cv2.IMREAD_UNCHANGED).astype(np.int32)


def imread(path):
    return cv2.imdecode(np.fromfile(str(path), np.uint8), cv2.IMREAD_COLOR)


def imwrite(path, img, q=82):
    cv2.imencode(path.suffix, img, [cv2.IMWRITE_JPEG_QUALITY, q])[1].tofile(str(path))


def joint_strength(gray):
    g = cv2.bilateralFilter(gray, 7, 35, 7)
    r = np.zeros(gray.shape, np.float32)
    for k in (9, 17, 31):
        el = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
        r = np.maximum(r, cv2.morphologyEx(g, cv2.MORPH_BLACKHAT, el).astype(np.float32))
    r = np.clip(r / np.percentile(r, 97), 0, 1)
    # strongest average along a 31 px line in any of 16 directions
    n, best = 31, np.zeros_like(r)
    for a in np.arange(0, 180, 11.25):
        k = np.zeros((n, n), np.float32)
        dx, dy = np.cos(np.radians(a)) * n / 2, np.sin(np.radians(a)) * n / 2
        cv2.line(k, (round(n / 2 - dx), round(n / 2 - dy)), (round(n / 2 + dx), round(n / 2 + dy)), 1)
        best = np.maximum(best, cv2.filter2D(r, -1, k / k.sum()))
    return np.clip(0.65 * best / np.percentile(best, 98) + 0.35 * r, 0, 1)


def grow(cost, mark, budget):
    """Spread each mark over the pixels it can reach within a cost budget (Dijkstra)."""
    h, w = mark.shape
    c = np.pad(cost, 1, constant_values=np.inf).ravel().tolist()
    lab = np.pad(mark, 1).ravel().tolist()
    best = [0.0 if v else math.inf for v in lab]
    heap = [(0.0, i) for i, v in enumerate(lab) if v]
    W = w + 2
    steps = ((1, 1.0), (-1, 1.0), (W, 1.0), (-W, 1.0), (W + 1, 1.414), (W - 1, 1.414), (-W + 1, 1.414), (-W - 1, 1.414))
    while heap:
        d, i = heapq.heappop(heap)
        if d > best[i]:
            continue
        for k, f in steps:
            j = i + k
            e = d + f * c[j]
            if e < best[j] and e < budget:
                best[j] = e
                lab[j] = lab[i]
                heapq.heappush(heap, (e, j))
    return np.array(lab, np.int32).reshape(h + 2, W)[1:-1, 1:-1]


def segment(img, spec):
    mark = np.zeros(img.shape[:2], np.int32)
    if "polygons" in spec:  # outlined by hand where shadows defeat the software
        for i, poly in enumerate(spec["polygons"], 1):
            cv2.fillPoly(mark, [np.array(poly, np.int32)], i)
        for _ in range(7):  # close the narrow gaps between hand-drawn outlines
            wider = cv2.dilate(mark.astype(np.float32), np.ones((3, 3), np.uint8)).astype(np.int32)
            mark = np.where(mark == 0, wider, mark)
        mark[mark == 0] = 1001
        return mark
    s = joint_strength(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY))

    def draw(m, i):
        cv2.polylines(mark, [np.array(m, np.int32).reshape(-1, 2)], False, i, 5)
    for i, m in enumerate(spec["stones"], 1):
        draw(m, i)
    for j, m in enumerate(spec.get("background", []), 1):
        draw(m, 1000 + j)
    # spread each mark over the easy part of its stone, then let a watershed
    # on joint strength settle the exact border
    mark = grow(1 + 150 * s ** 2, mark, spec.get("budget", 80))
    cost = cv2.cvtColor((s * 255).astype(np.uint8), cv2.COLOR_GRAY2BGR)
    lab = cv2.watershed(cost, mark)
    lab = np.where(lab < 1, 0, lab).astype(np.float32)
    while (lab == 0).any():
        lab = np.where(lab == 0, cv2.dilate(lab, np.ones((3, 3), np.uint8)), lab)
    return lab.astype(np.int32)


def borders(lab):
    """Shared border length in pixels for each pair of neighbouring regions."""
    acc = {}
    for a, b in ((lab[:, :-1], lab[:, 1:]), (lab[:-1], lab[1:])):
        m = a != b
        for p in zip(np.minimum(a[m], b[m]).tolist(), np.maximum(a[m], b[m]).tolist()):
            acc[p] = acc.get(p, 0) + 1
    return acc


def measure(lab):
    h, w = lab.shape
    acc = borders(lab)
    stones = []
    for i in range(1, 1000):
        m = (lab == i).astype(np.uint8)
        if not m.any():
            break
        # smooth away hair-thin spurs from the watershed
        m = cv2.morphologyEx(cv2.morphologyEx(cv2.copyMakeBorder(m, 9, 9, 9, 9, cv2.BORDER_REPLICATE),
                             cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))),
                             cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))[9:-9, 9:-9]
        cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        if not cs:
            continue
        c = max(cs, key=cv2.contourArea)
        area = cv2.contourArea(c)
        if area < 60:
            continue
        x, y, bw, bh = cv2.boundingRect(c)
        poly = cv2.approxPolyDP(c, 0.022 * cv2.arcLength(c, True), True)[:, 0]
        hull = cv2.contourArea(cv2.convexHull(c))
        (_, (rw, rh), _) = cv2.minAreaRect(c)
        mo = cv2.moments(c)
        near = [a + b - i for (a, b), n in acc.items() if i in (a, b) and n >= 8 and max(a, b) < 1000]
        stones.append(dict(
            id=i, polygon=poly.tolist(), outline=cv2.approxPolyDP(c, 1.8, True)[:, 0].tolist(),
            centre=[round(mo["m10"] / mo["m00"], 1), round(mo["m01"] / mo["m00"], 1)],
            area_px=int(area), sides=len(poly), neighbours=len(near), touches=near,
            boxiness=round(area / max(rw * rh, 1), 3), solidity=round(area / max(hull, 1), 3),
            aspect=round(max(rw, rh) / max(min(rw, rh), 1), 2),
            cut_off=bool(x <= 2 or y <= 2 or x + bw >= w - 2 or y + bh >= h - 2)))
    whole = [s["area_px"] for s in stones if not s["cut_off"]]
    med = float(np.median(whole or [s["area_px"] for s in stones]))
    for s in stones:
        s["rel_area"] = round(s["area_px"] / med, 2)
        s["shape"] = "squared" if s["boxiness"] >= 0.85 and s["sides"] <= 5 else "irregular"
        # a small stone wedged among larger ones: a candidate, not a proven keystone
        bigger = sum(1 for o in stones if o["id"] in s["touches"] and o["area_px"] > 1.5 * s["area_px"])
        s["small_connector"] = bool(not s["cut_off"] and s["rel_area"] <= 0.6 and bigger >= 3)
    return stones


def svg(stones, w, h, title, nubs=()):
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{title}">',
           f'<rect width="{w}" height="{h}" fill="#fbfaf6"/>',
           '<g stroke="#26231f" stroke-width="2.6" stroke-linejoin="round">']
    for s in stones:
        pts = " ".join(f"{x},{y}" for x, y in s["outline"])
        fill = "#e39a4a" if s["small_connector"] else "#ffffff" if s["shape"] == "irregular" else "#d9e2e6"
        out.append(f'<polygon data-id="{s["id"]}" points="{pts}" fill="{fill}"/>')
    out.append("</g>")
    r = w / 110 if w < 2000 else w / 250
    for x, y, kind in nubs:
        out.append(f'<circle cx="{x}" cy="{y}" r="{r:.0f}" fill="{"#a3421c" if kind == "c" else "none"}" stroke="#a3421c" stroke-width="{r / 3:.1f}"/>')
    return "\n".join(out + ["</svg>"])


def trace(key, spec, cat):
    sharp = ROOT / "photos" / "hires" / f'{spec["photo"]}.jpg'
    width = spec.get("width", WIDTH)  # the outline coordinates in traces.json use this width
    img = imread(sharp if "width" in spec else ROOT / cat[str(spec["photo"])]["file"])
    H, W = img.shape[:2]
    a, b, c, d = spec.get("crop", [0, 0, 1, 1])
    img = img[int(b * H):int(d * H), int(a * W):int(c * W)]
    img = cv2.resize(img, (width, round(img.shape[0] * width / img.shape[1])),
                     interpolation=cv2.INTER_AREA if img.shape[1] > width else cv2.INTER_CUBIC)
    lab = segment(img, spec)
    stones = measure(lab)
    h, w = lab.shape
    folder = OUT / key
    folder.mkdir(parents=True, exist_ok=True)
    imwrite(folder / "photo.jpg", img)
    save_labels(folder, lab)
    over = img.copy()
    for s in stones:
        cv2.polylines(over, [np.array(s["outline"])], True, (40, 40, 255), 2, cv2.LINE_AA)
    imwrite(folder / "overlay.jpg", over)
    (folder / "drawing.svg").write_text(svg(stones, w, h, f"Line drawing {key}", spec.get("nubs", [])), encoding="utf-8")
    (folder / "stones.json").write_text(json.dumps(dict(photo=spec["photo"], width=w, height=h, stones=stones, nubs=spec.get("nubs", []))), encoding="utf-8")
    whole = [s for s in stones if not s["cut_off"]]
    print(f"{key}: {len(stones)} stones, {len(whole)} whole, "
          f"{sum(s['shape'] == 'squared' for s in whole)} squared, "
          f"connectors {[s['id'] for s in stones if s['small_connector']]}", flush=True)


if __name__ == "__main__":
    cat = json.loads((ROOT / "data" / "catalog.json").read_text(encoding="utf-8"))
    todo = json.loads((ROOT / "data" / "traces.json").read_text(encoding="utf-8"))
    for key in sys.argv[1:] or todo:
        trace(key, todo[key], cat)
