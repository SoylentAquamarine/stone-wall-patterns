# Plan: where Stone Wall Patterns stands, and what to do next

Weekly review of 24 December 2026 by ChatGPT, following Claude’s review. This describes the current repository. The fixes in `TODO.md` are proposals until implemented and checked.

## 1. The short version

The photographs and drawings already let readers see something the totals conceal. At Sacsayhuamán the block immediately above the big oval earns a small-stone flag in the “snake” view and loses it in the close-up. The masonry stayed put. The photograph, boundaries and comparison group changed.

Treat the figures as measurements of views. The archive still counts some physical stones twice. Correct the labels now, match repeated stones before pooling results and obtain independent markings before making regional claims.

Two present-day site models now exist. Make them easy to find, show which features are estimated, credit the map and terrain sources properly and test the visits. No new site or time slider is approved this week.

## 2. What we can trust so far, and what we can't

**Catalogue and credits.** There are 3,294 Commons records, including photos, drawings and plans. All 146 records with stored files have matching files and credit entries. Of 97 blank author fields, three are in that set. A category, filename or publication year alone cannot establish location, maker or exposure date. The long Cusco view has a drawing photo and a catalogue credit but no download path in the catalogue.

**Counts.** The CSV has 438 outline rows across 14 views. They match the saved stone records. Excluding 57 outlines in the shorter Inca Roca view leaves 381, of which 204 clear the photo-edge test. “Whole” only means the outline clears that edge. Occlusion, cropping by the tracer and damage still matter. The 13 explorer choices include both Cusco views and omit the Delphi theatre, whose 13 stones are included in 381. The shape table also drops views with fewer than six whole stones.

**Overlap changes the result.** Compare `sacsayhuaman-01` stone 24 with `sacsayhuaman-03-snake` stone 25. The oval, pale scar, tapered neighbour to its left and surrounding joints match. The oval has nine recorded neighbours in both drawings but eight simplified sides in one and six in the other. Above it, stones 15 and 12 have relative areas 0.64 and 0.46. Only the latter passes the size cutoff. Neither discarding the wider view nor subtracting one block would resolve the full overlap. A reliable unique count is still unknown.

**Shape and small stones.** Nine views use hand polygons and five use software grown from marks. Shape depends on tracing, angle and simplification. The current rule calls a stone square-cut if it fills at least 85% of its fitted rectangle and has at most five sides. The Coricancha photo is strongly oblique. Perspective could explain the flag on distant stone 8. The large Ollantaytambo wall also recedes sharply.

There are 18 connector flags in seven views after the Cusco exclusion. Eleven are on the long wall, where repairs need checking. The rule uses at most 60% of median whole-stone area and at least three neighbours each over 1.5 times the stone’s area. The explorer can call such a stone average and small in the same response. Vinapu has just one whole stone, so it cannot supply a useful baseline. Protzen’s suggested keystones depend on joint geometry and laying sequence. He allowed alternative placement for block 18.

**Nubs.** The 78 Cusco boxes and 118 outlines use the same 49 mark positions to within rounding at half scale, including identical clear or faint labels. They can test how the choice of edge affects a result. Independent discovery of the marks remains untested.

- Boxes give 38 of 42 measurable marks in the bottom quarter, including faint marks. The median height is 15%.
- Outlines give median heights of 11% at Cusco (11 of 21 clear marks measured) and Ollantaytambo (17 of 19). Three clear Cusco marks fall outside their assigned vertical extent. Seven more lack a usable span. The code still clips horizontal fractions and can skip marks with no nearby label.
- Five single-mark stones average 299 pixels wide and eight pairs average 506 in the clear subset. Including faint marks gives 354 and 448 pixels. The one-sided shuffle frequencies are about 0.6% and 1.8%. The upper row has more marked stones, but wear and visibility could contribute. Shuffling within rows found no persuasive adjacent-count pattern.

Didyma and the Delphi theatre each have four clear marks on four marked blocks. Their reported median heights are 0.43 and 0.48. Only five across positions are measurable, ranging from 0.28 to 0.56. The centred diagram, Didyma alt text and spoken guide exaggerate the result. Coulton even lists low bosses at Didyma on page 6, note 27. Use these photos to frame a question about block type, survival and finishing.

**Surface marks.** Engelbach’s trench averaged 75 cm wide. Its regularly spaced vertical red lines averaged 29.9 cm apart. He proposed two feet per worker. His depth interpretation concerned a different set of irregular red and black lines. He removed about 5 mm in an hour by hand. A field study reports bands of slanted chisel marks about 50–70 cm high at Longyou. [Qiubin Yang and colleagues, p. 4820](https://ygx.sxu.edu.cn/db/%E6%9C%9F%E5%88%8A/ahnykx/ahny2014/1415pdf/141597.pdf#page=2). Neither the sizes nor the origins of the Peruvian pits and hollows are established by these photos.

**Shared imagery.** The paw and sun use the same outlines, a good demonstration of interpretation. The animal associations, the purpose of the handled objects and the claim that a motif spread need better sources. A repeated pose by itself cannot identify an object, date a route or demonstrate contact.

**Rebuilding.** Saved results can be read and checked. Five high-resolution traces require missing originals. The nub comparison and relief generator read ignored label arrays. Relief also requires sharp photos. Simplified outlines may change edge assignments if used as replacements. The site model needs SciPy as well as the dependencies in the README. Several illustration and preview steps lack build instructions.

## 3. Better analysis

**Set the tests first.** Record predictions and failure conditions before collecting new observations. Keep the current views as exploratory examples. Group overlapping photos by wall, draw from eligible groups, log rejections and separate targeted wall studies from the random sample. Retain blank stones, possible repairs and missing measurements explicitly.

**Repeat marking.** Compare the existing Cusco boundaries and use the Sacsayhuamán overlap to test sensitivity to viewpoint. Then independently mark three walls blind. Match stones before comparing outlines, report splits and merges, measure intersection over union and compare nub presence and clarity separately. Report uncertainty by wall. Set acceptance criteria before looking at scores.

**Perspective and scale.** Start with Coricancha. Use verified geometry in a common plane or change photographs. A person in the distance cannot calibrate the wall. Report physical sizes only with a defensible scale and depths only with section measurements or suitable 3D evidence.

**Shapes and connectors.** Compare angles, convexity and side counts at several tolerances. Check stability across views and tracing methods. Test the distribution of small stones at junctions against a within-wall comparison that preserves the available neighbours. Score repairs separately. Avoid using the defining rule itself as proof of a pattern.

**Nubs and scoops.** Compare like block types and courses, including Segesta. Separate height from horizontal position and show missing denominators. Check the sequence test on simulated patterns before interpreting silence. For tool marks, record spacing, width and surface texture separately. Compare quarry cuts with quarry cuts before extending the comparison to finished walls.

**Cloud watching and shared imagery.** Present unlabelled drawings in random order with matched comparison walls and synthetic controls. Count independent agreement on shapes per visible stone. For carved objects, keep inventory, pose, context and chronology together. Look for dated intermediate examples before proposing transmission.

## 4. Better 3D and the time slider

**The wall walk.** Twelve photograph-based panels sit along an imagined route. Terrace and street repeats face the right way, but the gateway uses a mirrored front for its back. Coricancha repeats four times. Didyma’s marker list and archive drawing now show four clear and two doubtful marks. The walk still draws six filled dots and raises both squares. Even a fresh run of the existing generator would add smaller bumps to faint marks. Handle those uncertain squares explicitly.

**Whole-site visits.** `docs/visit/` offers walking, condor and drone modes. Machu Picchu has eight stops and 189 exported wall lines. Sacsayhuamán has six stops and 139 lines, including three main zigzags. Both terrain file pairs match their declared grids. The home page lacks a visit link and both main card images are absent.

OpenStreetMap supplies footprints. Copernicus supplies a roughly 30 m surface model. Interpolating to a 1 m grid and adding assumed terrace steps cannot recover measured heights. Doors, masonry patterns, roof choices and landmark shapes include estimates. Add the GLO-30 adaptation and distribution notices. Check paths, sightlines and visible ruins against reference views. Ordinary wall strips currently bypass the building collision list. Test this on foot. Keep optional reconstruction clearly labelled and make a return to the ruins easy.

**Evidence labels.** Use “seen” for a photographed state or directly observed surviving feature, “documented” for plans, excavations and records, and “guessed” for additions. Distinguish each date’s evidence from uncertainty in individual shapes and positions. Show sources at the point of use.

**Stonehenge.** Ten states run from about 3000 BC to today. The 1911 Britannica article credits Flinders Petrie. The plate key explicitly describes 30 December 1900. That is the depicted state, separate from the survey date. Retain the date and label the plan evidence documented. The west trilithon fell in 1797 and was raised in 1958. The caption is fixed. Some stone positions use plan coordinates, others a regular circle or reflection. The highlight tracks added stones only. No stone carries that flag at any stop from 1722 onward, even where poses are approximate.

**Picture galleries.** The owner decided on 24 December 2026 that sliders need plenty of pictures from different dates. Require dated views that actually show the changes. Stonehenge has six historical and modern illustrations. Keep its sequence. Ollantaytambo and the Osireion already use pairs. Switch the two thin Peruvian sequences to visible galleries. Sacsayhuamán includes two illustrations and an undated photo. At Machu Picchu, 1929 is publication and “Today” is 2011. Evidence of activity around AD 1420–1532 cannot date a particular roof or wall. Gather comparable views without promising another slider.

**Expansion.** Seven places are on hold in `data/site-candidates.md`. Ollantaytambo is the strongest lead, pending identification of actual wall runs. The Bolivian extract covers both Pumapunku and the Tiwanaku core. Loose pieces and restored courses need separate treatment. Test one small licensed scan or overlapping-photo model before larger investments.

## 5. Automation (now running)

The repository describes two weekly reviewers and two workers, each worker scheduled every three hours. They share one queue, lock and scheduled-work pull request. A person decides what merges. The wrapper attempts page generation unless Python differs from main. A merge conflict can leave the job on an older base and a failed rebuild can leave stale pages. Check both before merging. The historical run records here do not establish future scheduling or deployment success.

## 6. Order of work

**Phase 0. Correct public claims.** Fix dates, counts, attribution, missing visit cards and excessive precision first. Reconcile the Didyma textures and gateway back.

**Phase 1. Establish repeatability.** Recover labels, match overlaps, compare blind markings and publish the uncertainty.

**Phase 2. Select and calibrate.** Record predictions, choose independent wall groups and check perspective and scale before expanding the sample.

**Phase 3. Re-run comparisons.** Publish negative and inconclusive findings alongside positive ones, with counts of unusable observations.

**Phase 4. Improve exploration.** Test both visits and the walk in a browser and on a tablet. Resolve barriers, navigation and rendering problems before increasing detail.

**Phase 5. Time evidence.** Finish Stonehenge sourcing. Reconsider another slider only when a substantial dated picture series supports it.

**Phase 6. Automation.** Test generated figures, credits, local assets and the scheduled merge and rebuild paths.

## 7. Questions for the owner

1. On a tablet, where is it hardest to walk, fly, read a caption or return to the ground?
2. Should future models allow commercial use? That affects which scans to consider.
3. Could you mark a wall independently once the marking page is ready?

## 8. Sources

Earlier references are retained for follow-up. Scan terms and hardware claims require a fresh check before use.

- Burger and others, "New AMS dates for Machu Picchu", *Antiquity* 2021 — https://doi.org/10.15184/aqy.2021.99 and https://archaeology.org/news/2021/08/05/210805-machu-picchu-date/
- English Heritage — https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/history/ and https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/history/conservation/ and https://www.english-heritage.org.uk/visit/inspire-me/blog/blog-posts/excavation-restoration-stonehenge-1950s-60s/
- Stone 58 and the west trilithon — https://www.stonesofstonehenge.org.uk/2015/01/stone-58.html
- Historic England — https://historicengland.org.uk/research/results/reports/7994/RestoringStonehenge1881-1939 and https://historicengland.org.uk/research/results/reports/6075/StonehengeLaserScan_ArchaeologicalAnalysis and scan size at https://physicstoday.aip.org/news/laser-scan-reveals-surface-details-of-stonehenge
- Sacsayhuamán — https://en.wikipedia.org/wiki/Sacsayhuam%C3%A1n and https://www.worldhistory.org/Sacsayhuaman/ and https://www.frommers.com/destinations/cusco/things-to-do/exploring-the-ruins/ and https://en.wikipedia.org/wiki/Muyuq_Marka
- Mar and Beltrán-Caballero, "El conjunto arqueológico de Saqsaywaman (Cusco): una aproximación a su arquitectura", *Revista Española de Antropología Americana* 44(1), 2014 (published 2015), pages 9 to 38 — https://doi.org/10.5209/rev_REAA.2014.v44.n1.47633 and https://revistas.ucm.es/index.php/REAA/article/view/47633
- Protzen 1987 citation (pages 155 to 175), as given by Smarthistory — https://smarthistory.org/?p=1627
- Open Heritage 3D and CyArk — https://openheritage3d.org/faq and https://openheritage3d.org/data and https://cyark.org/data-use-policy
- Sacsayhuamán scans and photos — https://fgribreau.com/en/research/3d-scans.html and https://gmv.cast.uark.edu/?p=1521 and https://3d.si.edu/object/3d/saqsaywaman-wall-segment:d4f0afeb-98ee-4f86-9218-8f47339ce576
- Historic England on Sketchfab — https://sketchfab.com/historicengland
- Brush — https://github.com/ArthurBrussee/brush and Spark at https://sparkjs.dev/ and https://github.com/sparkjsdev/spark
- Meshroom — https://meshroom-manual.readthedocs.io/en/latest/faq/needs-cuda/needs-cuda.html and https://github.com/alicevision/meshroom/wiki/Draft-Meshing
- COLMAP — https://colmap.github.io/faq.html and https://groups.google.com/g/colmap/c/fqvNYnglhx0
- Segment Anything 2.1 tiny — https://mixpeek.com/models/sam2-1-hiera-tiny
- Cloudflare — https://developers.cloudflare.com/workers/platform/limits/ and https://developers.cloudflare.com/changelog/2025-09-02-increased-static-asset-limits/ and https://developers.cloudflare.com/r2/pricing/
- Claude Code scheduled tasks — https://claude.com/blog/introducing-routines-in-claude-code and https://code.claude.com/docs/en/routines and https://code.claude.com/docs/en/web-scheduled-tasks
- Engelbach, *The Aswân Obelisk*, 1922, sections 12 to 14 (trench width, 29.9 cm spacing, red lines, 5 mm an hour) — https://gutenberg.org/files/59320/59320-h/59320-h.htm
- Longyou Caves — https://en.wikipedia.org/wiki/Longyou_Caves
- Didyma unfinished — https://penelope.uchicago.edu/encyclopaedia_romana/greece/paganism/didyma.html and Coulton, "Lifting in Early Greek Architecture", 1974 — https://www.cambridge.org/core/journals/journal-of-hellenic-studies/article/lifting-in-early-greek-architecture/83AECC23A4CFF572B9B01B204832F222
- Segesta unfinished — https://livius.org/articles/place/segesta/segesta-temple and https://dome.mit.edu/handle/1721.3/110506
- Gebel el-Arak knife — https://en.wikipedia.org/wiki/Gebel_el-Arak_Knife
- Protzen, “Inca Quarrying and Stonecutting”, 1985, pp. 180–182 — https://online.ucpress.edu/jsah/article/44/2/161/57823/Inca-Quarrying-and-Stonecutting and https://drmsh.com/PaleoBabble/Inca%20Quarrying%20and%20Stonecutting.pdf
- Protzen, fortress paper, pp. 155–175 — https://www.tandfonline.com/doi/abs/10.1179/naw.1987.25-27.1.004 and https://smarthistory.org/city-of-cusco/
- Coulton, pp. 4–6, especially note 27 — https://doi.org/10.2307/630416 and https://drmsh.com/PaleoBabble/LiftinginEarlyGreekArchitecture.pdf

**Records used for this review**

- Overlapping Sacsayhuamán views — https://commons.wikimedia.org/wiki/File:Sacsahuaman_masonry1.jpg and https://commons.wikimedia.org/wiki/File:Se_observa_una_figura_de_serpiente_configurada_con_las_rocas_del_muro.jpg
- Stonehenge plate and attribution — https://commons.wikimedia.org/wiki/File:EB1911_-_Stonehenge.png and https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Stonehenge
- Stonehenge 1958 photograph, Commons listing and file record — https://commons.wikimedia.org/wiki/Category:Stonehenge_in_the_1950s and https://commons.wikimedia.org/wiki/File:Stonehenge_1958_-_geograph.org.uk_-_3244004.jpg
- OpenStreetMap credit and data terms — https://www.openstreetmap.org/copyright
- Copernicus GLO-30 guidance and licence, article 6 — https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM and https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf
- Sacsayhuamán illustrated works and panorama — https://commons.wikimedia.org/wiki/File:FMIB_49785_North_view_of_the_remains_of_the_Inca%27s_fort%2C_Sacsahuaman_Cuzco.jpeg and https://commons.wikimedia.org/wiki/File:Sacsayhuam%C3%A1n_in_1877_by_Ephraim_George_Squier.jpg and https://commons.wikimedia.org/wiki/File:Sacsayhuaman_Panorama_30.05.08.jpg
- Machu Picchu clearing, magazine and modern view — https://commons.wikimedia.org/wiki/File:Machupicchu_hb10.jpg and https://commons.wikimedia.org/wiki/File%3A%28CCC_No._43%2C_1929%29_-_Machu-Picchu_%282%29.png and https://commons.wikimedia.org/wiki/File:View_of_the_temples_zone_and_agricultural_terraces_from_the_Astronomical_Observatory_at_Machu_Picchu%2C_Peru.jpg
- Ollantaytambo general plan, figure 2, and photographs — https://www.mdpi.com/2571-9408/1/2/27 and https://commons.wikimedia.org/wiki/File%3APeru_-_Sacred_Valley_%26_Incan_Ruins_239_-_Ollantaytambo_ruins_%288115060744%29.jpg and https://commons.wikimedia.org/wiki/File:Ruins_at_Ollantaytambo.jpg
- Tiwanaku map and survey — https://whc.unesco.org/en/documents/106870 and https://www.unesco.org/en/articles/secrets-tiwanaku-revealed-drone
- Tiwanaku photographs — https://commons.wikimedia.org/wiki/File:Tiwanaku_02.jpg and https://commons.wikimedia.org/wiki/File:Tiwanaku_putuni_wall.JPG
- Pumapunku fragments and photos — https://www.nature.com/articles/s40494-018-0231-0 and https://commons.wikimedia.org/wiki/File:Pumapunku_06.jpg and https://commons.wikimedia.org/wiki/File%3ABloques_l%C3%ADticos_del_complejo_arqueol%C3%B3gico_de_Puma_Punku%2C_Tiwanaku%2C_Bolivia.jpg
- Segesta steps and bosses — https://commons.wikimedia.org/wiki/File:Temple_at_Segesta_detail_seg6.jpg and https://commons.wikimedia.org/wiki/File:Ancones_in_Segesta%2C_seg7.jpg and https://commons.wikimedia.org/wiki/File:Segesta_BW_2012-10-10_17-15-12.JPG
- Alatri and Norba — https://commons.wikimedia.org/wiki/File:Alatri_-_Le_mura.jpg and https://commons.wikimedia.org/wiki/File:Norba_curtain_wall.jpg and https://commons.wikimedia.org/wiki/File:Mura_di_Norba_-_panoramio.jpg
- Osireion modern view and plan — https://commons.wikimedia.org/wiki/File:Osireion_02.JPG and https://commons.wikimedia.org/wiki/File:Plano_Osireion.jpg


## 9. Depth-first research extension — 24 December 2026 (ChatGPT)

Owner direction: develop new avenues but expand only occasionally. Current recorded baseline: 3,294 catalogue records, 14 traced views, 438 outlines, at most 382 distinct stones after known matches, three whole-site visits. These are repository-reported results, not independently rerun. Reconcile older plan statements with the Done list and PR #4 before further work.

- **Construction sequence:** model joints as a graph, test possible insertion directions and course sequences, compare with synthetic polygon walls and documented repairs. Do not infer function from shape alone.
- **Tool marks:** compare quarry marks, unfinished blocks and experimental archaeology; distinguish spacing, depth and width. Start with existing sites and published measurements.
- **Digital archaeology:** pilot one calibrated photogrammetry or licensed scan of an existing wall. Record uncertainty, rights, repeatability and tablet performance. Consider a reusable annotation/provenance toolkit inside this repo before spinning it out.
- **Expansion shortlist:** Ollantaytambo remains the strongest existing candidate; Segesta is a targeted boss comparison. Screen Cosa (Italy) and Hattusa/Yerkapı (Turkey) as future leads, not approved visits. Verify dating, fabric, sources and image rights. Compare against ordinary masonry controls rather than selecting only striking examples.
- **Admission gate:** finish corrections, reconcile the Pumapunku candidate status with the built visit, establish independent marking and perspective checks, and test the tablet experience. Admit at most one new site per review cycle, only if it answers a defined question and has adequate evidence. No new time slider without substantial dated imagery. No new repository or spending without owner approval.
- **Handoff:** keep the existing queue and shared PR workflow; owner merges. Before marking work verified, regenerate affected pages and check links, data and both language versions. Do not change schedules as part of this review.
