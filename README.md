# Stone Wall Patterns

An archive of ancient walls built from irregular fitted stones, such as Sacsayhuamán in Peru. It collects openly licensed photos, turns them into line drawings, and measures the patterns.

**Website:** https://stone-wall-patterns.stephen-pleasants.workers.dev/

## What's here so far

| | |
|---|---|
| Photos catalogued | 3,294 Wikimedia Commons records, including prints and plans. Some have no creator listed. |
| Walls traced | 14 photos of 12 stretches of wall, in Peru, Easter Island, Greece and Turkey |
| Imagined wall walk | [Explore 12 different photo panels](docs/walk/), with a guide who speaks English or Spanish and a line-drawing mode |
| Present-day visits in 3D | [Explore models of Machu Picchu, Sacsayhuamán and Pumapunku](docs/visit/), on foot with the guide or flying as a condor |
| Stonehenge through time | [Explore Stonehenge in 3D at ten dates](docs/time/) |
| Maps and plans of the models | [See all four plans](docs/visit/map.html). The three Andean plans include estimated ground profiles. |
| Whole-site galleries | [See five sites in dated pictures](docs/sites.html) |
| Nub survey | 78 stones on one Cusco wall, plus Ollantaytambo, Didyma and Delphi |

The explorer offers 13 of the 14 traced views. It skips the Delphi theatre retaining wall, which is used in the nub comparison. The walk also skips the short Inca Roca view in Cusco, leaving 12 different photo panels. [Trace summary](data/summary.json), [page builder](tools/build_site.py) and [walk panel list](docs/walk/tex/walls.json).

The shape table starts with the 13 explorer views. It leaves out the short Inca Roca view because it shows part of the long one. Each row needs at least six whole outlines, meaning outlines that clear the photo edges. The Sacsayhuamán paw view has three and the Vinapu close-up has one, leaving ten rows. [Table rule](tools/build_site.py) and [trace counts](data/summary.json).

First findings, all from small samples:

- **Nub positions in the photos we measured.** In the Cusco and Ollantaytambo photos, clear nubs typically sit about a tenth of the way up the block. In the Didyma photo, four of 20 traced blocks have one clear nub each, and two marks are uncertain. In the photo of the Delphi theatre wall, four blocks have one clear nub each. The median height of the clear nubs is 0.43 of the way up at Didyma and 0.48 at Delphi. The five clear nubs that could be measured across the blocks sit 0.28 to 0.56 of the way across. [Nub measurements](data/nub_sites.json) and [traced block counts](data/summary.json).
- **A sequence test on one Cusco wall.** The test checked whether a block's nub count helped predict the next block's count in the same row. Counts shuffled within each row showed at least as much of a link 81.5% of the time. [Saved sequence test](data/nub_test.json).
- **Scoop marks differ by place.** At Aswan, vertical red lines between the scoops averaged 29.9 cm apart. The trench averaged about 75 cm wide. Engelbach suggested that separate, irregular red and black lines helped workers check the depth. He proposed two ancient feet of trench per worker and removed about 5 mm in one hour in his own hand-pounding trial. [Engelbach, sections 12–14](https://gutenberg.org/files/59320/59320-h/59320-h.htm). At Longyou, a field study reports bands of slanted chisel marks about 50–70 cm high. [Qiubin Yang and colleagues, p. 4820](https://ygx.sxu.edu.cn/db/%E6%9C%9F%E5%88%8A/ahnykx/ahny2014/1415pdf/141597.pdf#page=2). No published size was found for Sacsayhuamán's.
- **Shared imagery.** Similar bag shapes can have different uses. Some figures grip two animals. Another faces forward between animals with its hands close to its body. The Tiwanaku figure holds two staffs. Details on the Gebel el-Arak knife suggest Mesopotamian influence in Egypt. Trade shows that Mesopotamia and the Indus Valley were in contact. Whether the Indus tiger scene was borrowed is still open. [École du Louvre handbook](https://moodle.unifr.ch/pluginfile.php/1088833/mod_resource/content/1/ZIEGLER%20ET%20BOVOT%202001-compressed.pdf#page=85), [Kenoyer’s comparison](https://www.harappa.com/sites/default/files/pdf/Kenoyer%202010%20Master%20of%20Animals.pdf#page=19), [Sayburç excavation report](https://doi.org/10.15184/aqy.2022.125) and [UNESCO’s Tiwanaku site description](https://whc.unesco.org/en/list/567/).
- **Pictures in the stones** (paw, snake, duck, sun) are treated as cloud watching until they can be tested.

## Folders

- [Catalogue](data/catalog.json) (`data/catalog.json`): records link to Wikimedia Commons and list rights information and any recorded creator. A `file` entry points to a downloaded copy in `photos/`.
- `data/traces.json`: the marks and outlines for each traced wall
- [Measurements](data/stones.csv) (`data/stones.csv`): one row per traced outline in a photo. The same stone can have rows in different views.
- `data/nub_test.json`, `data/nub_sites.json`: results of the nub tests
- `docs/`: the website, including the 3D walk (`docs/walk/`) and `docs/drawings/` with a photo, line drawing (SVG) and measurements for each wall
- `data/overlaps.json`: stones that appear in more than one photo
- `data/maps/`: map lines and land heights for the 3D sites, with their licences
- `data/site-candidates.md`: places considered for a 3D visit
- `docs/visit/`: the 3D visits, maps and plans of the models. `docs/time/`: Stonehenge through time
- `reports/`: weekly reviews and the run log. `tools/jobs/`: the scheduled jobs
- `photos/`: downloaded copies listed in the catalogue, with credits in `photos/CREDITS.md`
- `tools/`: the programs

## Run it

You can read the [saved measurements](data/stones.csv) and [nub comparison](data/nub_sites.json) in a fresh copy. The table lists which tools can use files already included. Run the commands from the project folder with Python 3.

| Command | Inputs in a fresh copy | Extra software |
|---|---|---|
| [`python tools/build_site.py`](tools/build_site.py) | Templates, saved data and drawings, and reduced photos listed in the catalogue. It also rewrites the photo credits. | `opencv-python`, `numpy` |
| [`python tools/check_site.py`](tools/check_site.py) | Saved pages, data and assets. | |
| [`python tools/analyze.py`](tools/analyze.py) | Saved `stones.json` files. | |
| [`python tools/nub_code.py`](tools/nub_code.py) | Marks recorded in the script. | `numpy` |
| [`python tools/nub_sites.py`](tools/nub_sites.py) | Saved `stones.json` and `labels.png` files. | `opencv-python`, `numpy` |
| [`python tools/overlaps.py`](tools/overlaps.py) | Saved drawings’ `photo.jpg` and `stones.json` files. | `opencv-python`, `numpy` |
| [`python tools/site_model.py`](tools/site_model.py) | Saved maps and land heights in `data/maps/`. | `opencv-python`, `numpy`, [SciPy](https://docs.scipy.org/doc/scipy/reference/sparse.linalg.html) |
| [`python tools/site_plan.py`](tools/site_plan.py) | Saved visit models in `docs/visit/data/` and the Stonehenge layout in `docs/time/stones.js`. | `matplotlib`, `numpy`, `scipy`, Node for the Stonehenge plan |
| [`python tools/trace.py`](tools/trace.py) | The nine views without a `width` setting use the reduced catalogue photos. The five views with `width` need the missing high-resolution photos listed below. Pass a wall name to trace just that view. | `opencv-python`, `numpy` |
| [`python tools/relief.py`](tools/relief.py) | The stone labels and trace settings are saved. Each of the 12 walk walls also needs its high-resolution photo. | `opencv-python`, `numpy` |
| [`python tools/collect.py catalog` or `python tools/collect.py download ID`](tools/collect.py) | Both use Wikimedia Commons. The download command uses the catalogue and saves reduced photos. | Internet access |

The five high-resolution tracing inputs are `62992333.jpg`, `55246633.jpg`, `6185257.jpg`, `98568279.jpg` and `94979655.jpg`. Relief needs the first four, plus `542355.jpg`, `34893411.jpg`, `32905727.jpg`, `132830980.jpg`, `30583225.jpg`, `8906113.jpg`, `8900454.jpg` and `2096661.jpg`. Both tools look for these files in `photos/hires/`, which is [excluded from the repository](.gitignore). The [trace settings](data/traces.json) give the photo number for each wall.

The ignore list also includes the old `labels.npy` files. The nub comparison and relief tools now read `labels.png` from `docs/drawings/`.

## Limits

- Stones were marked by eye by an AI model (Claude) from photos. Nobody has checked them at the sites.
- Photos aren't corrected for camera angle, and most have no scale.
- A photo's category on Commons doesn't prove what it shows.
- The Andean models use selected OpenStreetMap lines. We estimate terrain between points on the Copernicus height grid, add steps along wall lines and make details such as doorways and individual stones for the scenes. The Stonehenge plan shows the model's Today view. The sheets' accuracy claims are unsupported, and the Stonehenge upright tally needs checking. See the [model and plan sources](tools/sources.html#model-plans) and [download notices](docs/visit/map.html).

## Photo licences

The catalogue gives the rights information for each source. The website also credits the sources of adapted images, including resized photos and line drawings. Those credits use the Commons record even when it has no local `file` path. The long Inca Roca drawing in Cusco is one example. Its [Commons photo, 62992333](https://commons.wikimedia.org/wiki/File:Muro_Inca_palacio_de_Inca_Roqa_ciudad_del_Cusco.jpg), was traced from a separate high-resolution copy. The [tracing script](tools/trace.py) saved the resized photo and [line drawing](docs/drawings/cusco-05-long-wall/drawing.svg) under `docs/drawings/`.

## Still to do

See [TODO.md](TODO.md) and the reasons in [PLAN.md](PLAN.md).

## Changelog

- 2026-12-24 (America/New_York), Claude: created the project. Catalogued 1,785 photos, traced 9 walls, ran the nub tests, and built the web page.
- 2026-12-24 (America/New_York), Claude: added the 3D walk with a guide, five more traced walls, the nub comparison between Peru and Greece, and the page on handbags and big cats. Added Cloudflare settings (`wrangler.jsonc`).
- 2026-12-24 (America/New_York), Claude: hand-trimmed one stray corner in `docs/walk/tex/cusco-05-long-wall-h.png`. Running `relief.py` again will bring it back.
- 2026-12-24 (America/New_York), Claude: added `PLAN.md` (a review of the whole project), the 3D Stonehenge time slider (`docs/time/`), the page of whole sites in dated pictures, and a weekly scheduled job (`tools/jobs/`). Fixed mistakes the review found: one Cusco wall was counted twice, two doubtful marks at Didyma were counted as clear nubs, and the 3D walk mirrored some walls.
- 2026-12-24 (America/New_York), Claude: replaced the weekly job with two, a weekly review and a worker every three hours. Added a sources page and put the plan and to-do list on the website.
- 2026-12-24 (America/New_York), Claude: merged the first scheduled work, showed places with only two pictures side by side with no slider, and limited time sliders to places with plenty of dated pictures.
- 2026-12-24 (America/New_York), Claude: added 3D visits built from OpenStreetMap and Copernicus heights (`tools/site_model.py`, `docs/visit/`), a zoomable map and plans of the models (`tools/site_plan.py`), with walking, bird and drone modes. The guide now speaks English by default. Added ChatGPT to the scheduled jobs, with reports and a run log.
- 2026-12-24 (America/New_York), Claude: merged the first ChatGPT work. Counted stones that appear in two photos once, stored the stone labels, removed the last mirrored wall, redid the Didyma textures, made walls solid in the visits, added a condor at Stonehenge, a site check (`tools/check_site.py`) and `data/maps/README.md`.
