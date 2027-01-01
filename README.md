# Stone Wall Patterns

An archive of ancient walls built from irregular fitted stones, such as Sacsayhuamán in Peru. It collects openly licensed photos, turns them into line drawings, and measures the patterns.

**Website:** https://stone-wall-patterns.stephen-pleasants.workers.dev/

## What's here so far

| | |
|---|---|
| Photos catalogued | 3,294, all from Wikimedia Commons |
| Walls traced | 14 photos of 12 stretches of wall, in Peru, Easter Island, Greece and Turkey |
| 3D walk | 12 of those walls, with a guide who speaks English or Spanish and a line-drawing mode |
| Whole sites in 3D | Machu Picchu, Sacsayhuamán, Pumapunku, the centre of Tiwanaku, Mycenae and Giza, made by hand, plus 54 more built straight from the open map (`docs/visit/`), on foot with the guide, flying as a condor or circling by itself with Fly over |
| Time travel | Stonehenge in 3D at ten dates (`docs/time/`), and five whole sites in dated pictures |
| Nub survey | 78 stones on one Cusco wall, plus Ollantaytambo, Didyma and Delphi |

First findings, all from small samples:

- **Nubs differ by region.** On the Inca walls they sit about a tenth of the way up the stone and wide stones often have two. On the Greek walls there is one per block, about halfway up (0.43 at Didyma, 0.48 at Delphi). Across the block the 5 that can be placed range from 0.28 to 0.56. No code was found.
- **Scoop marks differ by place.** Aswan's are evenly spaced, about 30 cm. Longyou's are chisel lines in bands of about 60 cm (an unsourced Wikipedia figure). No published size was found for Sacsayhuamán's.
- **Handbags** in ancient carvings are probably unrelated objects. **The Master of Animals** (a person gripping two beasts) did spread across Egypt and western Asia.
- **Pictures in the stones** (paw, snake, duck, sun) are treated as cloud watching until they can be tested.

## Folders

- `data/catalog.json`: every photo found, with its author and licence
- `data/traces.json`: the marks and outlines for each traced wall
- `data/stones.csv`: one row of measurements per stone
- `data/nub_test.json`, `data/nub_sites.json`: results of the nub tests
- `docs/`: the website, including the 3D walk (`docs/walk/`) and `docs/drawings/` with a photo, line drawing (SVG) and measurements for each wall
- `data/overlaps.json`: stones that appear in more than one photo
- `data/maps/`: map lines and land heights for the 3D sites, with their licences
- `data/site-candidates.md`: places considered for a 3D visit
- `docs/visit/`: the whole-site visits, maps and plans. `docs/time/`: Stonehenge through time
- `reports/`: weekly reviews and the run log. `tools/jobs/`: the scheduled jobs
- `photos/`: downloaded photos, credited in `photos/CREDITS.md`
- `tools/`: the programs

## Run it

You need Python 3 with `opencv-python` and `numpy`. The site models and plans also need `scipy` and `matplotlib`, and the Stonehenge plan needs Node.

```
python tools/collect.py catalog       # look for new photos (slow on purpose)
python tools/collect.py download ID   # fetch one by its catalogue number
python tools/trace.py                 # make the drawings
python tools/analyze.py               # measure them
python tools/nub_code.py              # run the nub tests
python tools/nub_sites.py             # compare nubs between sites
python tools/overlaps.py              # link stones seen in two photos
python tools/relief.py                # make the 3D textures
python tools/fetch_map.py NAME LAT LON # fetch map lines and heights for a new site
python tools/site_model.py            # build the whole sites from data/maps
python tools/site_plan.py             # draw the measured plans
python tools/build_site.py            # rebuild the pages
python tools/check_site.py            # look for broken links and stale numbers
python tools/shot.py tiwanaku out/    # photograph a 3D site in a headless browser (needs playwright)
```

To add a wall, download its photo, add an entry to `data/traces.json`, name it in `tools/build_site.py`, then run the commands from `trace.py` down. Walls with a `width` setting, and the 3D textures, need a sharp copy of the photo in `photos/hires/` (not stored here).

## Limits

- Stones were marked by eye by an AI model (Claude) from photos. Nobody has checked them at the sites.
- Photos aren't corrected for camera angle, and most have no scale.
- A photo's category on Commons doesn't prove what it shows.

## Photo licences

Each photo keeps its own licence, listed in `photos/CREDITS.md` and `data/catalog.json`. Line drawings are adapted from the photos and carry the same licence as the photo they came from.

## Still to do

See [TODO.md](TODO.md) and the reasons in [PLAN.md](PLAN.md).

## Changelog

- 2026-12-24 (America/New_York), Claude: created the project. Catalogued 1,785 photos, traced 9 walls, ran the nub tests, and built the web page.
- 2026-12-24 (America/New_York), Claude: added the 3D walk with a guide, five more traced walls, the nub comparison between Peru and Greece, and the page on handbags and big cats. Added Cloudflare settings (`wrangler.jsonc`).
- 2026-12-24 (America/New_York), Claude: hand-trimmed one stray corner in `docs/walk/tex/cusco-05-long-wall-h.png`. Running `relief.py` again will bring it back.
- 2026-12-24 (America/New_York), Claude: added `PLAN.md` (a review of the whole project), the 3D Stonehenge time slider (`docs/time/`), the page of whole sites in dated pictures, and a weekly scheduled job (`tools/jobs/`). Fixed mistakes the review found: one Cusco wall was counted twice, two doubtful marks at Didyma were counted as clear nubs, and the 3D walk mirrored some walls.
- 2026-12-24 (America/New_York), Claude: replaced the weekly job with two, a weekly review and a worker every three hours. Added a sources page and put the plan and to-do list on the website.
- 2026-12-24 (America/New_York), Claude: merged the first scheduled work, showed places with only two pictures side by side with no slider, and limited time sliders to places with plenty of dated pictures.
- 2026-12-24 (America/New_York), Claude: added whole-site 3D visits built from OpenStreetMap and Copernicus heights (`tools/site_model.py`, `docs/visit/`), a zoomable map and a measured plan of each site (`tools/site_plan.py`), with walking, bird and drone modes. The guide now speaks English by default. Added ChatGPT to the scheduled jobs, with reports and a run log.
- 2026-12-24 (America/New_York), Claude: merged the first ChatGPT work. Counted stones that appear in two photos once, stored the stone labels, removed the last mirrored wall, redid the Didyma textures, made walls solid in the visits, added a condor at Stonehenge, a site check (`tools/check_site.py`) and `data/maps/README.md`.
- 2026-12-31 (America/New_York), Claude: added the centre of Tiwanaku as a 3D visit: the Kalasasaya with its pillars, stairs and gate, the sunken temple with its stone heads, the Gate of the Sun, three statues and Akapana as a seven-step pyramid. Added `tools/shot.py`, which photographs a visit in a headless browser, and let `site_model.py` and `site_plan.py` build one named place.
- 2026-12-31 (America/New_York), Claude: made the map page a world map of every place in the project (`docs/visit/world.js`). Added `tools/fetch_map.py`, which fetches OpenStreetMap lines and Copernicus heights for any place, and fetched 15 candidate sites. Added Mycenae as a 3D visit, with its thick walls, the Lion Gate, Grave Circle A and three burial mounds.
- 2026-12-31 (America/New_York), Claude: added a wireframe mode to every 3D visit (the Wireframe button, or the F key): the land becomes a survey grid with height lines, walls show the joints between their stones, and everything else shows its bare mesh.
- 2026-12-31 (America/New_York), Claude: added `tools/site_wire.py`, which draws whole sites as seamless line drawings (32 have enough mapped to show) (a plan and a hidden-line wireframe each, in `docs/wire`) from OpenStreetMap lines and Copernicus heights, and `tools/site_patterns.py`, which measures the shared wall direction, right-angle corners and stone spacing at each site and builds the new page `docs/wires.html`. Map data for 31 more sites is in `data/maps`.
- 2026-12-31 (America/New_York), Claude: added Giza as a 3D visit: the three great pyramids and nine small ones built into the ground from their mapped outlines and heights, 438 tombs as solid blocks, a block-shaped Sphinx, desert sand, seven guide stops, and a measured plan. `tools/site_model.py` now removes the blurred pyramid hills from the satellite heights first. Added `tools/site_photos.py`, which gathers openly licensed photos and plans of each site from Wikimedia Commons.
- 2027-01-01 (America/New_York), Claude: added 54 walkable 3D worlds built straight from the open map (`tools/site_auto.py`), from Teotihuacan and Karnak to Petra, Pompeii and Himeji, each with a guided tour written from the map and a measured plan. Added a Fly over button that circles any site by itself. Fetched map data for 49 more places, drew 32 of them as line drawings and measured their wall directions, and added photos and plans with credits from Wikimedia Commons (`tools/site_photos.py`). Places with too little on the map were left out.
- 2027-01-01 (America/New_York), Claude: gave Wayra, the guide, a more ordinary look: short hair, a calmer face, a shirt with an open woven waistcoat, and a shoulder bag. Added the remaining photos and plans for the new line drawings.
