"""Measure the patterns in the whole-site line drawings: python tools/site_patterns.py
Reads data/wire/<name>.json (made by site_wire.py), writes data/site_patterns.json, a compass rose for each
place (docs/wire/<name>-rose.svg) and the page docs/wires.html.

What is measured, all from mapped lines:
  grid      the direction the walls and building sides share, in degrees east (+) or west (-) of true north,
            found from every straight piece weighted by its length, with the four directions of a grid folded together
  strength  0 = lines point every way, 1 = every line follows one grid
  on_grid   share of all line length within 5 degrees of that grid
  corners   share of corners that are right angles (within 10 degrees), among corners that turn by more than 20
  stones    for standing stones: how many, and the usual gap to the nearest neighbour
The lines were traced by OpenStreetMap volunteers from aerial photos, so a direction is good to a degree or two
at best, modern walls can be mixed in, and a place with few lines gives a shaky answer (see `metres`)."""
import html, json, math, re
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
DATA, OUT, DOCS = ROOT / "data/wire", ROOT / "docs/wire", ROOT / "docs"
INK, FAINT, RED, PAPER = "#17324d", "#9db0bf", "#a3401b", "#f4f7f9"


def pieces(d):
    """Every straight piece of wall or building side: (bearing in degrees 0-180, length in metres)."""
    out, turns = [], []
    for item, closed in [(w, False) for w in d["walls"]] + [(b, True) for b in d["blocks"] if b["k"] != "mound"]:
        p = np.array(item["p"], float)
        v = np.diff(p, axis=0)
        L = np.hypot(v[:, 0], v[:, 1])
        ok = L > 1.0
        brg = np.degrees(np.arctan2(v[:, 0], -v[:, 1])) % 180          # x east, z south: north is -z
        out += list(zip(brg[ok], L[ok]))
        n = len(v)
        for i in range(n if closed else n - 1):
            j = (i + 1) % n
            if L[i] > 2 and L[j] > 2:
                t = abs((math.degrees(math.atan2(v[j, 0], -v[j, 1]) - math.atan2(v[i, 0], -v[i, 1])) + 180) % 360 - 180)
                turns.append(t)
    return np.array(out, float).reshape(-1, 2), np.array(turns, float)


def measure(d):
    seg, turns = pieces(d)
    r = dict(metres=round(float(seg[:, 1].sum())) if len(seg) else 0, pieces=len(seg))
    if r["metres"] >= 150:
        th, L = np.radians(seg[:, 0]), seg[:, 1]
        z = (L * np.exp(4j * th)).sum() / L.sum()
        grid = math.degrees(np.angle(z)) / 4                             # -45..45
        off = (seg[:, 0] - grid + 45) % 90 - 45
        r.update(grid=round(grid, 1), strength=round(abs(z), 2), on_grid=round(float(L[np.abs(off) <= 5].sum() / L.sum()), 2),
                 piece_median=round(float(np.median(L)), 1), rose=[round(float(L[(seg[:, 0] // 5) == k].sum())) for k in range(36)])
        # chance check: the same pieces with random directions, 200 times
        rng = np.random.default_rng(1)
        fake = [abs((L * np.exp(4j * rng.uniform(0, math.pi, len(L)))).sum() / L.sum()) for _ in range(200)]
        r["chance"] = round(float(np.percentile(fake, 95)), 2)
        big = turns[turns > 20]
        if len(big) >= 12:
            r.update(corners=len(big), right=round(float((np.abs(big - 90) <= 10).mean()), 2))
    st = np.array([s["p"] for s in d["stones"]], float).reshape(-1, 2)
    if len(st) >= 8:
        dd = np.hypot(st[:, None, 0] - st[None, :, 0], st[:, None, 1] - st[None, :, 1]) + np.eye(len(st)) * 1e9
        nn = dd.argmin(1)
        b = np.degrees(np.arctan2(st[nn, 0] - st[:, 0], -(st[nn, 1] - st[:, 1]))) % 180
        zz = np.exp(2j * np.radians(b)).mean()
        r.update(stones=len(st), stone_gap=round(float(np.median(dd.min(1))), 1), row=round(math.degrees(np.angle(zz)) / 2 % 180, 1), row_strength=round(abs(zz), 2))
    return r


def rose(name, r):
    """A compass rose: how much line length points each way. North is up; the grid found is drawn in red."""
    if "rose" not in r:
        return False
    S, top = 150, max(r["rose"]) or 1
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-170 -170 340 340" font-family="DejaVu Sans, Verdana, sans-serif"><rect x="-170" y="-170" width="340" height="340" fill="{PAPER}"/>'
           f'<circle r="{S}" fill="none" stroke="{FAINT}"/><circle r="{S / 2}" fill="none" stroke="{FAINT}" stroke-dasharray="3 4"/><path d="M0 -{S}V{S}M-{S} 0H{S}" stroke="{FAINT}"/>']
    for k, v in enumerate(r["rose"]):
        if not v:
            continue
        rad = S * math.sqrt(v / top)
        for turn in (0, 180):
            a0, a1 = math.radians(k * 5 + turn), math.radians(k * 5 + 5 + turn)
            pt = lambda a: f"{rad * math.sin(a):.1f} {-rad * math.cos(a):.1f}"
            out.append(f'<path d="M0 0L{pt(a0)}A{rad:.1f} {rad:.1f} 0 0 1 {pt(a1)}Z" fill="{INK}" fill-opacity=".82"/>')
    for q in range(4):
        a = math.radians(r["grid"] + q * 90)
        out.append(f'<path d="M0 0L{(S + 8) * math.sin(a):.1f} {-(S + 8) * math.cos(a):.1f}" stroke="{RED}" stroke-width="2.2"/>')
    out.append(f'<text y="-{S + 6}" text-anchor="middle" font-size="15" fill="{INK}">N</text></svg>')
    (OUT / f"{name}-rose.svg").write_text("".join(out), encoding="utf-8")
    return True


def say_grid(r):
    g = r["grid"]
    return "true north" if abs(g) < .75 else f"{abs(g):.1f}° {'east' if g > 0 else 'west'} of north"


def page(rows):
    e = html.escape
    js = (DOCS / "visit/places.js").read_text(encoding="utf-8") + (DOCS / "visit/places-auto.js").read_text(encoding="utf-8")
    visits = set(re.findall(r"^  '?([\w-]+)'?: \{\n    name:", js, flags=re.M))
    strong = [x for x in rows if x[2].get("strength") is not None and x[2]["metres"] >= 800]
    strong.sort(key=lambda x: -x[2]["strength"])
    table = "".join(
        f'<tr><th scope="row"><a href="#{n}">{e(d["title"])}</a></th><td>{e(d["where"])}</td><td class="num">{r["metres"]:,}</td><td>{say_grid(r) if r["strength"] > r["chance"] * 1.5 else "no shared direction"}</td>'
        f'<td class="num">{r["strength"]:.2f}</td><td class="num">{round(r["on_grid"] * 100)}%</td><td class="num">{str(round(r["right"] * 100)) + "%" if "right" in r else "too few"}</td></tr>' for n, d, r in strong)
    cards = []
    pf = ROOT / "data/wire_photos.json"
    photos = json.loads(pf.read_text(encoding="utf-8")) if pf.exists() else {}

    def gallery(n):
        rows = [p for p in photos.get(n, []) if (DOCS / "img/wire" / p["file"]).exists()]
        if not rows:
            return ""
        fig = lambda p: (f'<figure><a href="{e(p["page"])}"><img src="img/wire/{p["file"]}" loading="lazy" alt="{e(("Plan: " if p["kind"] == "plan" else "Photo: ") + p["title"][5:].rsplit(".", 1)[0].replace("_", " "))}"></a>'
                         f'<figcaption>{"Plan or map. " if p["kind"] == "plan" else ""}{e(p["author"])}, <a href="{e(p["license_url"] or p["page"])}">{e(p["license"])}</a>{", " + e(p["date"][:4]) if re.match(r"(1[5-9]|20)\d\d", p["date"]) else ""}</figcaption></figure>')
        return '<h3>Photos and plans from Wikimedia Commons</h3><div class="shots6">' + "".join(fig(p) for p in rows) + "</div>"
    for n, d, r in rows:
        facts = [f'{len(d["walls"]):,} wall line{"s" if len(d["walls"]) > 1 else ""}, {d["wall_m"]:,} metres' if d["walls"] else "no wall lines mapped", f'{len(d["blocks"]):,} building{"s and platforms" if len(d["blocks"]) > 1 else " or platform"}' if d["blocks"] else ""]
        if "stones" in r:
            facts.append(f'{r["stones"]:,} standing stones, usually {r["stone_gap"]} metres from the next')
        if r.get("strength") is not None:
            facts.append(f'shared direction: {say_grid(r)}, strength {r["strength"]:.2f} (chance alone gives up to {r["chance"]:.2f})' if r["strength"] > r["chance"] * 1.5 else f'no shared direction (strength {r["strength"]:.2f})')
        links = (f'<a class="go" href="visit/?place={n}">Walk through it in 3D</a> ' if n in visits else "") + f'<a href="wire/{n}-plan.svg">Open the plan</a> · <a href="wire/{n}-view.svg">Open the wireframe</a>'
        has_rose = (OUT / f"{n}-rose.svg").exists() and "rose" in r
        cards.append(
            f'<section id="{n}"><div class="wrap"><h2>{e(d["title"])}, {e(d["where"])}</h2><p>{e("; ".join(f for f in facts if f).capitalize())}.</p>'
            f'<div class="pair"><figure><a href="wire/{n}-view.svg"><img src="wire/{n}-view.svg" loading="lazy" alt="Wireframe of {e(d["title"])} seen from the air"></a><figcaption>Wireframe from the air. Heights of walls and buildings are estimates.</figcaption></figure>'
            f'<figure><a href="wire/{n}-plan.svg"><img src="wire/{n}-plan.svg" loading="lazy" alt="Plan of {e(d["title"])} from straight above"></a><figcaption>Plan, north up, with height lines every {d["contour"]:g} m.</figcaption></figure>'
            + (f'<figure class="rose"><img src="wire/{n}-rose.svg" loading="lazy" alt="Compass rose of wall directions at {e(d["title"])}"><figcaption>Which way the lines point. Red: the shared grid.</figcaption></figure>' if has_rose else "")
            + f'</div>{gallery(n)}<p>{links}</p></div></section>')
    nav = " ".join(f'<a href="#{n}">{e(d["title"])}</a>' for n, d, r in rows)
    doc = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Whole sites as line drawings</title>
<meta name="description" content="{len(rows)} ancient sites drawn as seamless line drawings and wireframes from open map data, with the direction of every wall measured.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;700&family=Literata:opsz,wght@7..72,400;7..72,600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
<style>
html{{scroll-behavior:auto}}.pair img{{height:auto}}.pair{{display:grid;grid-template-columns:1.6fr 1fr;gap:1rem;align-items:start;margin:1rem 0}}.pair figure{{margin:0}}.pair figure:first-child{{grid-column:1/-1}}.pair .rose{{max-width:22rem}}.pair img{{width:100%;height:auto;aspect-ratio:auto;object-fit:contain;display:block;background:#f4f7f9;border:1px solid #c9d5dd}}
@media(max-width:900px){{.pair{{grid-template-columns:1fr}}.pair .rose{{max-width:20rem}}}}
table.pat{{border-collapse:collapse;width:100%;font-size:.95rem}}table.pat th,table.pat td{{text-align:left;padding:.4rem .6rem;border-bottom:1px solid #c9d5dd}}table.pat .num{{text-align:right;font-variant-numeric:tabular-nums}}.scroll{{overflow-x:auto}}
.shots6{{display:grid;grid-template-columns:repeat(auto-fill,minmax(15rem,1fr));gap:.8rem;margin:.6rem 0 1.2rem}}.shots6 figure{{margin:0}}.shots6 img{{width:100%;height:11rem;object-fit:cover;display:block}}.shots6 figcaption{{font-size:.8rem}}
.jump{{display:flex;flex-wrap:wrap;gap:.3rem 1.1rem;font-family:"Familjen Grotesk",sans-serif}}
</style>
</head>
<body class="sub">
<header class="wrap">
  <p class="crumb"><a href="./">Stone Wall Patterns</a></p>
  <h1>Whole sites as line drawings</h1>
  <p class="lead">Here are {len(rows)} ancient sites, each drawn from end to end as one line drawing: a plan from straight above, and the same lines raised into a wireframe. Then we measured which way every wall points.</p>
</header>
<section class="pale"><div class="wrap">
  <h2>How these were made</h2>
  <p>Every line is a wall, a building side or a standing stone that volunteers traced into <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, placed on land heights from the Copernicus satellites. Nothing was drawn by hand, so one program draws every site the same way, and the drawings join up with no seams. The plan shows positions. In the wireframe, heights come from the map where it gives them. Otherwise they are our estimates, such as one height for every free-standing wall at a site.</p>
  <p>Under each drawing are photos and plans that other people have shared on Wikimedia Commons under free licences. A program picked them by where they were taken, so a few may show something nearby instead. Click one to see its full page and credit.</p>
  <p>These are today's remains as mapped, including some modern walls. Where a site looks empty, nobody has mapped it in detail yet. <a href="sources.html">See the sources</a>.</p>
  <p class="jump">{nav}</p>
</div></section>
<section><div class="wrap">
  <h2>The patterns: which way do the walls point?</h2>
  <p>For each site we took every straight piece of wall and building side and asked whether they share a direction. A strength near 1 means the whole site follows one grid. Near 0 means the walls point every way, as they do when builders follow the shape of a hill. The table lists sites with at least 800 metres of mapped line, most grid-like first.</p>
  <div class="scroll"><table class="pat"><thead><tr><th>Site</th><th>Where</th><th class="num">Metres of line</th><th>Shared direction</th><th class="num">Strength</th><th class="num">Within 5° of it</th><th class="num">Right-angle corners</th></tr></thead><tbody>{table}</tbody></table></div>
  <p>{FINDINGS}</p>
  <p>How far to trust this: the lines were traced from aerial photos, so a direction is good to a degree or two at best. A mapper who draws with a square-corner tool makes corners look more exact than they are. Modern walls are mixed in at some sites. The numbers are in <a href="https://github.com/SoylentAquamarine/stone-wall-patterns/blob/main/data/site_patterns.json">data/site_patterns.json</a>.</p>
</div></section>
{"".join(cards)}
</body>
</html>
'''
    def sized(m):                                          # tell the browser each drawing's shape, so links to a site land in the right place
        box = re.search(r'viewBox="\S+ \S+ (\S+) (\S+)"', (DOCS / m[1]).read_text(encoding="utf-8")[:300])
        return f'<img src="{m[1]}" width="{float(box[1]):.0f}" height="{float(box[2]):.0f}"' if box else m[0]
    doc = re.sub(r'<img src="(wire/[^"]+\.svg)"', sized, doc)
    (DOCS / "wires.html").write_text(doc, encoding="utf-8")


FINDINGS = ""

if __name__ == "__main__":
    import sys
    sys.path.insert(0, str(Path(__file__).parent))
    from site_wire import SITES
    rows, res = [], {}
    for n in SITES:
        f = DATA / f"{n}.json"
        if not f.exists():
            continue
        d = json.loads(f.read_text(encoding="utf-8"))
        r = measure(d)
        rose(n, r)
        res[n] = r
        if len(d["walls"]) + len(d["blocks"]) + len(d["stones"]) < 6:
            print(f"{n}: too little mapped, left off the page")
            continue
        rows.append((n, d, r))
        print(f"{n:15s} {r['metres']:6d} m  " + (f"grid {r['grid']:6.1f}  strength {r['strength']:.2f} (chance {r['chance']:.2f})  on grid {r['on_grid']:.2f}  right {r.get('right', '-')}" if "grid" in r else "too little") + (f"  stones {r['stones']} gap {r['stone_gap']} row {r['row']} ({r['row_strength']})" if "stones" in r else ""))
    (ROOT / "data/site_patterns.json").write_text(json.dumps(res, indent=1), encoding="utf-8")
    notes = ROOT / "data/site_patterns.md"
    FINDINGS = notes.read_text(encoding="utf-8").split("<!-- page -->")[1].strip() if notes.exists() and "<!-- page -->" in notes.read_text(encoding="utf-8") else "Findings are being written up."
    globals()["page"].__globals__["FINDINGS"] = FINDINGS
    page(rows)
