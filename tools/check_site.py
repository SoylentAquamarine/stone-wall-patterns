"""Check the website before it goes out: python tools/check_site.py
Looks for broken links and missing files, unfilled placeholders, places without data, and
numbers in README.md that no longer match the data. Exits with 1 if anything is wrong."""
import json, re, sys
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
load = lambda p: json.loads((ROOT / p).read_text(encoding="utf-8"))
bad = []

for page in DOCS.rglob("*.html"):
    text = page.read_text(encoding="utf-8")
    name = page.relative_to(DOCS).as_posix()
    if re.search(r"\{\{\w+", text):
        bad.append(f"{name}: a placeholder was not filled in")
    markup = re.sub(r"<script.*?</script>", "", text, flags=re.S)
    ids = set(re.findall(r'\bid="?([\w-]+)', markup))
    for link in re.findall(r'(?:href|src)="([^"]*)"', markup):
        if re.match(r"(https?:|mailto:|data:|$)", link):
            continue
        path, _, anchor = link.partition("#")
        path = unquote(path.split("?")[0])
        if not path:
            if anchor and anchor not in ids:
                bad.append(f"{name}: nothing on the page is called #{anchor}")
            continue
        target = (page.parent / path).resolve()
        if target.is_dir():
            target /= "index.html"
        if not target.exists():
            bad.append(f"{name}: {link} is missing")

js = (DOCS / "visit/places.js").read_text(encoding="utf-8") + (DOCS / "visit/places-auto.js").read_text(encoding="utf-8")
for place, img in re.findall(r"^  '?([\w-]+)'?: \{\n    name: .*?img: '([^']+)'", js, flags=re.M):
    for f in (f"visit/{img}", f"visit/data/{place}.json", f"visit/data/{place}-ground.bin", f"visit/data/{place}-far.bin", f"visit/plans/{place}.svg", f"visit/plans/{place}.pdf"):
        if not (DOCS / f).exists():
            bad.append(f"visit: {f} is missing")
    d = load(f"docs/visit/data/{place}.json")
    if (DOCS / f"visit/data/{place}-ground.bin").stat().st_size != 2 * (2 * d["half"][0] + 1) * (2 * d["half"][1] + 1):
        bad.append(f"visit: the ground of {place} has the wrong size")

for key, wall in load("docs/walk/tex/walls.json").items():
    for f in (f"{key}-c.jpg", f"{key}-n.jpg", f"{key}-h.png", f"{key}-l.png"):
        if not (DOCS / "walk/tex" / f).exists():
            bad.append(f"walk: {f} is missing")

readme, cat = (ROOT / "README.md").read_text(encoding="utf-8"), load("data/catalog.json")
traced = len(list(DOCS.glob("drawings/*/stones.json")))
for pattern, true in ((r"Photos catalogued \| ([\d,]+)", len(cat)), (r"Walls traced \| (\d+) photos", traced)):
    m = re.search(pattern, readme)
    if not m or int(m[1].replace(",", "")) != true:
        bad.append(f"README.md: says {m[1] if m else 'nothing'} where the data says {true}")
for k, c in cat.items():
    if c.get("file") and not (ROOT / c["file"]).exists():
        bad.append(f"catalogue: {c['file']} is missing")

print("\n".join(bad) if bad else "The site check found no problems.")
sys.exit(bool(bad))
