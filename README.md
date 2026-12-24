# Stone Wall Patterns

An archive of ancient walls built from irregular fitted stones, such as Sacsayhuamán in Peru. It collects openly licensed photos, turns them into line drawings, and measures the patterns.

**Web page:** https://soylentaquamarine.github.io/stone-wall-patterns/

## What's here so far

| | |
|---|---|
| Photos catalogued | 1,785, all from Wikimedia Commons, at 10 places |
| Walls traced | 9 (Sacsayhuamán, Cusco, Easter Island, Delphi) |
| Stones outlined | 258 |
| Nub survey | 78 stones on the Inca Roca palace wall, Cusco |

First findings, all from small samples:

- **Nubs follow a builder's rule.** They sit low, and wide stones tend to have two. No left-to-right code was found.
- **Scoop marks differ by place.** Aswan's are evenly spaced, about 30 cm. Longyou's are chisel lines in bands of about 60 cm. No published size was found for Sacsayhuamán's.
- **Pictures in the stones** (paw, snake, duck, sun) are treated as cloud watching until they can be tested.

## Folders

- `data/catalog.json`: every photo found, with its author and licence
- `data/traces.json`: the marks and outlines for each traced wall
- `data/stones.csv`: one row of measurements per stone
- `data/nub_test.json`: results of the nub tests
- `docs/`: the web page, including `docs/drawings/` with a photo, line drawing (SVG) and measurements for each wall
- `photos/`: downloaded photos, credited in `photos/CREDITS.md`
- `tools/`: the programs

## Run it

You need Python 3 with `opencv-python` and `numpy`.

```
python tools/collect.py catalog       # look for new photos (slow on purpose)
python tools/collect.py download ID   # fetch one by its catalogue number
python tools/trace.py                 # make the drawings
python tools/analyze.py               # measure them
python tools/nub_code.py              # run the nub tests
python tools/build_site.py            # rebuild the web page
```

To add a wall, download its photo, add an entry to `data/traces.json`, name it in `tools/build_site.py`, then run the last four commands.

## Limits

- Stones were marked by eye by an AI model (Claude) from photos. Nobody has checked them at the sites.
- Photos aren't corrected for camera angle, and most have no scale.
- A photo's category on Commons doesn't prove what it shows.

## Photo licences

Each photo keeps its own licence, listed in `photos/CREDITS.md` and `data/catalog.json`. Line drawings are adapted from the photos and carry the same licence as the photo they came from.

## Still to do

- Trace more walls, including Ollantaytambo and the Italian ones at Alatri and Norba
- Survey nubs on a second wall, to see if the rule holds
- Find photos with a scale, so scoop marks can be measured
- Test whether animal shapes turn up more in Inca walls than Greek ones

## Changelog

- 2026-12-24 (America/New_York), Claude: created the project. Catalogued 1,785 photos, traced 9 walls, ran the nub tests, and built the web page.
