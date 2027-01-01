"""Gather openly licensed photos and plans of each whole site from Wikimedia Commons: python tools/site_photos.py [name ...]
For every place in site_wire.SITES it asks Commons for photos taken near the site's coordinates and for
drawings found by searching "<name> plan", keeps those with a free licence, and saves
  docs/img/wire/<name>-<n>.jpg   a 960-pixel copy
  data/wire_photos.json          title, author, licence and page of every picture kept, for the credit lines
Slow on purpose: one request at a time with a pause. A place already in the JSON is skipped unless named."""
import html, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).parent))
from site_wire import SITES

API = "https://commons.wikimedia.org/w/api.php"
UA = "megalith-site-drawings/0.1 (research archive script; python urllib)"
OUT, LIST = ROOT / "docs/img/wire", ROOT / "data/wire_photos.json"
PAUSE, PHOTOS, PLANS = 2.5, 6, 2
HIDE = json.loads((ROOT / "data/wire_photos_hide.json").read_text(encoding="utf-8"))   # looked at and turned down: not about the site
FREE = re.compile(r"^(CC BY(-SA)? [\d.]+|CC0|Public domain|PDM|CC BY(-SA)? [\d.]+ \w+)", re.I)


def get(url, raw=False):
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=90) as r:
                data = r.read()
            time.sleep(PAUSE)
            return data if raw else json.loads(data)
        except Exception as e:
            wait = 30 * (attempt + 1)
            print(f"  {type(e).__name__}: waiting {wait}s", flush=True)
            time.sleep(wait)
    return None


def api(**p):
    p.update(action="query", format="json", formatversion=2, maxlag=5)
    for attempt in range(6):                                # a busy server answers with an error inside a normal reply: that is not "nothing found"
        r = get(API + "?" + urllib.parse.urlencode(p))
        if r is not None and "error" not in r:
            return r
        print("  Commons:", (r or {}).get("error", {}).get("code", "no answer"), flush=True)
        time.sleep(20 * (attempt + 1))
    raise RuntimeError("Commons kept refusing")


def text(meta, key):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", str(meta.get(key, {}).get("value", ""))))).strip()


def details(titles):
    out = []
    for i in range(0, len(titles), 40):
        r = api(prop="imageinfo", titles="|".join(titles[i:i + 40]), iiprop="url|size|mime|extmetadata", iiurlwidth=960)
        for pg in r.get("query", {}).get("pages", []):
            ii = (pg.get("imageinfo") or [{}])[0]
            m = ii.get("extmetadata", {})
            lic = text(m, "LicenseShortName")
            if not ii.get("thumburl") or not FREE.match(lic):
                continue
            out.append(dict(id=pg["pageid"], title=pg["title"], w=ii["width"], h=ii["height"], mime=ii["mime"], thumb=ii["thumburl"], page=ii["descriptionurl"],
                            author=text(m, "Artist")[:120] or "Unknown author", license=lic, license_url=text(m, "LicenseUrl"), date=text(m, "DateTimeOriginal")[:40], about=text(m, "ImageDescription")[:300]))
    order = {t: i for i, t in enumerate(titles)}
    return sorted(out, key=lambda d: order.get(d["title"], 999))


def pick(cands, n, ok):
    keep, per = [], {}
    for c in cands:
        if len(keep) >= n:
            break
        if str(c["id"]) in HIDE or not ok(c) or per.get(c["author"], 0) >= 2:
            continue
        per[c["author"]] = per.get(c["author"], 0) + 1
        keep.append(c)
    return keep


def one(name, s):
    la, lo = s["c"]
    near = api(list="geosearch", gscoord=f"{la}|{lo}", gsradius=min(max(s["r"], 150), 10000), gsnamespace=6, gslimit=60).get("query", {}).get("geosearch", [])
    photos = pick(details([g["title"] for g in near]), PHOTOS, lambda c: c["mime"] == "image/jpeg" and c["w"] >= 1500 and 1.25 <= c["w"] / c["h"] <= 2.4 and not re.search(r"360|panoram|stitch|selfie|portrait", c["title"], re.I))
    try:
        found = api(list="search", srsearch=f'{s["title"].split(",")[0]} plan', srnamespace=6, srlimit=25).get("query", {}).get("search", [])
    except RuntimeError:
        found = []                                          # the search is overloaded: keep the photos, try plans another day
    plans = pick(details([f["title"] for f in found]), PLANS, lambda c: re.search(r"plan|map|karte|plano|grundriss|layout|survey", c["title"], re.I) and c["w"] >= 700 and c["mime"] in ("image/jpeg", "image/png", "image/svg+xml", "image/gif"))
    rows = []
    for kind, group in (("photo", photos), ("plan", plans)):
        for c in group:
            n = len(rows)
            data = get(c["thumb"], raw=True)
            if not data:
                continue
            ext = "png" if data[:4] == b"\x89PNG" else "gif" if data[:3] == b"GIF" else "jpg"
            f = OUT / f"{name}-{n}.{ext}"
            f.write_bytes(data)
            rows.append(dict(kind=kind, file=f.name, **{k: c[k] for k in ("id", "title", "author", "license", "license_url", "page", "date", "about")}))
    print(f"{name}: {len(near)} nearby, kept {len(photos)} photos and {len(plans)} plans", flush=True)
    return rows


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    done = json.loads(LIST.read_text(encoding="utf-8")) if LIST.exists() else {}
    for name, s in SITES.items():
        if (name in done and name not in sys.argv[1:]) or (len(sys.argv) > 1 and name not in sys.argv[1:]):
            continue
        try:
            rows = one(name, s)
        except RuntimeError as e:
            print(f"{name}: {e}, left for the next run", flush=True)
            continue
        for old in OUT.glob(f"{name}-[0-9]*"):              # only now: a failed run must not lose the pictures we had
            if old.name not in {r["file"] for r in rows}:
                old.unlink()
        done = json.loads(LIST.read_text(encoding="utf-8")) if LIST.exists() else {}
        done[name] = rows
        LIST.write_text(json.dumps(done, ensure_ascii=False, indent=1), encoding="utf-8")
