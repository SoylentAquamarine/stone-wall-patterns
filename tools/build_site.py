"""Build the website pages in docs/ from the templates in tools/, PLAN.md, TODO.md and the data: python tools/build_site.py"""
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
         "cusco-04-coricancha": "Cusco, Coricancha", "cusco-05-long-wall": "Cusco, Inca Roca (long)", "ollantaytambo-01": "Ollantaytambo, big wall", "ollantaytambo-02-gate": "Ollantaytambo, gateway", "vinapu-01": "Easter Island, Vinapu", "delphi-01": "Greece, Delphi", "didyma-01": "Didyma, Greek temple"}
SAME_WALL = "cusco-01-inca-roca"  # a second photo of part of cusco-05-long-wall, so never count it twice
used = set()


def author(c):
    m = re.search(r"provided\. (.+?) assumed", c["author"])
    return m[1] if m else (c["author"] or "unknown author").replace("Unknown authorUnknown author", "Unknown author")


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
    for k in NAMES for v in [summary[k]] if v["whole"] >= 6 and k != SAME_WALL)
table = ('<table><tr><th>Wall</th><th class="n">Whole stones</th><th class="n">Square-cut</th><th class="n">Share</th>'
         '<th class="n">Typical sides</th><th class="n">Typical neighbours</th></tr>' + rows + "</table>")

paw = {1: "#c9b48a", 2: "#c9b48a", 3: "#c9b48a", 4: "#c9b48a", 5: "#a98f5f"}
sun = {1: "#f0b95a", 2: "#f0b95a", 3: "#f0b95a", 4: "#f0b95a", 5: "#dd7a2c"}
snake = {i: "#8fae84" for i in (18, 19, 20, 21, 22, 23)} | {25: "#47663f"}
pno = load("data/nub_sites.json")
SHOW = {"Cusco, Inca Roca palace": "Peru", "Ollantaytambo": "Peru", "Didyma, Temple of Apollo": "Greek", "Delphi, theatre wall": "Greek"}
sitetable = ('<table><tr><th>Place</th><th>Builders</th><th class="n">Clear nubs</th><th class="n">Stones with one</th><th class="n">Stones with two</th><th class="n">Typical height up the stone</th><th class="n">Nubs measured for height</th></tr>' + "".join(
    f'<tr><td>{k}</td><td>{"Inca" if v == "Peru" else v}</td><td class="n">{pno[k]["clear"]}</td><td class="n">{pno[k]["stones_with_one"]}</td><td class="n">{pno[k]["stones_with_two"]}</td><td class="n">{pno[k]["median_up"]:.0%}</td><td class="n">{pno[k]["measured_up"]} of {pno[k]["clear"]}</td></tr>' for k, v in SHOW.items()) + "</table>")
pair, up = nub["pair_positions"], pno["Ollantaytambo"]["median_up"]
greek = "".join(f'<i style="left:{m["across"]:.0%};bottom:{m["up"]:.0%}"></i>' for k, v in SHOW.items() if v == "Greek" for m in pno[k]["marks"] if m["kind"] == "c" and m["across"] is not None and m["up"] is not None)
blocks = (f'<div><div class="block"><span>Typical wide Inca stone</span><i style="left:{pair["left"]:.0%};bottom:{up:.0%}"></i><i style="left:{pair["right"]:.0%};bottom:{up:.0%}"></i></div></div>'
          f'<div><div class="block"><span>Greek nubs we could place, on one block</span>{greek}</div></div>')
save("segesta.jpg", crop(photo(23934157), 0, .25, 1, .85))
# the same stone measured from two photos shows how far our numbers can be trusted
twice = load("data/overlaps.json")
both = []
for o in twice["pairs"]:
    A, B = ({t["id"]: t for t in load(f"docs/drawings/{o[k]}/stones.json")["stones"]} for k in "ab")
    both += [(A[i], B[j]) for i, j, _ in o["same"] if not A[i]["cut_off"] and not B[j]["cut_off"]]
same = lambda k: sum(a[k] == b[k] for a, b in both)
fill = dict(sitetable=sitetable, blocks=blocks, walls=len(walls) + 1, stones=twice["unique_stones"], outlines=twice["outlines"], differentwalls=len(walls) + 1 - len(twice["pairs"]), checked=len(both), sameshape=same("shape"), samesides=same("sides"), sameflag=same("small_connector"), catalogue=f"{len(cat):,}", table=table,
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
def inline(t):
    t = html.escape(t, quote=False)
    code = []
    t = re.sub(r"`([^`]+)`", lambda m: code.append(m[1]) or f"\x00{len(code) - 1}\x00", t)
    t = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", r'<a href="\2">\1</a>', t)
    t = re.sub(r'(?<!["=>])(https?://[^\s;,<]*[^\s;,<.)])', lambda m: f'<a href="{m[1]}">{re.sub("^https?://(www[.])?", "", m[1])}</a>', t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![*\w])\*([^*]+)\*(?![*\w])", r"<em>\1</em>", t)
    return re.sub("\x00(\\d+)\x00", lambda m: f"<code>{code[int(m[1])]}</code>", t)


def markdown(path):
    """Just enough Markdown for PLAN.md and TODO.md: headings, lists, tables, quotes and paragraphs."""
    if not (ROOT / path).exists():
        return "<p>Nothing here yet.</p>"
    out, kind = [], None
    for line in (ROOT / path).read_text(encoding="utf-8").splitlines():
        line = re.sub(r"^\s*>\s?", "", line)
        if kind == "ol" and re.match(r"\s+[-*] ", line):  # a list inside a numbered item
            out[-1] = re.sub(r"(</ul>)?</li>$", "", out[-1]) + ("" if out[-1].endswith("</ul></li>") else "<ul>") + f"<li>{inline(line.strip()[2:])}</li></ul></li>"
            continue
        head, item = re.match(r"(#+) (.*)", line), re.match(r"\s*(?:([-*])|\d+\.) (.*)", line)
        row = [c.strip() for c in line.strip().strip("|").split("|")] if line.lstrip().startswith("|") else None
        new = ("ul" if item[1] else "ol") if item else "table" if row else None
        if kind and new != kind and not (kind != "table" and not head and line.startswith("  ") and line.strip()):
            out.append(f"</{kind}></div>" if kind == "table" else f"</{kind}>"); kind = None
        if head:
            if len(head[1]) > 1:
                out.append(f"<h{min(len(head[1]), 4)}>{inline(head[2])}</h{min(len(head[1]), 4)}>")
        elif item or row:
            first = kind != new
            if first:
                out.append('<div class="scroll"><table>' if row else f"<{new}>"); kind = new
            if row and not all(re.fullmatch(r":?-+:?", c) for c in row):
                tag = "th" if first else "td"
                out.append("<tr>" + "".join(f"<{tag}>{inline(c)}</{tag}>" for c in row) + "</tr>")
            elif item:
                box = re.match(r"\[([ xX])\] (.*)", item[2])
                out.append(f"<li>{'<strong>Done.</strong> ' if box and box[1] != ' ' else ''}{inline(box[2] if box else item[2])}</li>")
        elif line.strip():
            if kind:  # a wrapped list line
                out[-1] = out[-1].removesuffix("</li>") + " " + inline(line.strip()) + "</li>"
            elif out and out[-1].endswith("</p>") and not gap:
                out[-1] = out[-1].removesuffix("</p>") + " " + inline(line.strip()) + "</p>"
            else:
                out.append(f"<p>{inline(line)}</p>")
        gap = not line.strip()
    if kind:
        out.append(f"</{kind}></div>" if kind == "table" else f"</{kind}>")
    return "\n".join(out)


fill["plan"], fill["todo"] = markdown("PLAN.md"), markdown("TODO.md")


def build(template, name):
    page = (ROOT / "tools" / template).read_text(encoding="utf-8")
    page = re.sub(r"\{\{credit:(\d+)\}\}", lambda m: credit(m[1]), page)
    fill["credits"] = "".join(f"<li>{html.escape(cat[p]['title'][5:])}. {credit(p)}</li>" for p in sorted(used))
    page = re.sub(r"\{\{(\w+)\}\}", lambda m: str(fill[m[1]]), page)
    (DOCS / name).write_text(page, encoding="utf-8")


for template, name in (("nubs.html", "nubs.html"), ("imagery.html", "imagery.html"), ("sites.html", "sites.html"), ("sources.html", "sources.html"), ("plan.html", "plan.html"), ("page.html", "index.html")):
    build(template, name)
(DOCS / ".nojekyll").write_text("")

# credits for every photo stored in the repository
lines = ["# Photo credits", "", "Every photo in `photos/` comes from Wikimedia Commons, downloaded at reduced size.", ""]
for k, c in sorted(cat.items(), key=lambda t: (t[1]["site"], t[0])):
    if c.get("file"):
        lines.append(f"- `{c['file']}`: [{c['title'][5:]}]({c['page'].replace('(', '%28').replace(')', '%29')}), {author(c)}, {c['license']} {c['license_url']}".rstrip())
(ROOT / "photos" / "CREDITS.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
print("pages built;", len(used), "photos credited")
