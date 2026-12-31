"""Fetch open map data for a new 3D site: python tools/fetch_map.py NAME LAT LON [RADIUS_M]
Writes data/maps/NAME-osm.json (walls, buildings, paths and named points from OpenStreetMap, through the
Overpass API) and data/maps/NAME-heights.png and .json (Copernicus GLO-30 land heights for about 19 km around,
so the skyline is real). Height tiles are kept in ~/.cache/stone-wall-patterns so each is downloaded once.
Needs: requests, tifffile, imagecodecs, opencv-python, numpy."""
import datetime, json, math, sys, time
from pathlib import Path
import cv2
import numpy as np
import requests

ROOT = Path(__file__).resolve().parent.parent
MAPS = ROOT / "data" / "maps"
CACHE = Path.home() / ".cache" / "stone-wall-patterns"
AGENT = {"User-Agent": "site-model-builder/1.0 (open data research)"}
OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"]
# private or commercial details we don't need
DROP = ("phone", "contact:", "addr:", "website", "email", "opening_hours", "operator", "brand", "payment:", "fax", "facebook", "instagram", "check_date", "survey:date", "source")
SKIP_POINTS = ("shop", "amenity", "office", "craft", "healthcare")
HALF = 306          # pixels each way: 612 across, about 19 km


def osm(name, lat, lon, radius):
    dy, dx = radius / 110650, radius / (111320 * math.cos(math.radians(lat)))
    box = f"{lat - dy},{lon - dx},{lat + dy},{lon + dx}"
    q = f"[out:json][timeout:120];(node({box});way({box});relation({box}););out body geom;"
    for url in OVERPASS * 2:
        try:
            r = requests.post(url, data={"data": q}, headers=AGENT, timeout=180)
            if r.ok and r.text.lstrip().startswith("{"):
                break
            print("  ", url, r.status_code)
        except requests.RequestException as e:
            print("  ", url, type(e).__name__)
        time.sleep(8)
    else:
        raise SystemExit("no Overpass server answered")
    out = []
    clean = lambda t: {k: v for k, v in t.items() if not k.startswith(DROP)}
    for e in r.json()["elements"]:
        t = clean(e.get("tags", {}))
        if not t:
            continue
        if e["type"] == "node":
            if any(k in t for k in SKIP_POINTS) and "historic" not in t:
                continue
            out.append(dict(id=e["id"], tags=t, point=[e["lon"], e["lat"]]))
        elif e["type"] == "way" and e.get("geometry"):
            out.append(dict(id=e["id"], tags=t, line=[[g["lon"], g["lat"]] for g in e["geometry"]]))
        elif e["type"] == "relation":
            parts = [[m.get("role", ""), [[g["lon"], g["lat"]] for g in m["geometry"]]] for m in e.get("members", []) if m["type"] == "way" and m.get("geometry")]
            if parts:
                out.append(dict(id=e["id"], tags=t, rel=parts))
    MAPS.mkdir(parents=True, exist_ok=True)
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    (MAPS / f"{name}-osm.json").write_text(json.dumps(dict(source="OpenStreetMap contributors, ODbL 1.0", date=stamp, features=out), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    kinds = {}
    for f in out:
        for k in ("barrier", "building", "highway", "historic"):
            if k in f["tags"]:
                kinds[k] = kinds.get(k, 0) + 1
    print(name, "map features", len(out), kinds)


def tile(la, lo):
    """One 1-degree Copernicus tile as (array, north edge, west edge, columns per degree); None over open sea."""
    import tifffile
    n = f"Copernicus_DSM_COG_10_{'N' if la >= 0 else 'S'}{abs(la):02d}_00_{'E' if lo >= 0 else 'W'}{abs(lo):03d}_00_DEM"
    f = CACHE / f"{n}.tif"
    if not f.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        url = f"https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif"
        r = requests.get(url, headers=AGENT, timeout=300)
        if r.status_code in (403, 404):
            return None, url
        r.raise_for_status()
        f.write_bytes(r.content)
    return tifffile.imread(f).astype(np.float32), f"https://copernicus-dem-30m.s3.amazonaws.com/{n}/{n}.tif"


def heights(name, lat, lon):
    la0, lo0 = math.floor(lat), math.floor(lon)
    rows = []
    src = None
    width = None
    reach = HALF / 3600 * 1.6                    # only fetch a neighbour when the crop reaches into it
    need = lambda la, lo: (la == la0 or (la > la0 and lat + reach > la0 + 1) or (la < la0 and lat - reach < la0)) and (lo == lo0 or (lo > lo0 and lon + reach > lo0 + 1) or (lo < lo0 and lon - reach < lo0))
    for la in (la0 + 1, la0, la0 - 1):          # north to south
        row = []
        for lo in (lo0 - 1, lo0, lo0 + 1):
            a, url = tile(la, lo) if need(la, lo) else (None, None)
            if la == la0 and lo == lo0:
                src = url
                if a is None:
                    raise SystemExit("no height tile for this place")
                width = a.shape[1]
            row.append(a)
        rows.append(row)
    # tiles are 3600 rows; columns get fewer toward the poles, so bring neighbours to the centre tile's width
    fix = lambda a: np.zeros((3600, width), np.float32) if a is None else a if a.shape[1] == width else cv2.resize(a, (width, 3600), interpolation=cv2.INTER_LINEAR)
    big = np.vstack([np.hstack([fix(a) for a in row]) for row in rows])
    dy, dx = 1 / 3600, 1 / width
    north, west = la0 + 2 + dy / 2, lo0 - 1 - dx / 2      # edges: the first pixel is centred on the whole degree
    r, c = int(round((north - lat) / dy)), int(round((lon - west) / dx))
    hx = int(round(HALF * (dx and (1 / 3600) / dx)))    # keep about the same ground distance east-west
    crop = big[r - HALF:r + HALF, c - hx:c + hx]
    lo_ = float(crop[crop > -400].min()) if (crop > -400).any() else 0.0
    unit = .1 if crop.max() - lo_ < 6500 else .2
    cv2.imwrite(str(MAPS / f"{name}-heights.png"), np.clip(np.round((crop - lo_) / unit), 0, 65535).astype(np.uint16))
    (MAPS / f"{name}-heights.json").write_text(json.dumps(dict(source=src, west=west + (c - hx) * dx, north=north - (r - HALF) * dy, dx=dx, dy=-dy, min=lo_, unit=unit)))
    print(name, "heights", crop.shape, "from", round(lo_), "to", round(float(crop.max())), "m")


if __name__ == "__main__":
    name, lat, lon = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
    radius = float(sys.argv[4]) if len(sys.argv) > 4 else 700
    if "--no-osm" not in sys.argv:
        osm(name, lat, lon, radius)
    heights(name, lat, lon)
