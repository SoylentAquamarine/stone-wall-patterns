"""Catalogue openly licensed photos of polygonal stone walls from Wikimedia Commons.

  python tools/collect.py catalog          # add category listings to data/catalog.json
  python tools/collect.py download ID ...  # fetch chosen photos by Commons page id

Deliberately slow: one request at a time, a pause between requests, and it
honours Retry-After. Being throttled twice in a row stops the run.
"""
import html, json, re, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "data" / "catalog.json"
PHOTOS = ROOT / "photos"
API = "https://commons.wikimedia.org/w/api.php"
UA = "stone-wall-patterns/0.1 (https://github.com/SoylentAquamarine; research archive)"
PAUSE = 6
WIDTH = 1280  # a standard Commons thumbnail size

# site id -> Commons categories. A category finds candidates; it does not prove the site.
SITES = json.loads((ROOT / "data" / "sites.json").read_text(encoding="utf-8"))


def fetch(url):
    for attempt in range(2):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
            time.sleep(PAUSE)
            return data
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or attempt:
                raise
            wait = int(e.headers.get("Retry-After") or 60)
            print(f"  throttled, waiting {wait}s", flush=True)
            time.sleep(min(wait, 300))


def api(**params):
    params.update(action="query", format="json", formatversion=2, maxlag=5)
    for attempt in range(4):
        out = json.loads(fetch(API + "?" + urllib.parse.urlencode(params)))
        code = out.get("error", {}).get("code", "")
        if not code:
            return out
        if code not in ("maxlag", "cirrussearch-too-busy-error"):
            break
        print(f"  Commons is busy ({code}), waiting", flush=True)
        time.sleep(60 * (attempt + 1))
    raise SystemExit(out["error"])


def clean(meta, key):
    text = re.sub(r"<[^>]+>", "", str(meta.get(key, {}).get("value", "")))
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


def load():
    return json.loads(CATALOG.read_text(encoding="utf-8")) if CATALOG.exists() else {}


def save(cat):
    CATALOG.write_text(json.dumps(cat, indent=1, ensure_ascii=False, sort_keys=True), encoding="utf-8")


def catalog():
    cat = load()
    for site, info in SITES.items():
        for name in info["categories"]:
            more, new = {}, 0
            while True:
                res = api(generator="categorymembers", gcmtitle="Category:" + name, gcmtype="file",
                          gcmlimit=50, prop="imageinfo", iiprop="url|size|mime|extmetadata",
                          iiurlwidth=WIDTH, **more)
                for p in res.get("query", {}).get("pages", []):
                    key = str(p["pageid"])
                    if key in cat or not p.get("imageinfo"):
                        continue
                    ii = p["imageinfo"][0]
                    if ii["mime"] not in ("image/jpeg", "image/png"):
                        continue
                    m = ii.get("extmetadata", {})
                    new += 1
                    cat[key] = dict(site=site, title=p["title"], page=ii["descriptionurl"],
                                    url=ii.get("thumburl") or ii["url"], width=ii["width"], height=ii["height"],
                                    license=clean(m, "LicenseShortName"), license_url=clean(m, "LicenseUrl"),
                                    author=clean(m, "Artist")[:200],
                                    description=clean(m, "ImageDescription")[:300], category=name)
                save(cat)
                more = res.get("continue")
                if not more:
                    break
            print(f"{site}: '{name}' +{new}", flush=True)
    print(len(cat), "photos catalogued")


def download(ids):
    cat = load()
    for i in ids:
        rec = cat[i]
        ext = ".png" if rec["url"].lower().split("?")[0].endswith(".png") else ".jpg"
        dest = PHOTOS / rec["site"] / (i + ext)
        if not dest.exists():
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(fetch(rec["url"]))
        rec["file"] = dest.relative_to(ROOT).as_posix()
        save(cat)
        print(rec["file"], rec["title"], flush=True)


if __name__ == "__main__":
    if sys.argv[1:2] == ["catalog"]:
        catalog()
    elif sys.argv[1:2] == ["download"]:
        download(sys.argv[2:])
    else:
        print(__doc__)
