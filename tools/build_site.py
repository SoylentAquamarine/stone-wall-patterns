"""Build docs/index.html from tools/page.html and the data: python tools/build_site.py"""
import html, json, re
from pathlib import Path
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
load = lambda p: json.loads((ROOT / p).read_text(encoding="utf-8"))
cat, summary, sites = load("data/catalog.json"), load("data/summary.json"), load("data/sites.json")
nub = load("data/nub_test.json")
NAMES = {"sacsayhuaman-01": "Sacsayhuamán, big oval stone", "sacsayhuaman-02": "Sacsayhuamán, rough faces",
         "sacsayhuaman-03-snake": "Sacsayhuamán, the snake", "sacsayhuaman-04-duck": "Sacsayhuamán, the duck",
         "sacsayhuaman-05-paw": "Sacsayhuamán, the paw", "cusco-01-inca-roca": "Cusco, Inca Roca palace",
         "cusco-04-coricancha": "Cusco, Coricancha", "vinapu-01": "Easter Island, Vinapu", "delphi-01": "Greece, Delphi"}
used = set()


def author(c):
    m = re.search(r"provided\. (.+?) assumed", c["author"])
    return m[1] if m else c["author"] or "unknown author"


def credit(pid):
    c = cat[str(pid)]
    used.add(str(pid))
    lic = html.escape(c["license"])
    if c["license_url"]:
        lic = f'<a href="{html.escape(c["license_url"])}">{lic}</a>'
    return f'<a href="{html.escape(c["page"])}">{html.escape(author(c))}</a>, {lic}'


def save(name, img, width=1280):
    if img.shape[1] > width:
        img = cv2.resize(img, (width, round(img.shape[0] * width / img.shape[1])), interpolation=cv2.INTER_AREA)
    (DOCS / "img").mkdir(exist_ok=True)
    cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, 82])[1].tofile(str(DOCS / "img" / name))


def photo(pid):
    return cv2.imdecode(np.fromfile(str(ROOT / cat[str(pid)]["file"]), np.uint8), cv2.IMREAD_COLOR)


def crop(img, a, b, c, d):
    h, w = img.shape[:2]
    return img[int(b * h):int(d * h), int(a * w):int(c * w)]


walls = {k: load(f"docs/drawings/{k}/stones.json") for k in NAMES}


def drawing(key, fills, label):
    d = walls[key]
    body = "".join(f'<polygon points="{" ".join(f"{x},{y}" for x, y in s["outline"])}" style="fill:{fills.get(s["id"], "#fff")}"/>' for s in d["stones"])
    return f'<svg viewBox="0 0 {d["width"]} {d["height"]}" role="img" aria-label="{label}">{body}</svg>'


for pid in (122615298, 54118451):
    save(f"{pid}.jpg", photo(pid))
save("pits.jpg", crop(photo(74096342), .3, .06, .96, .8))
save("palm.jpg", crop(photo(30583225), .2, .3, .8, .97))
if not (DOCS / "img" / "nubs.jpg").exists():
    save("nubs.jpg", crop(photo(62992332), .4, 0, .88, .4))

data = {}
for k, d in walls.items():
    data[k] = dict(name=NAMES[k], w=d["width"], h=d["height"], credit=credit(d["photo"]), st=[
        dict(i=s["id"], q=int(s["shape"] == "squared"), s=s["sides"], n=s["neighbours"], r=s["rel_area"],
             k=int(s["small_connector"]), c=int(s["cut_off"]), p=" ".join(f"{x},{y}" for x, y in s["outline"])) for s in d["stones"]])

rows = "".join(
    f'<tr><td>{NAMES[k]}</td><td class="n">{v["whole"]}</td><td class="n">{v["squared"]}</td><td class="n">{v["squared"] / v["whole"]:.0%}</td>'
    f'<td class="n">{v["median_sides"]:g}</td><td class="n">{v["median_neighbours"]:g}</td></tr>'
    for k in NAMES for v in [summary[k]] if v["whole"] >= 6)
table = ('<table><tr><th>Wall</th><th class="n">Whole stones</th><th class="n">Square-cut</th><th class="n">Share</th>'
         '<th class="n">Typical sides</th><th class="n">Typical neighbours</th></tr>' + rows + "</table>")

paw = {1: "#c9b48a", 2: "#c9b48a", 3: "#c9b48a", 4: "#c9b48a", 5: "#a98f5f"}
sun = {1: "#f0b95a", 2: "#f0b95a", 3: "#f0b95a", 4: "#f0b95a", 5: "#dd7a2c"}
snake = {i: "#8fae84" for i in (18, 19, 20, 21, 22, 23)} | {25: "#47663f"}
fill = dict(walls=len(walls), stones=sum(len(d["stones"]) for d in walls.values()), catalogue=f"{len(cat):,}", table=table,
            nubstones=nub["stones"], nubclear=nub["clear"], nubbroken=nub["marks"] - nub["clear"],
            nublow=nub["height"]["within_bottom_quarter"], nubheight=nub["height"]["n"],
            nubratio=f'{nub["clear_only"]["mean_two"] / nub["clear_only"]["mean_one"]:.1f}',
            nubl=f'{nub["pair_positions"]["left"]:.0%}', nubr=f'{nub["pair_positions"]["right"]:.0%}',
            seqchance=f'{nub["sequence"]["chance"]:.0%}',
            **{"row" + r: f'{v["with_marks"]} of {v["stones"]}' for r, v in nub["rows"].items()},
            paw=drawing("sacsayhuaman-05-paw", paw, "The stones coloured as a paw"),
            sun=drawing("sacsayhuaman-05-paw", sun, "The same stones coloured as a rising sun"),
            snake=drawing("sacsayhuaman-03-snake", snake, "A row of stones coloured as a snake"),
            data=json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/"))
page = (ROOT / "tools" / "page.html").read_text(encoding="utf-8")
page = re.sub(r"\{\{credit:(\d+)\}\}", lambda m: credit(m[1]), page)
fill["credits"] = "".join(f"<li>{html.escape(cat[p]['title'][5:])}. {credit(p)}</li>" for p in sorted(used))
page = re.sub(r"\{\{(\w+)\}\}", lambda m: str(fill[m[1]]), page)
(DOCS / "index.html").write_text(page, encoding="utf-8")
(DOCS / ".nojekyll").write_text("")

# credits for every photo stored in the repository
lines = ["# Photo credits", "", "Every photo in `photos/` comes from Wikimedia Commons, downloaded at reduced size.", ""]
for k, c in sorted(cat.items(), key=lambda t: (t[1]["site"], t[0])):
    if c.get("file"):
        lines.append(f"- `{c['file']}`: [{c['title'][5:]}]({c['page'].replace('(', '%28').replace(')', '%29')}), {author(c)}, {c['license']} {c['license_url']}".rstrip())
(ROOT / "photos" / "CREDITS.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
print("page built:", len(page) // 1024, "KB;", len(used), "photos credited")
