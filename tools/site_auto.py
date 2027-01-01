"""Make a walkable 3D place, with a bird's-eye flight and a guided tour, for every mapped site: python tools/site_auto.py [name ...]
Uses the windows chosen by site_wire.py (data/wire/<name>.json), builds the ground with site_model.build,
draws the measured plan with site_plan.sheet, and writes docs/visit/places-auto.js.

The tour is written by rule from the map, so it only says what the map or our own measurements say:
the name of a place, the size of its outline, and the wall directions from data/site_patterns.json.
Heights of buildings with no mapped height are estimates, and the guide says so."""
import json, math, re, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).parent))
import site_model, site_plan
from site_wire import SITES

OUT = ROOT / "docs/visit/places-auto.js"
HAND = ("machu-picchu", "sacsayhuaman", "pumapunku", "tiwanaku", "mycenae", "giza", "stonehenge")   # made by hand elsewhere
# look: green = grass and trees, sand = desert, otherwise dry grass. stone = usual height of a standing stone (an estimate)
LOOK = {"teotihuacan": dict(half=820), "chichen-itza": dict(green=True), "karnak": dict(sand=True), "abydos": dict(sand=True), "persepolis": dict(sand=True), "angkor-wat": dict(green=True, half=800),
        "borobudur": dict(green=True), "osaka-castle": dict(green=True), "avebury": dict(green=True, stone=3.2), "carnac": dict(green=True, stone=1.6), 
        "hattusa": dict(half=800), "delphi": {}, "pisac": {}, "ollantaytambo": {}, "baalbek": {}, "alatri": {}, "norba": {}, "great-zimbabwe": {}, "hagar-qim": {}, "ggantija": {},
        "gobekli-tepe": {}, "didyma": {},
        "choquequirao": {}, "moray": {}, "chan-chan": dict(sand=True, half=800), "caral": dict(sand=True), "kuelap": dict(green=True), "tikal": dict(green=True), "copan": dict(green=True), "palenque": dict(green=True), "uxmal": dict(green=True),
        "monte-alban": {}, "tula": {}, "pueblo-bonito": dict(sand=True), "callanish": dict(green=True, stone=2.5), "knossos": {}, "acropolis": {}, "pompeii": dict(half=700), "su-nuraxi": {}, "troy": {}, "ephesus": {},
        "palmyra": dict(sand=True, half=800), "jerash": {}, "petra": dict(sand=True), "masada": dict(sand=True), "ur": dict(sand=True), "saqqara": dict(sand=True), "dahshur": dict(sand=True, half=600, c=(29.7935, 31.2095)), "meroe": dict(sand=True), "luxor-temple": dict(sand=True),
        "prambanan": dict(green=True), "bayon": dict(green=True), "hampi": {}, "himeji": dict(green=True)}
ES = {"Peru": "Perú", "Bolivia": "Bolivia", "Mexico": "México", "Easter Island, Chile": "la Isla de Pascua, Chile", "England": "Inglaterra", "Ireland": "Irlanda", "France": "Francia", "Greece": "Grecia",
      "Italy": "Italia", "Sicily, Italy": "Sicilia, Italia", "Malta": "Malta", "Gozo, Malta": "Gozo, Malta", "Turkey": "Turquía", "Lebanon": "el Líbano", "Iran": "Irán", "Egypt": "Egipto", "Zimbabwe": "Zimbabue",
      "Cambodia": "Camboya", "Java, Indonesia": "Java, Indonesia", "Japan": "Japón", "Pohnpei, Micronesia": "Pohnpei, Micronesia", "Guatemala": "Guatemala", "Honduras": "Honduras", "New Mexico, United States": "Nuevo México, Estados Unidos", "Isle of Lewis, Scotland": "la isla de Lewis, Escocia", "Orkney, Scotland": "las Orcadas, Escocia",
      "Crete, Greece": "Creta, Grecia", "Sardinia, Italy": "Cerdeña, Italia", "Syria": "Siria", "Jordan": "Jordania", "Israel": "Israel", "Iraq": "Irak", "Sudan": "Sudán", "India": "la India"}
latin = lambda n: bool(n) and not re.search(r"[^\u0000-\u024f]", n) and len(n) < 48
JUNK = re.compile(r"hotel|guest ?house|hostel|hospedaje|museum|musée|museo|shuttle|ticket|toilet|parking|restaurant|café|\bbar\b|visitor|viewpoint|mirador|gift|office|prefectur|congreve|railway|pertigaan|\btree\b|mosque|camii|menhirs tour|poulperson|salle du|maison des|landscape|daħla|alexander keiller|recepci|^tunel$|^market$|almacenes|kwiet", re.I)   # mapped today, but not part of the old place
num = lambda v: f"{v:,.0f}" if v >= 10 else f"{v:.1f}"
num_int = lambda v: f"{v:,}"
es_num_int = lambda v: f"{v:,}".replace(",", " ")
es_num = lambda v: num(v).replace(",", " ").replace(".", ",")


def tour(name, s, d, pat):
    half = d["half"]
    things = []                                            # (rank, name, centre, size, height, kind)
    for q in d.get("pyramids", []):
        p = np.array(q["p"])
        things.append((1e9 + q["h"], q["n"], q["top"], (p.max(0) - p.min(0)).tolist(), q["h"], "pyramid est" if q.get("est") else "pyramid"))
    for b in d.get("blocks", []):
        things.append((b["s"][0] * b["s"][1], b["n"], b["c"], b["s"], b["h"], "block"))
    for a in d.get("areas", []):
        if not a["k"] or a["k"] in ("yes", "hotel", "house", "residential", "commercial", "retail", "school", "roof"):
            continue
        p = np.array(a["p"])
        things.append(((p.max(0) - p.min(0)).prod(), a["n"], ((p.max(0) + p.min(0)) / 2).tolist(), (p.max(0) - p.min(0)).tolist(), 0, "area"))
    if len(things) < 3:
        for n, x, z in d.get("names", []):
            things.append((1, n, [x, z], [0, 0], 0, "point"))
    things = [(k, (n or "").split(";")[0].strip(), *q) for k, n, *q in things]
    picked = []
    for rank, n, c, sz, h, kind in sorted(things, key=lambda t: -t[0]):
        if not latin(n) or JUNK.search(n) or any(n == q[1] or math.hypot(c[0] - q[2][0], c[1] - q[2][1]) < 45 for q in picked) or max(abs(c[0]) - half[0], abs(c[1]) - half[1]) > -25:
            continue
        picked.append((rank, n, c, sz, h, kind))
        if len(picked) == 6:
            break
    title, where = s["title"], s["where"]
    walls, built = len(d["walls"]), len(d["houses"]) + len(d.get("blocks", [])) + len(d.get("pyramids", []))
    stops = []

    def stand(c, sz, h):                                   # a spot outside the thing, on the side facing the middle of the site
        v = -np.array(c, float)
        if np.hypot(*v) < 5:
            v = np.array([0.0, 1.0])
        v /= np.hypot(*v)
        far = max(sz) / 2 + 14 + h * .9
        at = np.clip(np.array(c) + v * far, [-half[0] + 8, -half[1] + 8], [half[0] - 8, half[1] - 8])
        return at.round(1).tolist(), [round(c[0], 1), round(c[1], 1), round(max(1.5, h * .5), 1)]

    r = min(half) * .55
    some = lambda n, one, many, f: f"{f(n)} {one if n == 1 else many}"
    has_en = " and ".join([some(built, "building", "buildings", num_int)] * (built > 0) + [some(walls, "wall line", "wall lines", num_int)] * (walls > 0))
    has_es = " y ".join([some(built, "edificio", "edificios", es_num_int)] * (built > 0) + [some(walls, "línea de muro", "líneas de muro", es_num_int)] * (walls > 0))
    intro_en = f"Hello! I'm Wayra, and this is {title}, in {where}! This world is built from the open map. It has {has_en}, on real ground heights."
    intro_es = f"¡Hola! Soy Wayra, ¡y esto es {title}, en {ES.get(where, where)}! Este mundo está hecho con el mapa abierto. Tiene {has_es}, sobre alturas reales del terreno."
    if d.get("stones"):
        intro_en += f" The map also marks {len(d['stones']):,} standing stones."
        intro_es += f" El mapa también marca {es_num(len(d['stones']))} piedras en pie."
    stops.append(dict(name=title, at=[round(r * .7, 1), round(r, 1)], look=[0, 0, 4], up=3, en=intro_en + " Press Fly over to circle it from the air.", es=intro_es + " Pulsa Fly over para rodearlo desde el aire."))
    for rank, n, c, sz, h, kind in picked:
        at, look = stand(c, sz, h)
        en, es = f"The map names this place {n}.", f"El mapa llama a este lugar {n}."
        if max(sz) > 3:
            en += f" Its outline is about {num(max(sz))} by {num(min(sz))} metres."
            es += f" Su contorno mide unos {es_num(max(sz))} por {es_num(min(sz))} metros."
        if kind.startswith("pyramid"):
            en += f" In our model it is {num(h)} metres tall." + (" That height is our estimate." if "est" in kind else " That height comes from the map.")
            es += f" En nuestro modelo mide {es_num(h)} metros de alto." + (" Esa altura es un cálculo nuestro." if "est" in kind else " Esa altura viene del mapa.")
        elif kind == "block":
            en += " We show it as a plain block. Its height is our estimate."
            es += " Lo mostramos como un bloque liso. Su altura es un cálculo nuestro."
        stops.append(dict(name=n, at=at, look=look, up=2, en=en, es=es))
    if len(stops) < 4:                                     # few names on the map: visit what stands out in the shapes instead
        def busiest(pts, reach):
            pts = np.array([q for q in pts if abs(q[0]) < half[0] - 25 and abs(q[1]) < half[1] - 25])
            return pts[np.argmax([(np.hypot(*(pts - q).T) < reach).sum() for q in pts])].tolist() if len(pts) else None
        pys = sorted((q for q in d.get("pyramids", []) if not q["n"]), key=lambda q: -q["h"])
        if pys and len(pys) == len(d["pyramids"]):
            q = pys[0]; w = np.ptp(np.array(q["p"]), 0)
            at, look = stand(q["top"], w.tolist(), q["h"])
            stops.append(dict(name="The biggest pyramid here", at=at, look=look, up=2, en=f"This is the biggest of the {len(pys)} pyramids on this part of the map. Its foot is about {num(max(w))} by {num(min(w))} metres. We drew it {num(q['h'])} metres tall, which is our estimate.",
                              es=f"Esta es la mayor de las {len(pys)} pirámides de esta parte del mapa. Su base mide unos {es_num(max(w))} por {es_num(min(w))} metros. La dibujamos de {es_num(q['h'])} metros de alto, un cálculo nuestro."))
        c = busiest([q[:2] for q in d.get("stones", [])], 15)
        if c:
            at, look = stand(c, [12, 12], 2)
            stops.append(dict(name="Where the stones stand closest", at=at, look=look, up=1.7, en="The standing stones are closest together here. Each one is at its mapped spot. Their shapes are our own simple sketches.", es="Aquí las piedras están más juntas. Cada una está en su lugar del mapa. Sus formas son bocetos sencillos nuestros."))
        ws = [np.array(w["p"], float).reshape(-1, 2) for w in d["walls"]]
        c = busiest([w.mean(0) for w in ws], 25) if len(ws) > 15 else None
        if c:
            at, look = stand(c, [40, 40], 3)
            stops.append(dict(name="Where the walls are thickest together", at=at, look=look, up=8, en="This is where the map shows the most walls close together. Walls that close usually mean small rooms.", es="Aquí el mapa muestra más muros juntos. Muros tan cercanos suelen indicar cuartos pequeños."))
    if pat and pat.get("strength") is not None and pat["metres"] >= 800:
        g = pat["grid"]
        if pat["strength"] > max(.5, pat["chance"] * 1.5) and pat["on_grid"] >= .5:
            way_en = "true north" if abs(g) < .75 else f"{abs(g):.0f} degrees {'east' if g > 0 else 'west'} of north"
            way_es = "el norte verdadero" if abs(g) < .75 else f"{abs(g):.0f} grados al {'este' if g > 0 else 'oeste'} del norte"
            en = f"We measured every wall line on the map of this place. Most of them follow one grid. It points to {way_en}."
            es = f"Medimos todas las líneas de muro del mapa de este lugar. La mayoría sigue una misma cuadrícula. Apunta a {way_es}."
        elif (pat.get("right") or 0) >= .7:
            en = f"We measured every wall line on the map of this place. About {pat['right'] * 100:.0f} in 100 corners are square, but the walls do not all share one direction. Each building has its own."
            es = f"Medimos todas las líneas de muro del mapa de este lugar. Unas {pat['right'] * 100:.0f} de cada 100 esquinas son rectas, pero los muros no comparten una sola dirección. Cada edificio tiene la suya."
        else:
            en = "We measured every wall line on the map of this place. They point in many directions. The builders followed the shape of the ground more than a grid."
            es = "Medimos todas las líneas de muro del mapa de este lugar. Apuntan en muchas direcciones. Los constructores siguieron la forma del terreno más que una cuadrícula."
        stops.append(dict(name="Which way the walls point", at=[round(-r * .8, 1), round(r * .8, 1)], look=[0, 0, 3], up=6, en=en, es=es))
    return stops, [(n, c[0], c[1]) for _, n, c, *_ in picked]


def js(v):
    return json.dumps(v, ensure_ascii=False)


if __name__ == "__main__":
    pats = json.loads((ROOT / "data/site_patterns.json").read_text())
    made = json.loads((ROOT / "data/site_auto.json").read_text(encoding="utf-8")) if (ROOT / "data/site_auto.json").exists() else {}
    made = {k: v for k, v in made.items() if k in LOOK}
    for name, look in LOOK.items():
        if [a for a in sys.argv[1:] if a != "--tour"] and name not in sys.argv[1:]:   # `none` rewrites the list without building
            continue
        s = SITES[name]
        w = json.loads((ROOT / f"data/wire/{name}.json").read_text(encoding="utf-8"))
        half = int(min(look.get("half", 600), max(120, round(w["r"]))))
        if "--tour" in sys.argv and name in made and not look.get("c"):
            d = json.loads((ROOT / f"docs/visit/data/{name}.json").read_text(encoding="utf-8"))
            made[name]["stops"] = tour(name, s, d, pats.get(name))[0]
            continue
        h, *_ = site_model.build(name, tuple(look.get("c", w["c"])), (half, half), 1.5, src=s.get("src"), rampart=s.get("rampart", s.get("ruin", 3.0)), pyr=float(s.get("pyr", .3)), most=s.get("most", 40000))
        d = json.loads((ROOT / f"docs/visit/data/{name}.json").read_text(encoding="utf-8"))
        stops, key = tour(name, s, d, pats.get(name))
        span = float(h.max() - h.min())
        site_plan.sheet(name, dict(name=s["title"], where=s["where"], win=(-half + 5, half - 5, -half + 5, half - 5), contour=next(v for v in (1, 2, 5, 10, 20, 50) if span / v <= 30),
                                   cuts=[("A", "A'", (-half * .8, 0), (half * .8, 0)), ("B", "B'", (0, -half * .8), (0, half * .8))], key=key))
        made[name] = dict(name=s["title"], where=s["where"], img=f"auto/{name}.jpg", look=look, half=half, wall=s.get("wall", 1.2), stops=stops,
                          blurb="Built from the open map" + (f": {len(d['walls']):,} wall lines" if len(d["walls"]) > 1 else "") + (f", {len(d['stones']):,} standing stones" if d.get("stones") else "") + ", with a tour written from the map.")
        (ROOT / "data/site_auto.json").write_text(json.dumps(made, ensure_ascii=False, indent=1), encoding="utf-8")
    (ROOT / "data/site_auto.json").write_text(json.dumps(made, ensure_ascii=False, indent=1), encoding="utf-8")
    out = ["// Made by tools/site_auto.py from the open map. Do not edit by hand: change the tool and run it again.", "export const AUTO = {"]
    for name, m in made.items():
        lk = m["look"]
        flags = f"green: {js(bool(lk.get('green')))}, bare: {js(not lk.get('green'))}, " + ("sand: true, " if lk.get("sand") else "") + (f"stone: {lk['stone']}, " if lk.get("stone") else "")
        out.append(f"  '{name}': {{\n    name: {js(m['name'])}, where: {js(m['where'])}, img: '{m['img']}', sun: [.5, .62, .45], {flags}auto: true, wall: {min(m['wall'], 2.5)}, ruin: 1.2, big: 1.2, bird: [{round(m['half'] * .8)}, 110, {round(m['half'] * .8)}],")
        out.append(f"    blurb: {js(m['blurb'])},\n    stops: [")
        out.append(",\n".join(f"      {{ name: {js(st['name'])}, at: {js(st['at'])}, look: {js(st['look'])}, up: {st['up']},\n        en: {js(st['en'])},\n        es: {js(st['es'])} }}" for st in m["stops"]) + "]\n  },")
    out.append("};\n")
    OUT.write_text("\n".join(out), encoding="utf-8")
    print("places written:", ", ".join(made))
