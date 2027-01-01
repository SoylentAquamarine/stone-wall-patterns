"""Draw a survey sheet for each 3D site: python tools/site_plan.py
Reads docs/visit/data/ (made by site_model.py) and docs/time/stones.js, writes docs/visit/plans/<place>.svg and .pdf (A2, landscape)."""
import json, math, subprocess
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Polygon, Rectangle, FancyArrow

ROOT = Path(__file__).resolve().parent.parent
DATA, OUT = ROOT / "docs/visit/data", ROOT / "docs/visit/plans"
plt.rcParams.update({"svg.fonttype": "path", "svg.hashsalt": "plan", "font.family": "DejaVu Sans", "pdf.fonttype": 42})
PAPER, INK, FAINT, RED, GREEN = "#f4f7f9", "#17324d", "#8fa6b8", "#a3401b", "#5d7d62"

# window: x from, x to, z from (north), z to (south); cuts: named lines from A to B; key: numbered places
SITES = {
    "machu-picchu": dict(name="Machu Picchu", where="Cusco region, Peru", win=(-165, 215, -250, 215), contour=5,
        cuts=[("A", "A'", (-160, 10), (170, 10)), ("B", "B'", (-20, -235), (40, 200))],
        key=[("Guardhouse", 15.4, 167.2), ("City gate", -26.2, 110.3), ("Agricultural terraces", 88, 60), ("Temple of the Sun", 5.6, 36.5), ("Royal residence", -6.9, 12.3), ("Quarry (granite boulders)", -54.3, 47.2),
             ("Temple of the Three Windows", -49.6, -14.1), ("Main Temple", -65.8, -20.6), ("Intihuatana", -95.7, -74.7), ("Temple of the Condor", 27.8, -19.2), ("Water mirrors", 27.4, -52.3), ("Three Doorways group", -17.1, -117.8), ("Sacred Rock", -108.2, -221.8)]),
    "sacsayhuaman": dict(name="Sacsayhuamán", where="Cusco, Peru", win=(-235, 235, -300, 275), contour=5,
        cuts=[("A", "A'", (-60, -150), (-60, 230)), ("B", "B'", (-225, 122), (100, 122))],
        key=[("Zigzag walls", 20, 60), ("Great field", 20, 5), ("Muyuqmarka (round tower)", -87, 122), ("Hilltop buildings", -125, 100), ("Inca's Throne", -8.6, -73.2), ("Suchuna (rock slide)", 5.7, -130.1), ("Qocha (great circle)", 74, -209.9), ("Chinkana Chica (small tunnel)", 129.8, -225.5)]),
    "pumapunku": dict(name="Pumapunku", where="Tiwanaku, Bolivia", win=(-120, 150, -130, 125), contour=1,
        cuts=[("A", "A'", (-115, 0), (140, 0)), ("B", "B'", (-20, -125), (-20, 120))],
        key=[("H-blocks", 32, -9), ("Giant sandstone slabs", 52, 2), ("Broken gateway", 15, -6), ("Stone water channels", 27, 2), ("Stepped platform walls", -78, 40)]),
    "tiwanaku": dict(name="Tiwanaku", where="La Paz department, Bolivia", win=(-235, 235, -215, 215), contour=1,
        cuts=[("A", "A'", (-60, -102), (200, -102)), ("B", "B'", (96, -190), (96, 200))],
        key=[("Kalasasaya", 45, -100), ("East stairs and gate", 105, -102), ("Semi-subterranean Temple", 142.5, -100), ("Gate of the Sun", -15, -146.4), ("Ponce statue", 66, -106.4), ("The Friar (statue)", -11, -54),
             ("Akapana (steps shown tidy)", 96, 70), ("Putuni", -70, -77), ("Kherikala", -195, -95)]),
    "mycenae": dict(name="Mycenae", where="Argolis, Greece", win=(-295, 295, -255, 255), contour=5,
        cuts=[("A", "A'", (-200, -43), (200, -43)), ("B", "B'", (10, -120), (10, 160))],
        key=[("Lion Gate", -115.6, -43.3), ("Grave Circle A", -119, -6), ("Palace and great hall", 11, 13), ("North gate", 65.6, -40.1), ("Secret cistern", 138, -46.5), ("Cult Centre", -40, 82),
             ("Tomb of Clytemnestra", -240, -35), ("Tomb of Aegisthus", -189, -38), ("Lion Tomb", -197, -128), ("Grave Circle B", -262, -38)]),
    "giza": dict(name="Giza", where="Giza Governorate, Egypt", win=(-595, 595, -535, 535), contour=5,
        cuts=[("A", "A'", (-420, -339), (420, -339)), ("B", "B'", (-228, -300), (-228, 300))],
        key=[("Great Pyramid (Khufu)", 107, -340), ("Pyramid of Khafre", -228, 12), ("Pyramid of Menkaure", -467, 397), ("Great Sphinx", 434, 90), ("Sphinx Temple", 500, 98), ("Valley Temple of Khafre", 500, 150),
             ("Western cemetery", -204, -421), ("Eastern cemetery", 300, -250), ("Queens' pyramids", 262, -300), ("Funerary Temple of Khafre", -60, 12)]),
    "stonehenge": dict(name="Stonehenge", where="Wiltshire, England", win=(-62, 68, -62, 62), contour=None, cuts=[],
        key=[("Sarsen circle", -10.5, -10.5), ("Great Trilithon", -6.2, 5.2), ("Altar Stone", 0, 0), ("Heel Stone", 0, 0), ("Slaughter Stone", 0, 0), ("Ditch and banks", -36, 35)]),
}


def nice(n):
    return f"{n:,.0f}"


def sheet(place, s):
    x0, x1, z0, z1 = s["win"]
    fig = plt.figure(figsize=(23.4, 16.5), facecolor=PAPER)  # A2
    big = [.035, .055, .625, .885]
    ax = fig.add_axes(big, facecolor=PAPER)
    ax.set_xlim(x0, x1); ax.set_ylim(z1, z0); ax.set_aspect("equal", adjustable="datalim" if False else "box")
    span = x1 - x0
    grid = 10 if span < 150 else 50
    for v in np.arange(math.ceil(x0 / grid) * grid, x1 + 1, grid):
        ax.axvline(v, color=FAINT, lw=.35, alpha=.6, zorder=0)
    for v in np.arange(math.ceil(z0 / grid) * grid, z1 + 1, grid):
        ax.axhline(v, color=FAINT, lw=.35, alpha=.6, zorder=0)
    ax.set_xticks(np.arange(math.ceil(x0 / grid) * grid, x1 + 1, grid)); ax.set_yticks(np.arange(math.ceil(z0 / grid) * grid, z1 + 1, grid))
    ax.set_xticklabels([f"{abs(v):.0f}{' E' if v > 0 else ' W' if v < 0 else ''}" for v in ax.get_xticks()]); ax.set_yticklabels([f"{abs(v):.0f}{' S' if v > 0 else ' N' if v < 0 else ''}" for v in ax.get_yticks()])
    ax.tick_params(colors=INK, labelsize=9, length=0)
    for sp in ax.spines.values():
        sp.set(color=INK, linewidth=1.6)
    facts, h = [], None
    key = [list(k) for k in s["key"]]

    if place == "stonehenge":
        js = "import {stones,TIMES,polar} from './docs/time/stones.js';console.log(JSON.stringify({s:stones.map(s=>({id:String(s.id),size:s.size,kind:s.kind,p:s.poses[9]})),holes:Array.from({length:56},(_,i)=>polar(50.3+3.2+i*360/56,43.2))}))"
        d = json.loads(subprocess.run(["node", "--input-type=module", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
        t = np.linspace(0, 2 * math.pi, 400)
        for r, st in ((50.5, "-"), (48.6, "--"), (52.4, "--"), (45.8, ":")):
            ax.plot(np.cos(t) * r, np.sin(t) * r, st, color=GREEN, lw=1)
        for x, z in d["holes"]:
            ax.plot(x, z, "o", ms=5, mfc="none", mec=FAINT)
        up = down = tops = 0
        for q in d["s"]:
            p = q["p"]
            if not p:
                continue
            w, hh, dd = q["size"]; a = math.radians(p["turn"])
            high = p["y"] > 2
            L = hh * (p.get("short") or 1) if p.get("flat") else dd
            u, v = np.array([math.cos(a), math.sin(a)]), np.array([math.sin(a), -math.cos(a)])
            c = np.array([p["x"], p["z"]])
            pts = [c + u * w / 2 * i + v * L / 2 * j for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            col = {"sarsen": INK, "blue": "#3f7fa6", "altar": RED}[q["kind"]]
            ax.add_patch(Polygon(pts, closed=True, fc="none" if p.get("flat") or high else col, ec=col, lw=1.1, ls="--" if high else "-", zorder=3 if high else 2))
            tops += high; down += bool(p.get("flat")); up += not high and not p.get("flat")
            for k in key:
                if (k[0] == "Heel Stone" and q["id"] == "96") or (k[0] == "Slaughter Stone" and q["id"] == "95") or (k[0] == "Altar Stone" and q["kind"] == "altar"):
                    k[1:] = c.tolist()
        facts = [("Upright stones drawn", up), ("Fallen stones and stumps drawn", down), ("Lintels in place", tops), ("Aubrey Holes", 56)]
        legend = [("Upright sarsen", dict(fc=INK, ec=INK)), ("Upright bluestone", dict(fc="#3f7fa6", ec="#3f7fa6")), ("Fallen stone", dict(fc="none", ec=INK)), ("Lintel overhead", dict(fc="none", ec=INK, ls="--"))]
        src = ["Stone positions: plan in the Encyclopaedia Britannica, 1911 (public domain),", "read off by eye and updated for later repairs. Ditch and Aubrey Holes: simplified."]
        note = "Positions are good to about a metre."
        lat, lon = 51.17888, -1.82618
    else:
        d = json.loads((DATA / f"{place}.json").read_text(encoding="utf-8"))
        hx, hz = d["half"]; W = 2 * hx + 1
        h = np.fromfile(DATA / f"{place}-ground.bin", "<u2").reshape(-1, W) / 100 + d["base"]
        gx, gz = np.arange(W) - hx, np.arange(h.shape[0]) - hz
        from scipy.ndimage import gaussian_filter
        cs = ax.contour(gx, gz, gaussian_filter(h, 5), levels=np.arange(math.floor(h.min()), h.max(), s["contour"]), colors=GREEN, linewidths=.55, alpha=.75, zorder=1)
        major = s["contour"] * 5
        ax.clabel(cs, levels=[l for l in cs.levels if abs(l % major) < 1e-6], fmt="%d m", fontsize=8, colors=GREEN)
        for p in d["paths"]:
            q = np.array(p["p"]); ax.plot(q[:, 0], q[:, 1], color="#b9a88a", lw=2.2 if p["k"] in ("service", "tertiary", "unclassified") else 1.1, zorder=1)
        total, n = 0, 0
        for w in d["walls"]:
            q = np.array(w["p"]); inw = (q[:, 0] > x0) & (q[:, 0] < x1) & (q[:, 1] > z0) & (q[:, 1] < z1)
            if not inw.any():
                continue
            total += np.hypot(*np.diff(q, axis=0).T).sum(); n += 1
            ax.plot(q[:, 0], q[:, 1], color=RED if w["k"] == 2 else INK, lw={2: 3, 1: 1.3, 0: 1.7}[w["k"]], ls="-", zorder=3, solid_joinstyle="miter")
        area = houses = 0
        for g in d["houses"]:
            q = np.array(g["p"]); c = q.mean(0)
            if not (x0 < c[0] < x1 and z0 < c[1] < z1):
                continue
            a = abs(np.dot(q[:-1, 0], q[1:, 1]) - np.dot(q[1:, 0], q[:-1, 1])) / 2
            old = g["r"]
            ax.add_patch(Polygon(q, closed=True, fc="#dbe4ea" if old else "#efe3cf", ec=INK if old else "#9a7f55", lw=1.5 if old else 1, zorder=3))
            if old:
                houses += 1; area += a
                if a > 45 and place == "machu-picchu":
                    e = np.hypot(*np.diff(q, axis=0).T); ax.text(*q[:-1].mean(0), f"{max(e):.0f}×{min(e):.0f}" if len(q) == 5 else f"{a:.0f} m²", fontsize=5.6, color=INK, ha="center", va="center", zorder=4)
        facts = [("Wall and terrace lines drawn", n), ("Their total length", f"{nice(total)} m")] + ([("Ruined buildings drawn", houses), ("Ground they cover", f"{nice(area)} m²")] if houses else [])
        win = h[(gz >= z0) & (gz <= z1)][:, (gx >= x0) & (gx <= x1)]
        facts += [("Lowest ground on this sheet", f"{nice(win.min())} m"), ("Highest ground on this sheet", f"{nice(win.max())} m")]
        legend = [("Wall or foundation", dict(line=INK, lw=1.7)), ("Terrace wall", dict(line=INK, lw=1.1))]
        if place == "sacsayhuaman":
            legend.insert(0, ("Giant zigzag wall", dict(line=RED, lw=3)))
        if houses:
            legend += [("Ruined building (size in metres)", dict(fc="#dbe4ea", ec=INK)), ("Roofed or modern building", dict(fc="#efe3cf", ec="#9a7f55"))]
        legend += [("Path", dict(line="#b9a88a", lw=2)), (f"Ground height, every {s['contour']} m", dict(line=GREEN, lw=.8))]
        src = ["Walls, buildings and paths: © OpenStreetMap contributors (ODbL).", "Heights: Copernicus DEM GLO-30, © DLR 2010-2014, © Airbus 2014-2018, EU and ESA."]
        note = "Volunteers traced positions from satellite photos. Expect errors of a few metres.\nHeights come from a 30-metre grid, so the steps at the terrace walls are modelled."
        lat, lon = d["lat"], d["lon"]
        for a, b, p, q in s["cuts"]:
            ax.plot([p[0], q[0]], [p[1], q[1]], color=RED, lw=1, ls=(0, (12, 4, 2, 4)), zorder=5)
            for t, r in ((a, p), (b, q)):
                ax.text(*r, t, color=PAPER, fontsize=13, weight="bold", ha="center", va="center", zorder=7, bbox=dict(boxstyle="square,pad=.25", fc=RED, ec=RED))

    for i, (n_, x, z) in enumerate(key, 1):
        ax.plot(x, z, "o", ms=17, mfc=PAPER, mec=RED, mew=1.6, zorder=6); ax.text(x, z, str(i), color=RED, fontsize=10, weight="bold", ha="center", va="center", zorder=7)

    # north arrow and scale bar, on the map
    ax.annotate("", xy=(.045, .97), xytext=(.045, .89), xycoords="axes fraction", arrowprops=dict(arrowstyle="-|>,head_width=.6,head_length=1.1", color=INK, lw=2.5), zorder=8)
    ax.text(.045, .975, "N", transform=ax.transAxes, fontsize=20, weight="bold", color=INK, ha="center", va="bottom", zorder=8, bbox=dict(fc=PAPER, ec="none", pad=1))
    unit = 10 if span < 150 else 50
    bx, bz = x0 + span * .03, z1 - (z1 - z0) * .035
    ax.add_patch(Rectangle((bx - unit * .15, bz - (z1 - z0) * .03), unit * 2.65, (z1 - z0) * .055, fc=PAPER, ec="none", zorder=8))
    for i in range(2):
        ax.add_patch(Rectangle((bx + i * unit, bz), unit, (z1 - z0) * .007, fc=INK if i == 0 else PAPER, ec=INK, lw=1, zorder=9))
    for i in range(3):
        ax.text(bx + i * unit, bz - (z1 - z0) * .006, f"{i * unit}" + (" m" if i == 2 else ""), fontsize=10, color=INK, ha="center", va="bottom", zorder=9)

    # right-hand column
    L, y = .69, .925
    T = lambda x, y_, t, size=12, **k: fig.text(x, y_, t, fontsize=size, color=k.pop("color", INK), va=k.pop("va", "top"), **k)
    T(L, .945, s["name"], 40, weight="bold"); T(L, .895, f"Site plan. {s['where']}", 17)
    T(L, .872, f"Centre: {abs(lat):.5f}° {'N' if lat > 0 else 'S'}, {abs(lon):.5f}° {'E' if lon > 0 else 'W'}. Grid squares are {grid} m.", 12)
    y = .84; T(L, y, "Places", 16, weight="bold"); y -= .027
    for i, (n_, *_r) in enumerate(key, 1):
        T(L + (.0 if i <= 7 else .145), y - ((i - 1) % 7) * .021, f"{i}", 12, weight="bold", color=RED); T(L + (.017 if i <= 7 else .162), y - ((i - 1) % 7) * .021, n_, 12)
    y -= min(7, len(key)) * .021 + .018
    T(L, y, "Measured from the map", 16, weight="bold"); y -= .027
    for a, b in facts:
        T(L, y, a, 12); T(.965, y, str(b), 12, ha="right", weight="bold"); y -= .021
    y -= .016; T(L, y, "Symbols", 16, weight="bold"); y -= .03
    for i, (t, st) in enumerate(legend):
        cx, cy = L + (i % 2) * .145, y - (i // 2) * .024
        if "line" in st:
            fig.add_artist(plt.Line2D([cx, cx + .02], [cy - .006] * 2, color=st["line"], lw=st["lw"]))
        else:
            fig.add_artist(Rectangle((cx + .002, cy - .013), .016, .014, transform=fig.transFigure, **st))
        T(cx + .026, cy, t, 10.5)
    y -= math.ceil(len(legend) / 2) * .024 + .02

    if h is not None:  # profiles through the ground
        from scipy.ndimage import map_coordinates
        hgt = min(.115, (y - .15) / 2 - .05)
        T(L, y, "Slices through the ground", 16, weight="bold"); y -= .035
        for a, b, p, q in s["cuts"]:
            n_ = 700; xs, zs = np.linspace(p[0], q[0], n_), np.linspace(p[1], q[1], n_); v = map_coordinates(h, [zs + hz, xs + hx], order=1); dist = np.linspace(0, math.hypot(q[0] - p[0], q[1] - p[1]), n_)
            rise = v.max() - v.min(); ex = 1 if rise > 60 else 3 if rise > 12 else 8
            pr = fig.add_axes([L + .022, y - hgt, .25, hgt], facecolor=PAPER)
            pr.fill_between(dist, v, v.min() - rise * .1, color="#d3dde4"); pr.plot(dist, v, color=INK, lw=1.4); pr.set_xlim(0, dist[-1]); pr.set_ylim(v.min() - rise * .1, v.max() + rise * .12)
            pr.tick_params(colors=INK, labelsize=8.5); pr.locator_params(axis="y", nbins=4)
            for sp in pr.spines.values():
                sp.set_visible(False)
            pr.set_title(f"{a} to {b}: ground height in metres, distance in metres", fontsize=10.5, color=INK, loc="left", pad=3)
            y -= hgt + .05
    T(L, .118, "How far to trust it", 13, weight="bold"); T(L, .098, note, 10.5, linespacing=1.4)
    T(L, .062, "\n".join(src) + "\nDrawn by the Stone Wall Patterns project, December 2026. Not for building or excavation work.", 9, linespacing=1.4)
    OUT.mkdir(parents=True, exist_ok=True)
    fig.savefig(OUT / f"{place}.svg", facecolor=PAPER, metadata={"Date": None}); fig.savefig(OUT / f"{place}.pdf", facecolor=PAPER, metadata={"CreationDate": None, "Title": f"{s['name']}: site plan"})
    plt.close(fig); print(place, facts)


if __name__ == "__main__":
    import sys
    for k, v in SITES.items():
        if len(sys.argv) < 2 or k in sys.argv[1:]:
            sheet(k, v)
