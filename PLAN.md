# Plan: where Stone Wall Patterns stands, and what to do next

Weekly review of 24 December 2026, by Claude. I read the code, the data files, every page template, both 3D pages, and looked closely at ten images: six line-drawing overlays, the nub map, two 3D screenshots and one old Stonehenge photo. Only this file and `TODO.md` were changed.

## 1. The short version

The first round of fixes is in. The Cusco wall is counted once, the doubtful Didyma marks are downgraded, the 3D walk no longer mirrors walls, and Stonehenge has a time slider with ten dates. Protzen's keystones and Engelbach's Aswan figures, including "about 5 mm an hour", are now checked against the original texts.

The main weakness hasn't changed: one AI marked everything once, from photos picked by eye, with no scale or angle correction. This review also found five new problems, all fixable:

- The 3D walk still shows the two downgraded Didyma marks as clear nubs.
- The Coricancha photo is taken at a steep angle. Its one "small connecting stone" is very likely just a distant stone shrunk by perspective, and the walk repeats this skewed wall four times.
- The nub comparison between sites can't be re-run from the repository, because it needs files that aren't stored there.
- The Greek nubs are about halfway up their blocks, but the data doesn't show that they sit "in the middle" across them.
- A caption on the whole-sites page names the wrong Stonehenge trilithon.

Next, the worker fixes the wording and data errors and gathers dated evidence for Sacsayhuamán and Machu Picchu. A full session then makes the measurements repeatable, starts the re-marking check and builds the next time slider.

## 2. What we can trust so far, and what we can't

**The catalogue.** `data/catalog.json` lists 3,294 Commons photos with credits, and 146 are downloaded. A Commons category proves nothing about what a photo shows. 97 entries have no author. Three of those are downloaded, including the 1877 Squier view on the sites page, which is credited to "unknown author" although its file name names Squier.

**The line drawings.** There are 14 photos of 13 walls. Nine were outlined by hand (`polygons` in `data/traces.json`). Software traced the other five from the AI's marks: the Sacsayhuamán "duck", the two Inca Roca photos, the Coricancha and Delphi. The home page and `tools/trace.py` now say this correctly. The software outlines I looked at follow the joints well. One hand outline at the Delphi theatre may join two blocks: the row from about y 470 to 540 seems to have a joint near x 500. Nobody has measured how accurate any outline is.

**Counting.** The second Cusco photo is left out of the totals and the shape table. The home page reports 13 walls and 381 stones, which matches the data.

**Camera angle.** In the Coricancha photo (Commons 8906113) the courses run steeply towards the left. Stone 8, flagged as a small connecting stone at 0.44 of the typical size, is one of the far stones, yet the stone explorer shows it as a finding, and the shape table uses the uncorrected shapes. The other photos I checked look roughly face-on, but none is corrected.

**Square or irregular.** The two cut-offs (five sides or fewer, 85% of the box) are arbitrary, and hand outlines have fewer corners than software ones. The page now says so. That's acceptable for a first look.

**Small connecting stones.** The rule flags 18 stones on 7 walls, leaving out the second Cusco photo. Eleven of the 81 whole stones on the Cusco long wall are flagged. Its bottom right has small cobbles that look like later patching, the "repair" explanation the page warns about; whether any flagged stone is among them needs a look. The Vinapu caveat is on the page. Protzen does describe wedge-shaped keystones at Sacsayhuamán (pages 180 to 182).

**Inca nubs.** The strongest result is that nubs sit low: 38 of 42 measurable marks are in the bottom quarter of their stone (by-eye boxes in `tools/nub_code.py`). The traced outlines give a typical height of 11% for clear nubs at both Cusco and Ollantaytambo (`data/nub_sites.json`). The two figures (0.15 and 0.11) use different marks and different stone edges. Both are fair, but the site should say why they differ. Marks that miss their outline are now reported, not forced to zero: three clear ones at Cusco.

"Wide stones get two" rests on 13 stones with clear nubs: those with a pair are 1.7 times as wide (chance 0.6%). With faint marks it is 35 stones, 1.3 times, chance 1.8%. In the nub map (`docs/img/nubwall.jpg`) several blue "faint" marks look as prominent as red "clear" ones, so the split itself is uncertain. "More nubs on the upper row" could be wear at street level, and the page doesn't say so.

The same Cusco wall has two separate markings: 78 by-eye boxes in `tools/nub_code.py` and 118 traced outlines. Comparing them is a free first check on consistency.

**Greek nubs.** I looked again at the Didyma overlay. The downgrade is right: one mark is plainly an incised square, and the four remaining marks are real projecting lumps. Delphi also has four clear nubs. Typical heights are 0.43 and 0.48, so "about halfway up" holds. Across the block, only 5 of the 8 clear Greek nubs can be placed, because the other blocks run off the photo. Those five range from 0.28 to 0.56. So "near the middle" across, and the diagram on the nubs page placing the nub at exactly 50%, go further than the data. The page now notes that Didyma and Segesta were left unfinished.

**Didyma in the walk.** `docs/walk/tex/walls.json` still lists all six Didyma marks as clear, including the two downgraded ones (at 0.4967, 0.152 and 0.53, 0.8175). The Didyma textures also raise them as lumps.

**The code test.** Unchanged. "We found no message" is fair. "There is none" would not be.

**Scoop marks.** Engelbach is now confirmed in his own words (sections 12 to 14). The trench averages 75 cm wide. The red lines between the cuts average 29.9 cm apart, which he read as feet, with each man working a double foot. His own trial removed about 5 mm in an hour. But he calls the red lines guides for measuring depth, so the page's "red lines marked out each worker's share" goes slightly beyond him. The Longyou figure of 60 cm still rests only on a Wikipedia sentence marked "citation needed". Sacsayhuamán still has no measurements.

**Weak sources.** Nub handling, the "dents at the base" and Cobo on piled earth come from one hobby website (Earth As We Know It), the "three worlds" from travel sites, the handbags from Ancient Origins. Two key papers link to copies on a personal website (drmsh.com), not the publishers. Protzen's 1987 paper is cited from its title alone; Smarthistory gives its pages as 155 to 175.

**Cloud watching and shared imagery** are honestly labelled. Museum records for the pictured objects still haven't been collected.

**The 3D walk.** There are no mirror copies now, and the start screen says some walls repeat. The home page caption doesn't. Depth is estimated, as the captions say. The skewed Coricancha wall, repeated four times, hurts realism. Nobody has timed the walk on a tablet.

**The Stonehenge time slider.** Ten dated states, 3000 BC to today, with stones placed from the 1911 Britannica plan (Commons 130078965), a label for how each state is known, and a switch that lights up the guesswork. The events I checked agree with English Heritage: the west trilithon (stones 57 and 58, lintel 158) fell in January 1797 and was put back in 1958. Gaps: no sources shown per state; nobody has checked who surveyed the plan or whether it records 30 December 1900; 1900 is labelled "seen" though it comes from a plan. The sites page says its 1958 photo shows "the year the great trilithon was lifted back up", but the Great Trilithon is stones 55 and 56, and 55 still lies where it fell.

**Rebuilding.** Git ignores `labels.npy`, and the five walls traced at high resolution need `photos/hires/`, which isn't stored. All four sites in `tools/nub_sites.py` use those walls, so it and `tools/relief.py` can only run on the original computer. No tool makes `docs/img/nubwall.jpg`, `walk.jpg` or `time.jpg`, and `nubs.jpg` is only made if it's missing.

## 3. Better analysis

**Three ground rules.** Write each prediction down before measuring, including what would sink it. A first draft goes in `data/predictions.md`. Draw photos by lot from the catalogue, then reject only by stated rules and log every rejection. Record every stone, including blanks.

**Repeat-marking check.** First compare the two existing Cusco markings. Then re-mark three walls blind, once in a fresh AI session and once by a person. For outlines, measure overlap and count stones one marker split and the other didn't. For nubs, measure agreement beyond chance (Cohen's kappa), separately for "is there a nub" and "clear or faint". Set pass marks in advance (say 85% overlap, 0.7 agreement) and show error bars if they fail. Two AI sessions agreeing shows consistency, not truth.

**Perspective and scale.** Mark four points that should form a rectangle and OpenCV can flatten the photo (a "homography"). Do the Coricancha first, then the Cusco long wall. For scale, find photos with a person or a measured object, and test at Aswan first: it should give about 30 cm for the scoop spacing.

**On an 8 GB laptop without a graphics card**, the OpenCV tools run. Segment Anything 2.1 "tiny" (click an object to outline it) reportedly runs on a CPU, slowly; time it first. Meshroom and COLMAP need an NVIDIA card for their detailed steps.

**Stones.** Replace the yes/no label with corner angles, corners at a fixed tolerance, and convexity, on at least 100 whole stones per site from three or more photos. A difference counts only if it beats the spread between photos of one site.

**Keystones.** Test whether small stones sit where three or more big ones meet more often than chance, against the same stones shuffled within their wall (about 300 stones over six walls). If small stones turn up equally often anywhere, or mainly in patched areas, the idea fails.

**Nubs.** Log at least 300 Inca stones from four sites and 100 Greek blocks from four, including Segesta, chosen at random. With 100 nubbed stones per region, a share like "two per stone" is known to within about 10 percentage points. If random Inca walls show single central nubs as often as low pairs, the regional rule fails. Before testing for a code, plant a fake code in made-up data. If the test can't find the fake, its silence means nothing.

**Scoop marks.** With scale, measure the width, depth and spacing of at least 30 hollows per site. Pounding leaves round bowls, and chisels leave straight lines. If the Sacsayhuamán hollows show straight tool lines, the pounding idea fails. Mud can't be tested from photos, so look for published reports of clay or plaster traces.

**Cloud watching.** Show 20 unlabelled drawings (Inca, Greek and computer-made walls) to at least five people or fresh AI sessions. If Inca walls don't produce more named shapes per 100 stones than both others, the shapes come from our eyes.

**Shared imagery.** For each example, record the place, date, museum record and pose. Count a link only where dated examples form a chain along known trade routes. For the Andes, that would take evidence of contact, and no source offers any.

## 4. Better 3D and the time slider

**Options, cheapest first:**

1. **Fix what's there.** Correct the Didyma marks, replace or flatten the Coricancha photo, and say on the home page that walls repeat.
2. **Photogrammetry** (3D built from 30 to 100 overlapping photos of one wall). Commons may hold enough for the busiest walls. The detailed step needs a rented NVIDIA card.
3. **Gaussian splats** (3D made of millions of soft coloured blobs, very lifelike). Training needs a graphics card, and Brush widens which ones work. Spark (free, MIT licence) shows splats in three.js 180 or later, and the walk uses 188. Cloudflare caps each hosted file at 25 MiB, so large splats belong in Cloudflare R2, which has 10 GB free each month and no download fees.
4. **Existing scans**, mostly non-commercial. Open Heritage 3D has four Peruvian sites but not Sacsayhuamán. For Sacsayhuamán there are iPhone LiDAR scans (CC BY-NC-SA 4.0), a 2009 University of Arkansas photo set (non-commercial) and a Smithsonian wall model (licence unchecked). Stonehenge's 2011 laser scan is about 850 GB, with no download licence found. Machu Picchu licences are unchecked.

**The time slider.** Each state gets one of three labels, matching what the Stonehenge page already does:

- **Seen**: standing today, or photographed at that date. Full colour.
- **Documented**: from plans, excavation records, written accounts or dated samples. Solid line drawing.
- **Guessed**: filled in, with the reason given. Faint and dotted.

Every state should list its sources. Ruins are the anchor: today is the best-known state, moving back adds what the records say was removed, and nothing is invented going forward.

**Stonehenge: built.** To finish it, add sources to each state, name who surveyed the 1911 plan, and relabel 1900 as documented unless a photograph supports it.

**Sacsayhuamán: next, with the weakest evidence.** Building began in the mid-1400s; after the 1536 siege the Spanish quarried it for Cusco. Valcárcel's 1934 dig uncovered tower foundations (sources disagree on how many). A new lead is Mar and Beltrán-Caballero (2015), an architectural study of the Muyuq Marka sector. The terraces will be seen and the tower bases documented, but most of what stood above them will be guessed. The worker gathers dated evidence and public-domain plans first; a full session builds.

**Machu Picchu: better evidence.** Dated burials show use from about AD 1420 to 1530. Photos from 1911 and 1912 show the site as it was found and first cleared, and most walls still stand, so most of the layout counts as seen and the roofs as guessed. It could be quicker to build than Sacsayhuamán.

## 5. Automation (now running)

Two jobs run on the owner's computer: this weekly review, and a worker every three hours that does the top item in `TODO.md` (see `tools/jobs/`). Both add to one pull request, and nothing goes live until a person merges it. This is the first review. `TODO.md` didn't exist before it, so the worker hasn't done anything yet.

Things to watch:

- The worker can't see pages or images, so visual mistakes will only be caught here each week, or by the owner.
- If the worker changes a `.py` file, the script stops rebuilding the pages until someone merges. So the worker's list avoids Python and leaves code to full sessions; small JavaScript edits in `docs/walk/` and `docs/time/` are fine.
- `tools/jobs/brief.md` is left over from the first job and points to a missing `done.md`. The script doesn't use it.
- A plain script that checks page figures against the data on every push still doesn't exist.

## 6. Order of work

**Phase 0: Fix known errors.** Mostly done. Still open: the Didyma marks in the walk, the Coricancha angle, tools for the three hand-made images, and making `tools/nub_sites.py` run from the repository.

**Phase 1: Measure marking error.** Not started. Step one costs nothing: compare the two Cusco markings. Then re-mark three walls, save the scores, and show error bars. *Owner: mark one wall once a simple marking page exists.*

**Phase 2: Random sample, perspective and scale.** Not started. Done when predictions are written, 60 photos are drawn by lot with rejections logged, five walls are flattened, three have a scale, and Aswan comes out within 10% of 29.9 cm.

**Phase 3: Re-run the tests.** Done when every strand has a result, even a "no".

**Phase 4: 3D upgrade.** Done when load time and smoothness are recorded on a real tablet and one wall exists as a splat or photogrammetry model. *Owner: test on the tablet; decide on renting a graphics card.*

**Phase 5: Time slider.** Stonehenge is built with ten states; it still needs sources for each state. Sacsayhuamán and Machu Picchu are next, each done when it has at least five dated, labelled and sourced states. *Owner: choose which comes first.*

**Phase 6: Automation and domain.** The jobs are running. Still to do: the number check, and a domain if wanted.

## 7. Questions for the owner

1. Sacsayhuamán's upper buildings are gone, so above the terraces its slider will be mostly "guessed". Should it still come first, or should Machu Picchu go first, where most walls survive?
2. Will the site stay strictly non-commercial? That decides which existing scans can be used.
3. Could you test the walk and the time slider on your tablet, and later mark one wall?
4. Is renting a graphics card for a few hours acceptable?
5. Could you delete `tools/jobs/brief.md` and merge the pull request about weekly, so fixes go live?

## 8. Sources

Checked for this plan:

- Burger and others, "New AMS dates for Machu Picchu", *Antiquity* 2021: https://doi.org/10.15184/aqy.2021.99 ; https://archaeology.org/news/2021/08/05/210805-machu-picchu-date/
- English Heritage: https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/history/ ; https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/history/conservation/ ; https://www.english-heritage.org.uk/visit/inspire-me/blog/blog-posts/excavation-restoration-stonehenge-1950s-60s/
- Stone 58 and the west trilithon: https://www.stonesofstonehenge.org.uk/2015/01/stone-58.html
- Historic England: https://historicengland.org.uk/research/results/reports/7994/RestoringStonehenge1881-1939 ; https://historicengland.org.uk/research/results/reports/6075/StonehengeLaserScan_ArchaeologicalAnalysis ; scan size: https://physicstoday.aip.org/news/laser-scan-reveals-surface-details-of-stonehenge
- Sacsayhuamán: https://en.wikipedia.org/wiki/Sacsayhuam%C3%A1n ; https://www.worldhistory.org/Sacsayhuaman/ ; https://www.frommers.com/destinations/cusco/things-to-do/exploring-the-ruins/ ; https://en.wikipedia.org/wiki/Muyuq_Marka
- Mar and Beltrán-Caballero, "El conjunto arqueológico de Saqsaywaman (Cusco): una aproximación a su arquitectura", *Revista Española de Antropología Americana* 44(1), 2014 (published 2015), pages 9 to 38: https://doi.org/10.5209/rev_REAA.2014.v44.n1.47633 ; https://revistas.ucm.es/index.php/REAA/article/view/47633
- Protzen 1987 citation (pages 155 to 175), as given by Smarthistory: https://smarthistory.org/?p=1627
- Open Heritage 3D and CyArk: https://openheritage3d.org/faq ; https://openheritage3d.org/data ; https://cyark.org/data-use-policy
- Sacsayhuamán scans and photos: https://fgribreau.com/en/research/3d-scans.html ; https://gmv.cast.uark.edu/?p=1521 ; https://3d.si.edu/object/3d/saqsaywaman-wall-segment:d4f0afeb-98ee-4f86-9218-8f47339ce576
- Historic England on Sketchfab: https://sketchfab.com/historicengland
- Brush: https://github.com/ArthurBrussee/brush ; Spark: https://sparkjs.dev/ and https://github.com/sparkjsdev/spark
- Meshroom: https://meshroom-manual.readthedocs.io/en/latest/faq/needs-cuda/needs-cuda.html ; https://github.com/alicevision/meshroom/wiki/Draft-Meshing
- COLMAP: https://colmap.github.io/faq.html ; https://groups.google.com/g/colmap/c/fqvNYnglhx0
- Segment Anything 2.1 tiny: https://mixpeek.com/models/sam2-1-hiera-tiny
- Cloudflare: https://developers.cloudflare.com/workers/platform/limits/ ; https://developers.cloudflare.com/changelog/2025-09-02-increased-static-asset-limits/ ; https://developers.cloudflare.com/r2/pricing/
- Claude Code scheduled tasks: https://claude.com/blog/introducing-routines-in-claude-code ; https://code.claude.com/docs/en/routines ; https://code.claude.com/docs/en/web-scheduled-tasks
- Engelbach, *The Aswân Obelisk*, 1922, sections 12 to 14 (trench width, 29.9 cm spacing, red lines, 5 mm an hour): https://gutenberg.org/files/59320/59320-h/59320-h.htm
- Longyou Caves: https://en.wikipedia.org/wiki/Longyou_Caves
- Didyma unfinished: https://penelope.uchicago.edu/encyclopaedia_romana/greece/paganism/didyma.html ; Coulton, "Lifting in Early Greek Architecture", 1974: https://www.cambridge.org/core/journals/journal-of-hellenic-studies/article/lifting-in-early-greek-architecture/83AECC23A4CFF572B9B01B204832F222
- Segesta unfinished: https://livius.org/articles/place/segesta/segesta-temple ; https://dome.mit.edu/handle/1721.3/110506
- Gebel el-Arak knife: https://en.wikipedia.org/wiki/Gebel_el-Arak_Knife
- Protzen, "Inca Quarrying and Stonecutting", 1985, keystones on pages 180 to 182 (read through a copy at https://drmsh.com/PaleoBabble/Inca%20Quarrying%20and%20Stonecutting.pdf ; the publisher's page should replace it on the site)

Could not check: the full text of Mar and Beltrán-Caballero (the PDF would not open as text); the Stonehenge scan licence; who surveyed the 1911 Britannica plan; Segment Anything's speed on a CPU; Brush on built-in laptop graphics.
