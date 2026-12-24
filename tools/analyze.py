"""Summarise the traced walls: python tools/analyze.py  ->  data/summary.json, data/stones.csv"""
import csv, json, statistics as st
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
summary, rows = {}, []
for f in sorted((ROOT / "docs" / "drawings").glob("*/stones.json")):
    key, d = f.parent.name, json.loads(f.read_text(encoding="utf-8"))
    whole = [s for s in d["stones"] if not s["cut_off"]]
    summary[key] = dict(
        photo=d["photo"], stones=len(d["stones"]), whole=len(whole),
        squared=sum(s["shape"] == "squared" for s in whole),
        median_sides=st.median(s["sides"] for s in whole),
        max_sides=max(s["sides"] for s in whole),
        median_neighbours=st.median(s["neighbours"] for s in whole),
        size_ratio=round(max(s["area_px"] for s in whole) / min(s["area_px"] for s in whole), 1),
        connectors=[s["id"] for s in whole if s["small_connector"]])
    for s in d["stones"]:
        rows.append([key, s["id"], s["shape"], s["sides"], s["neighbours"], s["rel_area"], s["boxiness"],
                     s["solidity"], s["aspect"], s["cut_off"], s["small_connector"]])
(ROOT / "data" / "summary.json").write_text(json.dumps(summary, indent=1), encoding="utf-8")
with open(ROOT / "data" / "stones.csv", "w", newline="", encoding="utf-8") as fh:
    w = csv.writer(fh)
    w.writerow("wall stone shape sides neighbours area_vs_median boxiness solidity aspect cut_off_by_photo small_connector".split())
    w.writerows(rows)
print(json.dumps(summary, indent=1))
