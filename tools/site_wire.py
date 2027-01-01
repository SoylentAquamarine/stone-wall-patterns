"""Draw whole sites as seamless line drawings: python tools/site_wire.py [name ...]
For each place in SITES it reads data/maps/<name>-osm.json and -heights.png (see fetch_map.py) and writes
  docs/wire/<name>-plan.svg   the layout from straight above, with height lines
  docs/wire/<name>-view.svg   the same lines raised into a wireframe seen from the air, nearer things hiding farther ones
  data/wire/<name>.json       the lines themselves in metres, for tools/site_patterns.py
Positions are the mapped ones. Heights of walls and buildings are tagged heights where the map has them and
simple estimates otherwise (see `tall`), so the views show layout, not elevation drawings."""
import json, math, re, sys
from pathlib import Path
import cv2
import numpy as np
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
MAPS, OUT, DATA = ROOT / "data/maps", ROOT / "docs/wire", ROOT / "data/wire"
PAPER, INK, FAINT, RED = "#f4f7f9", "#17324d", "#9db0bf", "#a3401b"

# c = centre (lat, lon); r = half the window in metres; az = compass direction the view looks toward;
# wall = usual height of a free-standing wall; pyr = pyramid height as a share of its side; visit = key in docs/visit/places.js
SITES = {
    "machu-picchu": dict(title="Machu Picchu", where="Peru", c=(-13.16375, -72.5448), r=300, az=330, wall=2.0, visit="machu-picchu", all=True),
    "sacsayhuaman": dict(title="Sacsayhuamán", where="Peru", c=(-13.5079, -71.982), r=320, az=20, wall=1.2, visit="sacsayhuaman"),
    "ollantaytambo": dict(title="Ollantaytambo", where="Peru", c=(-13.2566, -72.2657), r=300, az=300, wall=1.5),
    "pisac": dict(title="Pisac", where="Peru", c=(-13.4085, -71.844), r=520, az=20, wall=1.5),
    "cusco": dict(title="Cusco, the old centre", where="Peru", c=(-13.5183, -71.9757), r=420, az=0, wall=3),
    "tiwanaku": dict(title="Tiwanaku", where="Bolivia", c=(-16.555736, -68.673797), r=240, az=20, wall=1.5, src="pumapunku", visit="tiwanaku", flat=3),
    "pumapunku": dict(title="Pumapunku", where="Bolivia", c=(-16.5617, -68.68), r=170, az=20, wall=1, visit="pumapunku", flat=3),
    "teotihuacan": dict(title="Teotihuacan", where="Mexico", c=(19.6895, -98.8445), r=1350, az=15, wall=2, pyr=.29),
    "chichen-itza": dict(title="Chichén Itzá", where="Mexico", c=(20.6830, -88.5686), r=650, az=20, wall=2, pyr=.45, flat=3),
    "vinapu": dict(title="Ahu Vinapu", where="Easter Island, Chile", c=(-27.1757, -109.4063), r=220, az=200, wall=1.5),
    "tongariki": dict(title="Ahu Tongariki", where="Easter Island, Chile", c=(-27.1258, -109.2769), r=260, az=160, wall=1.5),
    "stonehenge": dict(title="Stonehenge", where="England", c=(51.17888, -1.82618), r=95, az=50, wall=1, flat=2),
    "avebury": dict(title="Avebury", where="England", c=(51.4286, -1.8542), r=420, az=0, wall=1.5, flat=2),
    "newgrange": dict(title="Newgrange", where="Ireland", c=(53.6947, -6.4755), r=220, az=340, wall=1.5),
    "carnac": dict(title="Carnac, the Ménec stones", where="France", c=(47.5925, -3.0820), r=700, az=20, wall=1.2, flat=2),
    "mycenae": dict(title="Mycenae", where="Greece", c=(37.73044, 22.757777), r=300, az=40, wall=1.2, rampart=6, visit="mycenae"),
    "tiryns": dict(title="Tiryns", where="Greece", c=(37.5995, 22.7997), r=220, az=20, wall=1.5, rampart=6, flat=2),
    "delphi": dict(title="Delphi", where="Greece", c=(38.4824, 22.5010), r=300, az=350, wall=2),
    "alatri": dict(title="Alatri", where="Italy", c=(41.7264, 13.3420), r=380, az=0, wall=4, rampart=8),
    "norba": dict(title="Norba", where="Italy", c=(41.5912, 12.9620), r=420, az=20, wall=3, rampart=5),
    "segesta": dict(title="Segesta", where="Sicily, Italy", c=(37.9415, 12.8324), r=300, az=300, wall=2),
    "hagar-qim": dict(title="Ħaġar Qim and Mnajdra", where="Malta", c=(35.8278, 14.4400), r=330, az=20, wall=3),
    "ggantija": dict(title="Ġgantija", where="Gozo, Malta", c=(36.0473, 14.2690), r=180, az=330, wall=4),
    "hattusa": dict(title="Hattusa", where="Turkey", c=(40.0140, 34.6170), r=1150, az=200, wall=1.5, rampart=6),
    "alacahoyuk": dict(title="Alaca Höyük", where="Turkey", c=(40.2345, 34.6955), r=220, az=20, wall=1.5),
    "didyma": dict(title="Didyma", where="Turkey", c=(37.3849, 27.2565), r=200, az=40, wall=3),
    "gobekli-tepe": dict(title="Göbekli Tepe", where="Turkey", c=(37.2232, 38.9225), r=220, az=20, wall=2),
    "baalbek": dict(title="Baalbek", where="Lebanon", c=(34.0069, 36.2039), r=300, az=290, wall=6),
    "persepolis": dict(title="Persepolis", where="Iran", c=(29.9355, 52.8916), r=420, az=70, wall=4),
    "giza": dict(title="Giza", where="Egypt", c=(29.9755, 31.1320), r=950, az=315, wall=2, pyr=.62, ruin=4),
    "abydos": dict(title="Abydos, with the Osireion", where="Egypt", c=(26.1849, 31.9190), r=300, az=220, wall=5, flat=2),
    "karnak": dict(title="Karnak", where="Egypt", c=(25.7188, 32.6573), r=600, az=110, wall=8, flat=2),
    "great-zimbabwe": dict(title="Great Zimbabwe", where="Zimbabwe", c=(-20.2705, 30.9335), r=700, az=20, wall=5),
    "angkor-wat": dict(title="Angkor Wat", where="Cambodia", c=(13.4125, 103.8670), r=950, az=90, wall=4, flat=4),
    "borobudur": dict(title="Borobudur", where="Java, Indonesia", c=(-7.6079, 110.2038), r=260, az=0, wall=2),
    "osaka-castle": dict(title="Osaka Castle", where="Japan", c=(34.6873, 135.5259), r=620, az=20, wall=6, flat=2),
    "nan-madol": dict(title="Nan Madol", where="Pohnpei, Micronesia", c=(6.8442, 158.3350), r=500, az=20, wall=4, flat=3),
    # second batch, added 1 January 2027
    "choquequirao": dict(title="Choquequirao", where="Peru", c=(-13.39412, -72.87399), r=380, az=330, wall=1.5),
    "moray": dict(title="Moray", where="Peru", c=(-13.33008, -72.19608), r=260, az=20, wall=1.5),
    "chan-chan": dict(title="Chan Chan", where="Peru", c=(-8.10492, -79.07535), r=1000, az=20, wall=4, flat=2),
    "caral": dict(title="Caral", where="Peru", c=(-10.89266, -77.52244), r=520, az=20, wall=2, pyr=.2),
    "kuelap": dict(title="Kuélap", where="Peru", c=(-6.4204, -77.92396), r=340, az=60, wall=3, rampart=10),
    "tikal": dict(title="Tikal", where="Guatemala", c=(17.22205, -89.62466), r=700, az=20, wall=2, pyr=.6),
    "copan": dict(title="Copán", where="Honduras", c=(14.83792, -89.14169), r=330, az=20, wall=1.5, pyr=.4),
    "palenque": dict(title="Palenque", where="Mexico", c=(17.48401, -92.04589), r=320, az=200, wall=2, pyr=.4),
    "uxmal": dict(title="Uxmal", where="Mexico", c=(20.35988, -89.77083), r=330, az=20, wall=2, pyr=.45),
    "monte-alban": dict(title="Monte Albán", where="Mexico", c=(17.04397, -96.76803), r=350, az=20, wall=1.5, pyr=.25),
    "tula": dict(title="Tula", where="Mexico", c=(20.06403, -99.34059), r=230, az=20, wall=2, pyr=.25),
    "pueblo-bonito": dict(title="Pueblo Bonito, Chaco Canyon", where="New Mexico, United States", c=(36.0608, -107.96178), r=150, az=350, wall=2.5),
    "callanish": dict(title="Callanish", where="Isle of Lewis, Scotland", c=(58.1976, -6.74507), r=120, az=20, wall=1.2),
    "knossos": dict(title="Knossos", where="Crete, Greece", c=(35.29794, 25.16295), r=170, az=20, wall=1.5, most=15000),
    "acropolis": dict(title="Acropolis of Athens", where="Greece", c=(37.9713, 23.7265), r=260, az=30, wall=2, rampart=8, most=15000),
    "pompeii": dict(title="Pompeii", where="Italy", c=(40.75091, 14.4875), r=720, az=20, wall=3),
    "su-nuraxi": dict(title="Su Nuraxi, Barumini", where="Sardinia, Italy", c=(39.70586, 8.99101), r=80, az=20, wall=2.5),
    "troy": dict(title="Troy", where="Turkey", c=(39.95719, 26.23832), r=180, az=150, wall=2),
    "ephesus": dict(title="Ephesus", where="Turkey", c=(37.93851, 27.34205), r=520, az=150, wall=2.5),
    "palmyra": dict(title="Palmyra", where="Syria", c=(34.55163, 38.26736), r=850, az=300, wall=2.5),
    "jerash": dict(title="Jerash", where="Jordan", c=(32.2795, 35.8908), r=560, az=340, wall=2.5),
    "petra": dict(title="Petra", where="Jordan", c=(30.32902, 35.44262), r=620, az=60, wall=2.5),
    "masada": dict(title="Masada", where="Israel", c=(31.3155, 35.35375), r=430, az=340, wall=2),
    "ur": dict(title="Ur", where="Iraq", c=(30.9615, 46.1055), r=420, az=200, wall=2),
    "saqqara": dict(title="Saqqara", where="Egypt", c=(29.8712, 31.2168), r=620, az=300, wall=3, pyr=.45, ruin=3),
    "dahshur": dict(title="Dahshur", where="Egypt", c=(29.8000, 31.2110), r=1450, az=300, wall=2, pyr=.48, ruin=3),
    "meroe": dict(title="The pyramids of Meroe", where="Sudan", c=(16.93813, 33.74913), r=420, az=60, wall=1.5, pyr=1.2),
    "luxor-temple": dict(title="Luxor Temple", where="Egypt", c=(25.6996, 32.6392), r=320, az=200, wall=6, flat=2),
    "prambanan": dict(title="Prambanan", where="Java, Indonesia", c=(-7.75159, 110.49162), r=260, az=270, wall=2),
    "bayon": dict(title="Angkor Thom, with the Bayon", where="Cambodia", c=(13.44378, 103.85750), r=520, az=270, wall=3, flat=2),
    "hampi": dict(title="Hampi", where="India", c=(15.3345, 76.4610), r=850, az=250, wall=3),
    "himeji": dict(title="Himeji Castle", where="Japan", c=(34.83879, 134.69305), r=420, az=20, wall=4),
}
OLD_BUILDING = ("ruins", "pyramid", "temple", "tomb", "sphinx", "shrine", "castle", "tower", "monument", "mausoleum", "stupa", "pagoda", "fortification", "bunker", "gate", "gatehouse")
WALLS = ("wall", "city_wall", "retaining_wall")


def num(v):
    m = re.match(r"\s*(\d+(\.\d+)?)", str(v or ""))
    return float(m[1]) if m else None


def shoelace(p):
    return float((p[:-1, 0] * p[1:, 1] - p[1:, 0] * p[:-1, 1]).sum()) / 2


def stitch(ways):
    """Join the pieces of a map relation end to end into longer lines (rings where they close)."""
    ways = [list(map(tuple, w)) for w in ways if len(w) > 1]
    out = []
    while ways:
        cur = ways.pop()
        grew = True
        while grew and cur[0] != cur[-1]:
            grew = False
            for i, w in enumerate(ways):
                if w[0] == cur[-1]:
                    cur += w[1:]
                elif w[-1] == cur[-1]:
                    cur += w[-2::-1]
                elif w[-1] == cur[0]:
                    cur = w[:-1] + cur
                elif w[0] == cur[0]:
                    cur = w[:0:-1] + cur
                else:
                    continue
                ways.pop(i)
                grew = True
                break
        out.append(cur)
    return out


def read(name, s):
    """Sort the map features of one place into walls, built blocks, standing stones and paths, in metres."""
    la0, lo0 = s["c"]
    R = s["r"]
    kx, ky = 111320 * math.cos(math.radians(la0)), 110650
    src = s.get("src", name)
    feats = json.loads((MAPS / f"{src}-osm.json").read_text(encoding="utf-8"))
    xy = lambda pts: np.array([[(a - lo0) * kx, -(b - la0) * ky] for a, b in pts])
    near = lambda p: (np.abs(p) < R).all(1).any()
    walls, blocks, stones, paths, modern, water = [], [], [], [], [], []
    for f in feats["features"]:
        t = f["tags"]
        label = t.get("name:en") or t.get("name") or ""
        old = s.get("all") or "historic" in t or "ruins" in t or t.get("building") in OLD_BUILDING or "tomb" in t or "megalith_type" in t or "archaeological_site" in t or "site_type" in t
        if "point" in f:
            p = xy([f["point"]])[0]
            if max(abs(p)) < R and ("megalith_type" in t or t.get("historic") in ("stone", "megalith", "standing_stone", "boundary_stone", "rune_stone") or t.get("site_type") == "megalith" or (t.get("natural") == "stone" and s.get("stones")) or t.get("historic") == "monument" and "moai" in label.lower()):
                stones.append(dict(p=p.round(2).tolist(), h=num(t.get("height")) or 2.5, n=label))
            continue
        lines = [f["line"]] if "line" in f else stitch([l for role, l in f.get("rel", []) if role != "inner"])
        if "rel" in f and (t.get("building") == "pyramid" or t.get("tomb") == "pyramid") and lines:
            lines = [max(lines, key=lambda l: abs(shoelace(np.array(l, float))) if l[0] == l[-1] else 0)]                  # a pyramid mapped tier by tier: keep its foot
        for l in lines:
            p = xy(l)
            if len(p) < 2 or not near(p):
                continue
            closed = len(p) > 3 and np.allclose(p[0], p[-1])
            if "highway" in t or t.get("railway"):
                if t.get("highway") in ("footway", "path", "steps", "pedestrian", "track"):
                    paths.append(p)
                continue
            if t.get("natural") == "water" or t.get("waterway") in ("riverbank", "canal", "moat") or t.get("water"):
                if closed:
                    water.append(p)
                continue
            if t.get("barrier") in WALLS or t.get("historic") in ("citywalls", "city_wall", "wall") or t.get("wall") == "castle_wall" or t.get("man_made") == "embankment" and old:
                thick = t.get("wall") == "castle_wall" or t.get("barrier") == "city_wall" or t.get("historic") in ("citywalls", "city_wall")
                h = num(t.get("height")) or (s.get("rampart", 4) if thick else 1.5 if t.get("barrier") == "retaining_wall" else s["wall"])
                walls.append(dict(p=p.round(2).tolist(), h=min(h, 25), k="rampart" if thick else t.get("barrier", "wall"), n=label))
                continue
            if not closed:
                continue
            area = abs(shoelace(p))
            if area < 1.5 and t.get("historic") != "stone":
                continue
            if "megalith_type" in t and "building" not in t and area >= 60:
                continue                                   # the outline of a whole stone circle or row, not one stone
            if "megalith_type" in t and "building" not in t or t.get("historic") in ("stone", "megalith") and area < 60:
                c = p[:-1].mean(0)
                stones.append(dict(p=c.round(2).tolist(), h=num(t.get("height")) or 3, n=label, r=round(math.sqrt(area / math.pi), 2)))
                continue
            kind = t.get("building") or t.get("historic") or t.get("tomb") or ""
            if t.get("historic") == "archaeological_site" and "building" not in t and "tomb" not in t and area > 1500:
                continue                                   # the outline of the whole site, not a thing
            if area > s.get("most", 1e9):
                continue                                   # an outline drawn round a whole quarter or hill
            if ("building" in t or t.get("historic") in ("ruins", "tomb", "temple", "monument", "castle", "fort", "building", "pyramid", "granary", "city_gate", "yes", "archaeological_site") or "tomb" in t) and (old or s.get("all")):
                pyramid = t.get("building") == "pyramid" or t.get("tomb") == "pyramid" or t.get("historic") == "pyramid" or re.search(r"pyramid|pirámide|piramide", label, re.I)
                mound = t.get("tomb") in ("tumulus", "tholos") or t.get("man_made") == "tumulus"
                side = math.sqrt(area)
                h = num(t.get("height")) or (side * s.get("pyr", .62) if pyramid else side * .28 if mound else s.get("ruin", 1.2) if kind == "ruins" or t.get("ruins") else 3.5)
                if num(t.get("building:levels")) and not num(t.get("height")):
                    h = 3 * num(t["building:levels"])
                blocks.append(dict(p=p.round(2).tolist(), h=round(min(h, 160), 2), k="pyramid" if pyramid else "mound" if mound else "ruin" if (kind == "ruins" or t.get("ruins")) else "built", n=label, a=round(area)))
            elif "building" in t:
                modern.append(p.round(2).tolist())
    # a pyramid mapped twice under one name: keep the bigger outline
    best = {}
    for b in blocks:
        if b["k"] == "pyramid" and b["n"]:
            best[b["n"]] = max(best.get(b["n"], 0), b["a"])
    blocks = [b for b in blocks if not (b["k"] == "pyramid" and b["n"] and b["a"] < best[b["n"]])]
    blocks = [b for b in blocks if (np.abs(np.array(b["p"])[:-1].mean(0)) < R).all()]
    cut = []
    for w in walls:                                         # keep only the parts of each wall inside the window
        p = np.array(w["p"])
        inside = (np.abs(p) < R).all(1)
        run = []
        for q, ok in zip(p.tolist() + [None], inside.tolist() + [False]):
            if ok:
                run.append(q)
            else:
                if len(run) > 1:
                    cut.append(dict(w, p=run))
                run = []
    walls = cut
    return dict(walls=walls, blocks=blocks, stones=stones, paths=[p.round(2).tolist() for p in paths], modern=modern, water=[p.round(2).tolist() for p in water], date=feats.get("date", ""))


def land(name, s):
    """A function giving metres above sea level at x east, z south of the centre."""
    la0, lo0 = s["c"]
    kx, ky = 111320 * math.cos(math.radians(la0)), 110650
    src = s.get("src", name)
    m = json.loads((MAPS / f"{src}-heights.json").read_text())
    dem = cv2.imread(str(MAPS / f"{src}-heights.png"), -1).astype(np.float64) * m["unit"] + m["min"]
    if s.get("flat"):                                       # a surface model: buildings and trees stand in it, so smooth them out of flat sites
        dem = ndimage.gaussian_filter(dem, s["flat"])
    sm = ndimage.spline_filter(dem, order=3)
    return lambda x, z: ndimage.map_coordinates(sm, [(-(np.asarray(z, float)) / ky + la0 - m["north"]) / m["dy"] - .5, (np.asarray(x, float) / kx + lo0 - m["west"]) / m["dx"] - .5], order=3, prefilter=False, mode="nearest")


def path_d(pts):
    return "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in pts)


def draw_plan(name, s, d, G):
    R = s["r"]
    S = 1500 / (2 * R)                                      # pixels per metre
    P = lambda p: (np.asarray(p, float) + R) * S
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 1500" font-family="DejaVu Sans, Verdana, sans-serif"><rect width="1500" height="1500" fill="{PAPER}"/>']
    # height lines from the land
    n = 240
    ax = np.linspace(-R, R, n)
    gx, gz = np.meshgrid(ax, ax)
    h = G(gx, gz)
    span = float(h.max() - h.min())
    step = next(v for v in (.5, 1, 2, 5, 10, 20, 50) if span / v <= 26)
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    lv = np.arange(math.ceil(h.min() / step) * step, h.max(), step)
    cs = plt.contour(gx, gz, h, levels=lv) if len(lv) else None
    out.append(f'<g fill="none" stroke="{FAINT}" stroke-width=".7">')
    for i, segs in enumerate(cs.allsegs if cs else []):
        for sg in segs:
            if len(sg) > 2:
                out.append(f'<path d="{path_d(P(sg))}"{" stroke-width=\"1.5\"" if round(lv[i] / step) % 5 == 0 else ""}/>')
    out.append("</g>")
    plt.close("all")
    out.append('<g fill="#dfe8ee" stroke="none">' + "".join(f'<path d="{path_d(P(p))}Z"/>' for p in d["water"]) + "</g>")
    out.append(f'<g fill="none" stroke="{FAINT}" stroke-width="1.1" stroke-dasharray="5 4">' + "".join(f'<path d="{path_d(P(p))}"/>' for p in d["paths"]) + "</g>")
    out.append(f'<g fill="none" stroke="{FAINT}" stroke-width="1">' + "".join(f'<path d="{path_d(P(p))}Z"/>' for p in d["modern"]) + "</g>")
    out.append(f'<g fill="#e3eaef" stroke="{INK}" stroke-width="1.5" stroke-linejoin="round">' + "".join(f'<path d="{path_d(P(b["p"]))}Z"/>' for b in d["blocks"]) + "</g>")
    for b in d["blocks"]:
        if b["k"] == "pyramid":
            q = P(b["p"])
            c = q[:-1].mean(0)
            out.append(f'<g stroke="{INK}" stroke-width=".9">' + "".join(f'<path d="M{c[0]:.1f} {c[1]:.1f}L{x:.1f} {y:.1f}"/>' for x, y in q[:-1]) + "</g>")
    out.append(f'<g fill="none" stroke="{INK}" stroke-linejoin="round" stroke-linecap="round">' + "".join(f'<path d="{path_d(P(w["p"]))}" stroke-width="{3.4 if w["k"] == "rampart" else 2 if w["k"] == "retaining_wall" else 1.6}"/>' for w in d["walls"]) + "</g>")
    out.append(f'<g fill="{RED}">' + "".join(f'<circle cx="{P(st["p"])[0]:.1f}" cy="{P(st["p"])[1]:.1f}" r="{max(2.2, st.get("r", 1) * S):.1f}"/>' for st in d["stones"]) + "</g>")
    # names of the biggest named things, kept apart
    used = []
    named = sorted([b for b in d["blocks"] if b["n"]], key=lambda b: -b["a"])
    for b in named[:60]:
        c = P(np.array(b["p"])[:-1].mean(0))
        if len(used) >= 14 or any(abs(c[0] - u[0]) < 150 and abs(c[1] - u[1]) < 26 for u in used) or not (60 < c[0] < 1440 and 40 < c[1] < 1400) or b["n"] in [u[2] for u in used]:
            continue
        used.append((c[0], c[1], b["n"]))
        tx = b["n"][:34].replace("&", "&amp;").replace("<", "")
        out.append(f'<text x="{c[0]:.0f}" y="{c[1]:.0f}" font-size="17" text-anchor="middle" fill="none" stroke="{PAPER}" stroke-width="5" stroke-linejoin="round">{tx}</text><text x="{c[0]:.0f}" y="{c[1]:.0f}" font-size="17" text-anchor="middle" fill="{RED}">{tx}</text>')
    bar = next(v for v in (10, 20, 50, 100, 200, 500) if v * S > 110)
    out.append(f'<g stroke="{INK}" stroke-width="2.5" fill="{INK}" font-size="20"><path d="M40 1455h{bar * S:.0f}M40 1447v16M{40 + bar * S:.0f} 1447v16"/><text x="{48 + bar * S:.0f}" y="1462" stroke="none">{bar} m</text>'
               f'<path d="M1450 110V44M1450 44l-9 20h18z"/><text x="1442" y="36" stroke="none">N</text></g>')
    out.append("</svg>")
    (OUT / f"{name}-plan.svg").write_text("".join(out), encoding="utf-8")
    return step


def draw_view(name, s, d, G):
    """Raise the plan into faces, then paint them from the far side to the near side so near ones hide far ones."""
    R = s["r"]
    az, el = math.radians(s.get("az", 20)), math.radians(s.get("el", 26))
    ca, sa = math.cos(az), math.sin(az)
    n = 64
    g = 2 * R / n
    faces = []                                              # (depth, class, [[x, y, z], ...])
    ax = np.linspace(-R, R, n + 1)
    gx, gz = np.meshgrid(ax, ax)
    gy = G(gx, gz)
    base = float(gy.min())
    up = s.get("up", 1.0)
    for i in range(n):
        for j in range(n):
            q = [(gx[i, j], gy[i, j], gz[i, j]), (gx[i, j + 1], gy[i, j + 1], gz[i, j + 1]), (gx[i + 1, j + 1], gy[i + 1, j + 1], gz[i + 1, j + 1]), (gx[i + 1, j], gy[i + 1, j], gz[i + 1, j])]
            faces.append(("t", q, -g * .9))

    def along(p, step):
        p = np.asarray(p, float)
        seg = np.hypot(*np.diff(p, axis=0).T)
        at = np.concatenate([[0], np.cumsum(seg)])
        if at[-1] < .05:
            return p[:1]
        t = np.unique(np.concatenate([at, np.arange(0, at[-1], step)]))
        return np.c_[np.interp(t, at, p[:, 0]), np.interp(t, at, p[:, 1])]

    for w in d["walls"]:
        q = along(w["p"], g)
        y = G(q[:, 0], q[:, 1])
        cls = "r" if w["k"] == "rampart" else "w"
        for a in range(len(q) - 1):
            faces.append((cls, [(q[a, 0], y[a], q[a, 1]), (q[a + 1, 0], y[a + 1], q[a + 1, 1]), (q[a + 1, 0], y[a + 1] + w["h"], q[a + 1, 1]), (q[a, 0], y[a] + w["h"], q[a, 1])], 0))
    for b in d["blocks"]:
        p = np.asarray(b["p"], float)
        y = G(p[:, 0], p[:, 1])
        c = (p.min(0) + p.max(0)) / 2
        if b["k"] in ("pyramid", "mound"):
            top = (c[0], float(y.mean()) + b["h"], c[1])
            for a in range(len(p) - 1):
                faces.append(("b", [(p[a, 0], y[a], p[a, 1]), (p[a + 1, 0], y[a + 1], p[a + 1, 1]), top], 0))
        else:
            roof = float(y.max()) + b["h"]
            for a in range(len(p) - 1):
                faces.append(("b", [(p[a, 0], y[a], p[a, 1]), (p[a + 1, 0], y[a + 1], p[a + 1, 1]), (p[a + 1, 0], roof, p[a + 1, 1]), (p[a, 0], roof, p[a, 1])], 0))
            faces.append(("b", [(x, roof, z) for x, z in p[:-1]], g * .3))
    for st in d["stones"]:
        x, z = st["p"]
        r = max(.45, st.get("r", .5))
        y = float(G([x], [z])[0])
        c4 = [(x - r, z - r), (x + r, z - r), (x + r, z + r), (x - r, z + r)]
        for a in range(4):
            (x0, z0), (x1, z1) = c4[a], c4[(a + 1) % 4]
            faces.append(("s", [(x0, y, z0), (x1, y, z1), (x1, y + st["h"], z1), (x0, y + st["h"], z0)], g * .2))
        faces.append(("s", [(u, y + st["h"], v) for u, v in c4], g * .4))

    # compass az: the direction we look toward. Turn so that direction points up the page.
    def project(q):
        a = np.asarray(q, float)
        e, nrt = a[:, 0], -a[:, 2]                          # east, north
        fwd = e * sa + nrt * ca                             # distance away from the viewer
        side = e * ca - nrt * sa
        hgt = (a[:, 1] - base) * up
        return np.c_[side, -(fwd * math.sin(el) + hgt * math.cos(el))], float((fwd * math.cos(el) - hgt * math.sin(el)).mean())

    done = []
    for cls, q, bias in faces:
        p2, depth = project(q)
        done.append((depth - bias, cls, p2))
    done.sort(key=lambda f: -f[0])
    allp = np.vstack([f[2] for f in done])
    lo, hi = allp.min(0), allp.max(0)
    S = 1600 / (hi[0] - lo[0])
    Hh = (hi[1] - lo[1]) * S
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 1640 {Hh + 40:.0f}"><rect x="-20" y="-20" width="1640" height="{Hh + 40:.0f}" fill="{PAPER}"/>'
           f'<style>.t{{fill:{PAPER};stroke:{FAINT};stroke-width:.45}}.w{{fill:#eef2f5;stroke:{INK};stroke-width:.9}}.r{{fill:#e6ecf0;stroke:{INK};stroke-width:1.3}}.b{{fill:#e9eef2;stroke:{INK};stroke-width:.9}}.s{{fill:#f1d9cf;stroke:{RED};stroke-width:.8}}path{{stroke-linejoin:round}}</style>']
    for _, cls, p2 in done:
        out.append(f'<path class="{cls}" d="{path_d((p2 - lo) * S)}Z"/>')
    out.append("</svg>")
    (OUT / f"{name}-view.svg").write_text("".join(out), encoding="utf-8")
    return len(done)


def one(name):
    s = dict(SITES[name])
    d = read(name, s)
    # tighten the window onto what is mapped, so a small site is not lost in a big square
    pts = [np.array(i["p"], float).reshape(-1, 2) for i in d["walls"] + d["blocks"] + d["stones"]]
    if pts and not s.get("keep"):
        a = np.vstack(pts)
        a = a[(np.abs(a) < s["r"]).all(1)]
        if len(a) > 3:
            lo, hi = np.percentile(a, 2, axis=0), np.percentile(a, 98, axis=0)
            r = max(80, float((hi - lo).max()) / 2 * 1.3)
            if r < s["r"] * .85:
                mid = (lo + hi) / 2
                s["c"] = (s["c"][0] - mid[1] / 110650, s["c"][1] + mid[0] / (111320 * math.cos(math.radians(s["c"][0]))))
                s["r"] = round(r)
                d = read(name, s)
    G = land(name, s)
    OUT.mkdir(parents=True, exist_ok=True)
    DATA.mkdir(parents=True, exist_ok=True)
    step = draw_plan(name, s, d, G)
    faces = draw_view(name, s, d, G)
    length = sum(float(np.hypot(*np.diff(np.array(w["p"]), axis=0).T).sum()) for w in d["walls"])
    d.update(name=name, title=s["title"], where=s["where"], c=list(s["c"]), r=s["r"], contour=step, wall_m=round(length))
    (DATA / f"{name}.json").write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{name}: walls {len(d['walls'])} ({length:.0f} m), blocks {len(d['blocks'])}, stones {len(d['stones'])}, faces {faces}, height lines every {step} m")


if __name__ == "__main__":
    for k in SITES:
        if (len(sys.argv) < 2 or k in sys.argv[1:]) and (MAPS / f"{SITES[k].get('src', k)}-osm.json").exists():
            one(k)
