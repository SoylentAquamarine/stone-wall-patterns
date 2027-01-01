"""Turn open map data into the 3D sites: python tools/site_model.py
Reads data/maps/ (wall and building lines from OpenStreetMap, heights from the Copernicus 30 m model)
and writes docs/visit/data/<place>.json, <place>-ground.bin (1 m grid, centimetres) and <place>-far.bin (the real skyline)."""
import re
import json, math
from pathlib import Path
import cv2
import numpy as np
from scipy import ndimage, sparse
from scipy.sparse.linalg import cg

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "visit" / "data"
# centre, half size east-west and north-south in metres, usual step at a terrace wall
OLD = ("ruins", "pyramid", "temple", "tomb", "shrine", "castle", "tower", "monument", "mausoleum", "stupa", "pagoda", "fortification", "gate", "gatehouse", "church", "cathedral", "palace")
PLACES = {"machu-picchu": dict(c=(-13.16375, -72.54480), half=(290, 330), step=2.2),
          "sacsayhuaman": dict(c=(-13.50790, -71.98200), half=(330, 330), step=1.2),
          "pumapunku": dict(c=(-16.56170, -68.68000), half=(190, 190), step=1.0),
          # the centre of Tiwanaku shares the Pumapunku map files
          "tiwanaku": dict(c=(-16.555736, -68.673797), half=(240, 225), step=2.0, src="pumapunku"),
          # places fetched with tools/fetch_map.py. rampart = height in metres of thick town walls mapped as outlines
          "mycenae": dict(c=(37.73044, 22.757777), half=(300, 260), step=1.5, rampart=6.0),
          # pyr: pyramids become part of the ground, and ruined tombs become solid blocks `rampart` metres high
          "giza": dict(c=(29.9761, 31.1331), half=(600, 540), step=1.5, rampart=4.0, pyr=True)}
ANDES = ("machu-picchu", "sacsayhuaman", "pumapunku", "tiwanaku")
FLAT = ("pumapunku", "tiwanaku")          # high plain: the 30 m heights can't show a platform, so walls decide more
# Tiwanaku: OpenStreetMap wall numbers. Heights above the plain are our estimates (see docs/visit/places.js).
KALASASAYA, COURT, SUNKEN, AKAPANA = 255036502, 255036495, 255036496, 74154895
BIG = "Murallas de Sacsayhuamán"          # the three giant zigzag walls
RINGS, SPOKES = 150, 480


def shoelace(p):  # twice the area inside a closed line
    return float((p[:-1, 0] * p[1:, 1] - p[1:, 0] * p[:-1, 1]).sum())


def stitch(parts):
    """Join the pieces of a mapped outline into closed rings."""
    parts, rings = [np.asarray(p, float) for p in parts if len(p) > 1], []
    while parts:
        r = parts.pop(0)
        while not np.allclose(r[0], r[-1], atol=.05):
            for i, q in enumerate(parts):
                if np.allclose(q[0], r[-1], atol=.05):
                    r = np.vstack([r, q[1:]]); break
                if np.allclose(q[-1], r[-1], atol=.05):
                    r = np.vstack([r, q[::-1][1:]]); break
            else:
                break
            parts.pop(i)
        if len(r) > 3 and np.allclose(r[0], r[-1], atol=.05):
            rings.append(r)
    return rings


def build(place, c, half, step, src=None, rampart=0, pyr=False, most=40000):
    la0, lo0 = c
    kx, ky = 111320 * math.cos(math.radians(la0)), 110650
    src = src or place
    m = json.loads((ROOT / f"data/maps/{src}-heights.json").read_text())
    dem = cv2.imread(str(ROOT / f"data/maps/{src}-heights.png"), -1).astype(np.float64) * m["unit"] + m["min"]
    bad = dem < (500 if place in ANDES else -450)       # holes in the heights
    if bad.any():
        dem = dem[tuple(ndimage.distance_transform_edt(bad, return_distances=False, return_indices=True))]
    smooth = ndimage.spline_filter(dem, order=3)

    def real(x, z):  # metres above sea level at x east, z south of the centre
        lon, lat = lo0 + x / kx, la0 - z / ky
        return ndimage.map_coordinates(smooth, [(lat - m["north"]) / m["dy"] - .5, (lon - m["west"]) / m["dx"] - .5], order=3, prefilter=False, mode="nearest")

    osm = json.loads((ROOT / f"data/maps/{src}-osm.json").read_text(encoding="utf-8"))["features"]
    xy = lambda pts: np.array([[(a - lo0) * kx, -(b - la0) * ky] for a, b in pts])
    inside = lambda p, pad=0: (abs(p[:, 0]) < half[0] - pad).all() and (abs(p[:, 1]) < half[1] - pad).all()
    walls, houses, woods, paths, names, ramparts, mounds, areas, pyramids, stones = [], [], [], [], [], [], [], [], [], []
    for f in osm:
        t = f["tags"]
        label = t.get("name:en") or t.get("name")
        if "point" in f:
            p = xy([f["point"]])
            if inside(p) and (label if rampart else True):
                names.append([label if rampart else t["name"], *p[0].round(1).tolist()])
        lines = [f["line"]] if "line" in f else [l for _, l in f.get("rel", [])]
        if pyr and "highway" not in t and "barrier" not in t:
            rings = [r for r in stitch([xy(l) for l in lines if len(l) > 1]) if len(r) > 3 and np.allclose(r[0], r[-1]) and inside(r, 6)]
            rings.sort(key=lambda r: -abs(shoelace(r)))
            if rings and (t.get("building") == "pyramid" or t.get("tomb") == "pyramid"):
                pyramids.append(dict(n=label or "", p=rings[0], h=float(t["height"]) if "height" in t else None))
                continue
            old = t.get("building") in OLD or t.get("historic") in ("ruins", "temple", "tomb", "monument", "castle", "fort", "building", "pyramid", "city_gate", "archaeological_site") and ("building" in t or abs(shoelace(rings[0])) / 2 < 1500 if rings else False)
            if rings and old and t.get("tomb") != "tumulus" and t.get("building") != "sphinx" and 30 < abs(shoelace(rings[0])) / 2 < most:
                tall = float(re.match(r"[\d.]+", t["height"])[0]) if re.match(r"[\d.]+", t.get("height", "")) else 3.0 * float(t["building:levels"]) if re.match(r"[\d.]+$", t.get("building:levels", "")) else rampart if t.get("building") == "ruins" or t.get("historic") == "ruins" or "ruins" in t else rampart * 2
                ramparts.append(dict(rings=rings[:1], h=min(tall, 60), solid=True, n=label or ""))   # a solid block: a tomb, a temple platform
                continue
        if pyr and "point" in f and ("megalith_type" in t or t.get("historic") in ("stone", "megalith", "standing_stone")) and inside(xy([f["point"]]), 3):
            stones.append([*xy([f["point"]])[0].round(1).tolist(), float(t["height"]) if re.match(r"[\d.]+$", t.get("height", "")) else 0])
        if pyr and "line" in f and t.get("historic") == "stone" and len(f["line"]) > 3 and inside(xy(f["line"]), 3) and abs(shoelace(xy(f["line"]))) / 2 < 60:   # a stone drawn as an outline
            stones.append([*xy(f["line"])[:-1].mean(0).round(1).tolist(), float(t["height"]) if re.match(r"[\d.]+$", t.get("height", "")) else 0])
            continue
        if rampart and t.get("wall") == "castle_wall" and "rel" in f:      # a thick wall drawn as an outline
            rings = sorted(stitch([xy(l) for l in lines]), key=lambda r: -abs(shoelace(r)))
            rings = [r for r in rings if abs(shoelace(r)) / 2 > 80]     # tiny rings are gate thresholds
            if rings:
                ramparts.append(dict(rings=rings, h=rampart))
                continue
        if rampart and label and "highway" not in t and "barrier" not in t and "line" in f and len(f["line"]) > 3 and f["line"][0] == f["line"][-1] and t.get("historic") != "archaeological_site" and inside(xy(f["line"]), 3):
            areas.append(dict(n=label, p=xy(f["line"]), k=t.get("tomb") or t.get("historic") or t.get("building") or ""))
        for l in lines:
            p = xy(l)
            if len(p) < 2:
                continue
            if rampart and t.get("tomb") == "tumulus" and inside(p, 3):
                mounds.append(p)
                continue
            if rampart and t.get("historic") in ("ruins", "granary") and "building" not in t and len(p) > 3 and np.allclose(p[0], p[-1]) and inside(p, 3) and abs(shoelace(p)) / 2 < 2500 and "Circle" not in (label or "") and "κύκλος" not in (label or ""):
                houses.append(dict(p=p, ruin=True, name=label or ""))
                continue
            if t.get("natural") in ("wood", "scrub") or t.get("landuse") == "forest":
                woods.append(p)
            if "highway" in t:
                paths.append((p, t["highway"]))
                continue
            if not inside(p, 3):
                continue
            if "building" in t:
                if t.get("name") == "Muyuqmarka":
                    continue
                houses.append(dict(p=p, ruin=t["building"] == "ruins", name=t.get("name", "")))
            elif t.get("barrier") in ("wall", "retaining_wall", "city_wall"):
                big = t.get("name") == BIG and t["barrier"] == "retaining_wall"
                walls.append(dict(p=p, id=f["id"], hold=(t["barrier"] == "retaining_wall" or (place == "pumapunku" and (len(p) > 5 or t["barrier"] == "city_wall")) or (place == "tiwanaku" and t["barrier"] == "city_wall")) and f["id"] not in (KALASASAYA, COURT, SUNKEN), big=big, old=place != "sacsayhuaman" or "ruins" in t or big or (len(p) > 15 and np.allclose(p[0], p[-1])) or t["barrier"] == "city_wall"))

    # ground: a 1 m grid that keeps the real slope but steps at every wall
    W, H = 2 * half[0] + 1, 2 * half[1] + 1
    gx, gz = np.meshgrid(np.arange(W) - half[0], np.arange(H) - half[1])
    h0 = real(gx.astype(float), gz.astype(float))
    if pyramids:                                            # the satellite heights show each pyramid as a blurred hill: take it out
        hill = np.zeros((H, W), np.uint8)
        for q in pyramids:
            cv2.fillPoly(hill, [np.round(q["p"] + np.array(half)).astype(np.int32)], 1)
        hill = ndimage.binary_dilation(hill, iterations=45)
        todo, flat = hill.copy(), h0.copy()
        for sg in (15, 30, 60, 120, 240):
            den = ndimage.gaussian_filter((~hill).astype(float), sg)
            num = ndimage.gaussian_filter(np.where(hill, 0, h0), sg)
            ok = todo & (den > .08)
            flat[ok] = num[ok] / den[ok]
            todo &= ~ok
        soft = ndimage.gaussian_filter(hill.astype(float), 6)
        h0 = h0 * (1 - soft) + ndimage.gaussian_filter(flat, 6) * soft
    lab, near = np.zeros((H, W), np.int32), np.zeros((H, W), np.uint8)
    jump = np.zeros((H, W), np.float32)
    # each cell edge crossed by a wall is cut; cutx is between (i,j),(i,j+1), cuty between (i,j),(i+1,j)
    cutx, cuty = np.zeros((H, W), np.float32), np.zeros((H, W), np.float32)
    for w in walls:
        q = w["p"] + np.array(half)
        d = 6.0 if w["big"] else step if w["hold"] else .8 if place == "sacsayhuaman" else .4
        for (x0, z0), (x1, z1) in zip(q[:-1], q[1:]):
            L = math.hypot(x1 - x0, z1 - z0)
            if L < .05:
                continue
            for i in range(int(math.floor(min(z0, z1))), int(math.ceil(max(z0, z1))) + 1):   # grid rows it crosses
                if min(z0, z1) <= i < max(z0, z1):
                    x = x0 + (i - z0) / (z1 - z0) * (x1 - x0)
                    j = int(math.floor(x))
                    if 0 <= i < H and 0 <= j < W - 1:
                        cutx[i, j] = max(cutx[i, j], d)
            for j in range(int(math.floor(min(x0, x1))), int(math.ceil(max(x0, x1))) + 1):
                if min(x0, x1) <= j < max(x0, x1):
                    z = z0 + (j - x0) / (x1 - x0) * (z1 - z0)
                    i = int(math.floor(z))
                    if 0 <= j < W and 0 <= i < H - 1:
                        cuty[i, j] = max(cuty[i, j], d)
        cv2.polylines(near, [np.round(q).astype(np.int32)], False, 1, 1)
    far = ndimage.distance_transform_edt(near == 0)
    trust = np.where(far < 6, 1 / 14 ** 2, np.clip((far - 6) / 10, 0, 1) ** 2 * .5 + 1 / 14 ** 2)
    # push the steps apart: which side is higher comes from the real slope
    s = ndimage.gaussian_filter(h0, 7)
    gzv, gxv = np.gradient(s)
    n = W * H
    idx = np.arange(n).reshape(H, W)
    rows, cols, vals, rhs = [idx.ravel()], [idx.ravel()], [trust.ravel()], (trust * h0).ravel().copy()

    def link(a, b, wt, d):  # wants h[b] - h[a] = d
        rows.extend([a, b, a, b]); cols.extend([a, b, b, a]); vals.extend([wt, wt, -wt, -wt])
        np.add.at(rhs, a, -wt * d); np.add.at(rhs, b, wt * d)
    for cut, g, a, b in ((cutx[:, :-1], gxv[:, :-1], idx[:, :-1], idx[:, 1:]), (cuty[:-1], gzv[:-1], idx[:-1], idx[1:])):
        c_ = cut.ravel() > 0
        lean = np.clip(g.ravel() / .06, -1, 1)
        wt = np.where(c_, np.where(cut.ravel() > 5, .25, .035), 1.0)
        link(a.ravel(), b.ravel(), wt, np.where(c_, cut.ravel() * lean, 0.0))
    A = sparse.csr_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))), (n, n))
    h, info = cg(A, rhs, x0=h0.ravel(), rtol=1e-7, maxiter=4000, M=sparse.diags(1 / A.diagonal()))
    h = h.reshape(H, W)
    edge = np.minimum.reduce([gx + half[0], half[0] - gx, gz + half[1], half[1] - gz])
    k = np.clip(edge / 25, 0, 1); k = k * k * (3 - 2 * k)
    h = h0 * (1 - k) + h * k
    extra = {}
    if rampart:
        fill = lambda p: cv2.fillPoly(np.zeros((H, W), np.uint8), [np.round(p + np.array(half)).astype(np.int32)], 1).astype(bool)
        for p in mounds:                                    # burial mounds: a dome over the mapped circle
            cx, cz = p[:-1].mean(0)
            r = float(np.hypot(*(p[:-1] - [cx, cz]).T).mean())
            d = np.hypot(gx - cx, gz - cz) / (r * 1.15)
            h += np.where(d < 1, r * .55 * (1 - d * d), 0)
        raised = np.zeros((H, W), np.float32)
        gate = np.zeros((H, W), np.uint8)                   # paths go through a town wall at ground level
        for p, k in paths:
            cv2.polylines(gate, [np.round(p + np.array(half)).astype(np.int32)], False, 1, 4)
        for rp in ramparts:
            rings = rp["rings"]
            on = fill(rings[0])
            for r in rings[1:]:
                on &= ~fill(r)
            if not rp.get("solid"):
                on &= gate == 0
            raised = np.maximum(raised, on * rp["h"])
        for rp in ramparts:
            for r in rp["rings"]:                           # the wall faces stop either side of a gateway
                if rp.get("solid"):
                    walls.append(dict(p=r, id=0, hold=True, big=True, old=True, more=dict(r=.3)))
                    continue
                seg = np.hypot(*np.diff(r, axis=0).T)
                at = np.concatenate([[0], np.cumsum(seg)])
                t = np.arange(0, at[-1], .5)
                q = np.c_[np.interp(t, at, r[:, 0]), np.interp(t, at, r[:, 1])]
                g = np.round(q + np.array(half)).astype(int)
                keep = gate[np.clip(g[:, 1], 0, H - 1), np.clip(g[:, 0], 0, W - 1)] == 0
                run = []
                for pt, ok in zip(q.tolist() + [None], keep.tolist() + [False]):
                    if ok:
                        run.append(pt)
                    else:
                        if len(run) > 3:
                            line = cv2.approxPolyDP(np.array(run, np.float32)[:, None], .12, False)[:, 0].astype(float)
                            walls.append(dict(p=line, id=0, hold=True, big=True, old=True, more=dict(r=.5)))
                        run = []
        h = h + raised
        extra = dict(areas=[dict(n=a["n"], k=a["k"], p=np.round(a["p"], 1).tolist()) for a in areas])
        best = {}
        for q in pyramids:                                  # the same pyramid mapped twice: keep the bigger outline
            k = q["n"] or id(q)
            if k not in best or abs(shoelace(q["p"])) > abs(shoelace(best[k]["p"])):
                best[k] = q
        out = []
        for q in best.values():
            ring = cv2.approxPolyDP(q["p"][:-1].astype(np.float32)[:, None], 1.5, True)[:, 0].astype(float)
            if len(ring) < 3:
                continue
            if shoelace(np.vstack([ring, ring[:1]])) < 0:
                ring = ring[::-1]
            top = (ring.min(0) + ring.max(0)) / 2
            side = math.sqrt(abs(shoelace(np.vstack([ring, ring[:1]]))) / 2)
            tall = q["h"] or side * (pyr if isinstance(pyr, float) else .62)                     # no mapped height: an estimate from the size of the base
            gi = np.round(ring + np.array(half)).astype(int)
            foot = float(h[np.clip(gi[:, 1], 0, H - 1), np.clip(gi[:, 0], 0, W - 1)].mean())
            rise = np.full((H, W), 1e9)
            for a, b in zip(ring, np.roll(ring, -1, 0)):     # each face is a flat plane from one base edge to the top
                e = (b - a) / np.hypot(*(b - a))
                nrm = np.array([-e[1], e[0]])
                if np.dot(top - a, nrm) < 0:
                    nrm = -nrm
                rise = np.minimum(rise, ((gx - a[0]) * nrm[0] + (gz - a[1]) * nrm[1]) / np.dot(top - a, nrm))
            h = np.where(rise > 0, np.maximum(h, foot + tall * rise), h)
            out.append(dict(n=q["n"], p=np.round(ring, 1).tolist(), top=np.round(top, 1).tolist(), h=round(tall, 1), foot=round(foot, 1), est=int(not q["h"])))
        if out:
            extra["pyramids"] = out
        if stones:
            extra["stones"] = stones
        extra["blocks"] = [dict(n=rp["n"], h=rp["h"], c=np.round((rp["rings"][0].min(0) + rp["rings"][0].max(0)) / 2, 1).tolist(), s=np.round(rp["rings"][0].max(0) - rp["rings"][0].min(0), 1).tolist()) for rp in ramparts if rp.get("solid") and rp.get("n")]
        print(place, "ramparts", len(ramparts), "mounds", len(mounds), "named areas", len(areas))
    if place == "tiwanaku":
        aka = next(xy(f["line"]) for f in osm if f["id"] == AKAPANA)
        h, walls, extra = tiwanaku(h, walls, paths, half, aka)
    base = math.floor(h.min()) - 5
    steps = np.abs(np.diff(h, axis=0))[cuty[:-1] > 0]
    print(place, "walls", len(walls), "houses", len(houses), "cg", info, "relief", round(h.min()), round(h.max()), "typical step", np.percentile(steps, [10, 50, 90]).round(2) if steps.size else "none")
    OUT.mkdir(parents=True, exist_ok=True)
    np.round((h - base) * 100).astype("<u2").tofile(OUT / f"{place}-ground.bin")

    # skyline: rings around the site, finer near it
    r = np.geomspace(min(half) * .93, 8900, RINGS)
    a = np.arange(SPOKES) / SPOKES * 2 * math.pi
    # the inner rings follow the square edge of the grid so the two meet
    sq = np.minimum(half[0] / np.maximum(abs(np.cos(a)), 1e-9), half[1] / np.maximum(abs(np.sin(a)), 1e-9)) - 1
    mix = np.clip(np.linspace(1, -2.0, RINGS), 0, 1)[:, None]
    R = np.maximum(sq[None] * (r[:, None] / r[0]), 0) * mix + r[:, None] * (1 - mix)
    R = np.maximum.accumulate(R, 0)
    X, Z = R * np.cos(a), R * np.sin(a)
    Y = real(X, Z)
    X.astype("<f4"); far_out = np.concatenate([R.astype("<f4").ravel(), (Y - base).astype("<f4").ravel()])
    far_out.astype("<f4").tofile(OUT / f"{place}-far.bin")

    r1 = lambda p: np.round(p, 2).tolist()
    json.dump(dict(place=place, lat=la0, lon=lo0, base=base, half=list(half), rings=RINGS, spokes=SPOKES,
                   walls=[dict(p=r1(w["p"]), k=2 if w["big"] else 1 if w["hold"] else 0, **w.get("more", {})) for w in walls if w["old"]],
                   houses=[dict(p=r1(g["p"]), r=int(g["ruin"]), n=g["name"]) for g in houses],
                   paths=[dict(p=r1(np.clip(p, [-half[0], -half[1]], half)), k=k) for p, k in paths if (abs(p) < np.array(half) * 1.0).all(1).any()],
                   woods=[r1(p) for p in woods], names=names, **extra),
              open(OUT / f"{place}.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    return h, walls, houses, names, half


def tiwanaku(h, walls, paths, half, aka):
    """Shape the three things the 30 m heights can't show: the raised Kalasasaya with its sunken court,
    the Semi-subterranean Temple, and their stairs. Positions are the mapped walls; the heights are estimates."""
    H, W = h.shape
    by = {w["id"]: w for w in walls}
    grid = lambda p: np.round(np.asarray(p) + np.array(half)).astype(np.int32)

    def mask(p, grow=0):
        m = np.zeros((H, W), np.uint8)
        cv2.fillPoly(m, [grid(p)], 1)
        return ndimage.binary_dilation(m, iterations=grow) if grow else m.astype(bool)

    def around(p):  # the level of the plain just outside
        return float(np.median(h[mask(p, 9) & ~mask(p, 4)]))

    def ramp(a, b, wide, ya, yb):
        a, b = np.asarray(a, float), np.asarray(b, float)
        d = b - a
        L = np.hypot(*d)
        gx, gz = np.meshgrid(np.arange(W) - half[0], np.arange(H) - half[1])
        t = ((gx - a[0]) * d[0] + (gz - a[1]) * d[1]) / L / L
        off = np.abs((gx - a[0]) * d[1] - (gz - a[1]) * d[0]) / L
        on = (t >= 0) & (t <= 1) & (off <= wide / 2)
        h[on] = (ya + (yb - ya) * t)[on]

    k, c, s = by[KALASASAYA]["p"], by[COURT]["p"], by[SUNKEN]["p"]
    plain = around(k)
    top, court = plain + 3.0, plain + 2.0
    # the plain right outside the walls is level, so every wall shows its full height
    h[mask(k, 14) & ~mask(k)] = plain
    h[mask(k)] = top
    inner = mask(c)
    lvl = np.where(inner, court, top)
    west = ndimage.gaussian_filter(lvl, 5)     # the court is open to the west: no wall there, so a gentle bank
    gx = np.arange(W) - half[0]
    lvl = np.where((gx < c[:, 0].min() + 6)[None, :], west, lvl)
    h[mask(k)] = lvl[mask(k)]
    # east stairs: the wall steps back to make room for them (points 7 to 10 of the outline)
    e0, e1 = (k[7] + k[10]) / 2, (k[8] + k[9]) / 2
    ramp(e0 + (e0 - e1) * .25, e1, 6.4, plain, court)
    ramp(e1, e1 + (e1 - e0) * .6, 6.4, court, court)
    gate = dict(at=np.round(e1, 2).tolist(), face=np.round((e0 - e1) / np.hypot(*(e0 - e1)), 3).tolist())
    stairs = [dict(a=np.round(e0, 2).tolist(), b=np.round(e1, 2).tolist(), w=6.2, y0=round(plain, 2), y1=round(court, 2))]
    paths.append((np.array([e0 + (e0 - e1) * 3, e1 + (e1 - e0) * 2]), "footway"))
    w = by[KALASASAYA]
    walls = [q for q in walls if q is not w]
    for part in (k[:9], k[9:]):                # leave the doorway open at the top of the stairs
        walls.append(dict(w, p=part, more=dict(r=.9, pil=1)))
    by[COURT]["more"] = dict(r=.35)
    # the sunken temple, with its stairs coming down from the south
    sp = around(s)
    floor = sp - 2.0
    h[mask(s, 12) & ~mask(s)] = sp
    h[mask(s)] = floor
    a, b = (s[0] + s[-1]) / 2, (s[1] + s[-2]) / 2
    ramp(a + (a - b) * .15, b, 4.6, sp, floor)
    stairs.append(dict(a=np.round(a, 2).tolist(), b=np.round(b, 2).tolist(), w=4.0, y0=round(sp, 2), y1=round(floor, 2)))
    by[SUNKEN]["more"] = dict(r=.45, pil=2)
    # Akapana: seven steps inside the mapped outline, 16.5 m in all. Today most of them are worn or buried,
    # so this is the pyramid's plan made tidy, and the walls we add are marked as guesses (g=1).
    am = mask(aka)
    ap = around(aka)
    walls = [w for w in walls if not (w["id"] not in (KALASASAYA, COURT, SUNKEN) and am[tuple(np.clip(grid(w["p"]).T[::-1], 0, [[H - 1], [W - 1]]))].mean() > .5)]
    deep = ndimage.distance_transform_edt(am)
    tier = np.clip(np.ceil(deep / 8.0), 0, 7)
    rise = 16.5 / 7
    h[mask(aka, 10) & ~am] = ap
    h[am] = (ap + tier * rise)[am]
    pit = np.clip((deep - 62) / 14, 0, 1)      # the robbers' pit in the top
    h -= pit * pit * (3 - 2 * pit) * 4.0
    for n in range(7):
        cs, _ = cv2.findContours((deep > n * 8.0).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        for c_ in cs:
            c_ = cv2.approxPolyDP(c_, .8, True)[:, 0].astype(float) - np.array(half)
            if len(c_) > 3:
                walls.append(dict(p=np.vstack([c_, c_[:1]]), id=-n - 1, hold=True, big=False, old=True, more=dict(g=1, r=.15)))
    # the stairs on the west side, up the middle of each step
    wx, cz = aka[:, 0].min(), float(np.mean(aka[:-1, 1]))
    for n in range(7):
        a, b = np.array([wx + n * 8.0 - 1.2, cz]), np.array([wx + n * 8.0 + 2.6, cz])
        ramp(a, b, 5.0, ap + n * rise, ap + (n + 1) * rise)
        stairs.append(dict(a=a.round(2).tolist(), b=b.round(2).tolist(), w=4.6, y0=0, y1=1))
    paths.append((np.array([[wx - 14, cz], [wx + 60, cz]]), "footway"))
    return h, walls, dict(stairs=stairs, gate=gate, levels=dict(plain=round(plain, 2), kalasasaya=round(top, 2), court=round(court, 2), sunken=round(floor, 2)))


if __name__ == "__main__":
    import sys
    for k, v in PLACES.items():
        if len(sys.argv) < 2 or k in sys.argv[1:]:
            build(k, **v)
