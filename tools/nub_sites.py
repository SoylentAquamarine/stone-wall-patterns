"""Compare where nubs sit on their stones at different sites -> data/nub_sites.json

Uses the traced outlines. For each nub: how far across the stone it sits (0 left,
1 right) and how far up (0 bottom, 1 top), measured along the stone's own width
and height at that point, which softens the effect of camera angle.
"""
import json, statistics as st
from pathlib import Path
import numpy as np
from trace import load_labels

ROOT = Path(__file__).resolve().parent.parent
SITES = {"Cusco, Inca Roca palace": ["cusco-05-long-wall"], "Ollantaytambo": ["ollantaytambo-01", "ollantaytambo-02-gate"],
         "Didyma, Temple of Apollo": ["didyma-01"], "Delphi, theatre wall": ["delphi-03-theatre"]}
out = {}
for site, keys in SITES.items():
    rows, per = [], {}
    for k in keys:
        folder = ROOT / "docs" / "drawings" / k
        d, lab = json.loads((folder / "stones.json").read_text(encoding="utf-8")), load_labels(folder)
        H, W = lab.shape
        for x, y, kind in d["nubs"]:
            # a nub overhangs the joint below it, so read the stone just above its middle
            yy, xx = np.nonzero((lab > 0) & (lab < 1000) & (np.hypot(*np.ogrid[-y:H - y, -x:W - x]) < W / 40))
            if not len(yy):
                continue
            i = np.argmin(np.hypot(yy - (y - W / 230), xx - x))
            s = int(lab[yy[i], xx[i]])
            m = lab == s
            row, col = np.nonzero(m[yy[i]])[0], np.nonzero(m[:, xx[i]])[0]
            across = (x - row.min()) / np.ptp(row) if row.min() > 2 and row.max() < W - 3 else None
            up = (col.max() - y) / np.ptp(col) if col.min() > 2 and col.max() < H - 3 else None
            rows.append(dict(wall=k, stone=s, kind=kind, across=None if across is None else round(float(np.clip(across, 0, 1)), 2),
                             up=None if up is None or not 0 < up < 1 else round(float(up), 2),
                             off_outline=bool(up is not None and not 0 < up < 1)))
            per.setdefault((k, s), []).append(kind)
    clear = [r for r in rows if r["kind"] == "c"]
    ups = [r["up"] for r in clear if r["up"] is not None]
    counts = [sum(x == "c" for x in v) for v in per.values()]
    out[site] = dict(nubs=len(rows), clear=len(clear), median_up=round(st.median(ups), 2) if ups else None, measured_up=len(ups), clear_marks_off_outline=sum(r["off_outline"] for r in clear),
                     stones_with_one=counts.count(1), stones_with_two=counts.count(2), marks=rows)
    print(site, {a: b for a, b in out[site].items() if a != "marks"}, sorted(ups))
(ROOT / "data" / "nub_sites.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
