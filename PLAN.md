# Plan: where Stone Wall Patterns stands, and what to do next

Weekly review by ChatGPT, 27 December 2026. This describes the saved project. The work in `TODO.md` is proposed unless marked complete.

## 1. The short version

The most useful comparison is a small stone immediately above the big oval at Sacsayhuamán. Find it in two photographs. In one view it gets the orange flag for a possible connecting stone. In the other it misses the cutoff. That tells us how much the result depends on the photograph, tracing and surrounding stones.

Trust the measurements as records of particular views. The archive has 438 outlines. Matching produces 382 groups, with the true number of distinct stones still open. Check the matches, edges and repairs before interpreting construction methods.

The three visits chosen by the owner are built and linked. The maps are useful for orientation. Several model details are invented, the plans claim unsupported accuracy and the Stonehenge sheet miscounts uprights. Correct the terrain notices and the public claims first. Improve the ruins already here. No further place or time slider is recommended this week.

## 2. What we can trust so far, and what we can't

**Catalogue and credits.** The 3,294 Commons records include plans and prints. All 146 records with local file paths have files and credit entries. Of 97 empty author fields, three concern stored material (125031050, 105310 and 397264). The long Cusco view, 62992333, has a drawing photo and a catalogue credit but no stored-file path. Track the maker of each image separately from the publisher or uploader.

**Counts.** All 438 CSV rows match the stone records in 14 drawings. Of these outlines, 241 pass the photo-edge test and 26 have a small-stone flag. These include repeats. “Whole” means clear of the image boundary. Occlusion and tracing gaps remain possible. The explorer has 13 choices. The Delphi theatre’s 13 outlines count towards the archive and its nubs appear on the comparison page. The ten-row shape table also excludes short Cusco and views with fewer than six whole outlines, while retaining both overlapping Sacsayhuamán views.

**Overlap changes the result.** `tools/overlaps.py` aligns the Cusco photos by image detail and uses 11 hand pairs to align the Sacsayhuamán photos. It proposes 36 and 20 matches respectively from projected overlap. Subtracting these 56 from 438 assumes correct one-to-one matches. Missed matches, false matches and split outlines can move the answer in either direction.

Of 28 proposed pairs clear of both edges (21 Cusco, seven Sacsayhuamán), 22 agree on shape and 17 on side count. Both views leave 22 stones unflagged. Only four stones get the small-stone flag twice. The switches are short Cusco 42 versus long 102 and oval view 15 versus snake view 12. The block above the oval touches three larger neighbours in both drawings. Its relative area changes from 0.64 to 0.46 of the respective median. The oval itself has nine neighbours in both drawings and changes from eight simplified sides to six.

**Shape and small stones.** Nine views were outlined by hand and five grown by software from marks. The square-cut class requires a stone to fill at least 85% of its fitted rectangle and have at most five simplified sides. A flag requires a whole outline at most 0.60 of the median whole area after rounding and three neighbours each over 1.5 times its area. The readout now gives consistent size feedback. Check the 11 long Cusco flags for repairs. Vinapu has one whole stone. Perspective affects distant Coricancha stone 8 and the receding Ollantaytambo wall.

Contact counts use at least eight shared pixel edges before cleanup. Area and shape come from the largest surviving contour after smoothing. Long Cusco’s label image assigns pixel (3336, 675) to 109, yet its saved outline starts at y = 700. Stone 112 passes the edge test with zero recorded neighbours. Resolve these cases before using contacts to infer insertion order. Protzen’s block 18 argument depends on how the joints fit and allows another placement.

**Nubs.** The 78 Cusco boxes and 118 outlines share all 49 positions and clarity labels within rounding. This comparison tests boundary choices. Independent recognition of marks remains untested.

- Boxes give 38 of 42 measurable marks in the bottom quarter, including faint ones. The median is 15% up.
- Outlines give 11% median height at both Cusco (11 of 21 clear marks measured) and Ollantaytambo (17 of 19). Three clear Cusco marks lie outside their assigned vertical extent and seven lack usable edges. Horizontal fractions can still be clipped and unassigned marks skipped.
- In the Cusco boxes, five clear singles average 299 pixels wide and eight pairs 506. Including faint marks gives 21 singles averaging 354 and 14 pairs averaging 448. The corresponding one-sided shuffle frequencies are 0.63% and 1.75%. These describe width differences in one photograph. Shuffling within rows gives little evidence of an adjacent-count pattern.

At Didyma and the Delphi theatre the four clearly marked blocks per view each show one clear mark. Median heights are 0.43 and 0.48. The five usable horizontal positions span 0.28 to 0.56. The revised schematic plots those measurements. Coulton reports low bosses even at Didyma. The identity of the photographed blocks with examples in plates 89 and 136 is unresolved. At Ollantaytambo, debris supports finishing in place. Removal of nubs there and the proposed two crews remain open.

**Surface marks.** Engelbach’s Aswan trench averaged 75 cm wide. Vertical red divisions averaged 29.9 cm apart. He proposed two feet per worker, associated separate irregular red and black lines with depth and removed about 5 mm in an hour in his own trial. At Longyou one study reports bands 50–70 cm high without a sample count or measurement method. Another gives 500–600 mm between groove groups. Neither measures individual scoop width.

Protzen’s measured depressions are on rhyolite quarry blocks at Kachiqhata. The Sacsayhuamán zigzags are limestone. Sizes and causes of the photographed hollows there remain unknown. Cobo’s eyewitness account as quoted by Protzen concerns construction at Cusco Cathedral. Earth banks at Sacsayhuamán remain a proposal. The fortress article’s publication record establishes its citation only.

**Shared imagery.** The same stones can suggest a paw or a sun. For carved figures, separate gripping animals, standing between them and holding staffs. Possible Mesopotamian influence on the Egyptian knife, the origins of the Indus tiger scene and the uses of similar handled objects need separate evidence. Check object numbers, contexts and conflicting La Venta dates before treating likeness as a historical connection.

**Rebuilding.** All 14 saved label PNGs have the expected dimensions. They support the nub comparison. Recreating five traces and all twelve walk reliefs requires missing high-resolution inputs. Relief regeneration would also overwrite a manual Cusco repair. The site model needs SciPy. The plan generator also calls Node for Stonehenge. The saved HTML matched all six template substitutions before review edits in a read-only comparison that skipped image generation. The site checker and JavaScript syntax checks passed. A clean build and interactive tests remain outstanding.

## 3. Better analysis

**Set the tests first.** Keep these examples exploratory. Publish the sampling unit, planned sample size, exclusions, score and failure condition for each question. Sample independent wall groups, log rejections and keep targeted comparisons separate. Retain blank stones, damaged areas and missing measurements.

**Repeat marking.** Audit both overlaps and record ambiguous matches. Then independently mark three walls blind. Report splits, merges, intersection over union, nub detection and clarity separately. Set acceptance criteria before scoring. Estimate uncertainty by wall.

**Perspective and scale.** Start with Coricancha. Use surveyed control points in one plane or replace the photograph. A distant person cannot calibrate the masonry. Reserve depths for measured sections or calibrated 3D evidence.

**Shapes and connectors.** Compare angles, convexity and side counts at several tolerances. Match for course, size and available neighbours when testing junctions. Score possible repairs separately. A rule selecting small stones beside large ones cannot establish that builders deliberately locked joints.

**Nubs and scoops.** Compare similar block types, courses and finishing stages, including Segesta. Separate height from horizontal position. Test sequence detection on simulated examples. Record groove spacing, band height, width, depth and texture separately. Start with comparable quarry surfaces.

**Cloud watching and shared imagery.** Randomise unlabelled drawings with ordinary masonry and synthetic controls. Count independent agreement relative to the area or stones visible. For carved motifs, check dated intermediate examples and alternative local explanations.

## 4. Better 3D and the time slider

**The wall walk.** Twelve photo panels form an imagined route. The gateway now shows the same photograph on the reverse by rotating a copy. Didyma has four solid markers and two rings without deliberate extra relief on the doubtful marks. The spoken guide still generalises. On the large Ollantaytambo panel four blocks have a clear pair and one has a clear single.

**Whole-site visits.** The owner selected the following places on 24 December 2026. All three have working file references, previews and near and far grids of the expected sizes. OpenStreetMap gives selected footprints. A roughly 30 m Copernicus surface interpolated to 1 m with assumed terrace steps cannot supply measured wall heights. Preserve source IDs and flag model additions.

- Machu Picchu has eight stops, 189 exported wall lines and 107 building outlines, 93 tagged as ruins in the export. The hand-built Temple of the Sun curve crosses two sides of building 1436032059. The guide mentions a window and cave missing from the model. Some roofs follow a generic building tag and remain visible with added roofs off.
- Sacsayhuamán has six stops and 142 exported wall lines including three principal zigzags. The sheet selects 139. Three extend beyond the frame. I get 7,917 m after clipping the exported lines to the sheet bounds, against 7,989 m printed. Both lengths describe the model. Check which wall rings remain after the model skips the Muyuqmarka building and how far the mapped Qocha arcs extend.
- Pumapunku has four stops and 38 exported wall lines. Nine repeated H-blocks in a row, seven scattered copies, six arranged slabs and a whole doorway illustrate possibilities. The guide calls the doorway broken and asks for sockets the model lacks. Tie surviving fragments to a dated plan. Offer proposed assemblies separately.

Movement checks omit some low walls and loose blocks, and allow path crossings and drops. Test all stops, flights and landings. Label the sheets as model plans and remove unsupported metre tolerances. Correct the Copernicus adaptation notice and liability wording under article 6, cover redistribution and make the notice accessible from each entry point.

**Evidence labels.** Distinguish a photographed state, a documented event and a conjectural reconstruction. Give each material addition its own evidence status. A photograph of repairs supports that event without fixing every stone’s position.

**Stonehenge.** Ten states run from about 3000 BC to today. All have source lists. Petrie’s plan shows the pre-storm state. The 1902 journal explicitly dates that state to 30 December 1900. The outer sarsen circle uses regular spacing, some inner positions are reflected and the highlight identifies additions only. Rotating a collapsed card past 820 px can hide both the sources and the expansion button.

The present outer sarsen count of 17 standing stones and six lintels is supported. The plan’s 50 “uprights” include the Altar Stone, L127, 156 and three pieces of 160. The model shows nine upright bluestones in the circle and eight in the horseshoe. The laser report lists eight standing in the circle and six standing intact in the horseshoe. Reconcile broken stones and stumps by number. The model keeps the bluestones fixed from 1722 onward. English Heritage records six lifted in the 1958–59 work.

**Picture galleries.** Keep Stonehenge as the sole slider. The owner’s rule of 24 December 2026 requires plenty of pictures from different dates showing the changes. The Machu Picchu and Sacsayhuamán galleries now show all four views each. Garreaud 345 remains undated. The 1854 and 1877 prints, 1926 report and 1927 and 1929 magazines provide publication dates. Machu Picchu’s modern view is from 2011. Keep Ollantaytambo and the Osireion as pairs. Seek repeat views before proposing another timeline.

**Expansion.** The three owner choices are recorded as added. Eight leads wait in `data/site-candidates.md`. Ollantaytambo has the strongest case once its two walls are located. The Tiwanaku core needs its own evidence for surviving and reconstructed courses even though the extract covers it.

## 5. Automation (now running)

The shared arrangement calls for a weekly reviewer and a worker every three hours for each model family. The prompts and wrapper support both. The jobs README describes a different arrangement since 25 December. The log shows completed work, without establishing every active schedule. Confirm before revising operational documentation.

A person approves publication. The wrapper can continue on an older base after conflict, skips generation and checking when Python differs and can report build failures as warnings. Verify the final generated files and checks before publication. The static checker covers local references, selected assets and two README counters. It cannot verify external evidence or interactive behaviour.

## 6. Order of work

**Phase 0. Correct public claims.** Fix terrain notices, counts, plan labels, remaining guide claims and source visibility.

**Phase 1. Establish repeatability.** Audit matches and contact boundaries, then compare blind markings.

**Phase 2. Select and calibrate.** Register predictions, choose independent walls and check perspective.

**Phase 3. Re-run comparisons.** Publish disagreements, exclusions and negative results alongside findings.

**Phase 4. Improve exploration.** Reconcile footprints, ruins and conjecture. Test movement and performance on integrated graphics and a tablet.

**Phase 5. Time evidence.** Correct the Stonehenge inventory and restoration sequence. Collect matched views elsewhere.

**Phase 6. Automation.** Test data, credits, generated pages and failure handling together.

## 7. Questions for the owner

1. On a tablet, which stop or control makes it hardest to walk, read after rotation or return from flight?
2. Which scheduled jobs are active?
3. Should new scans allow commercial use?
4. Could you mark one wall blind when the tool is ready?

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

**Records from the 24 December review**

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

**Additional records checked or consulted on 27 December**

- DEM distribution and map licence — https://registry.opendata.aws/copernicus-dem/ and https://opendatacommons.org/licenses/odbl/1-0/
- Machu Picchu engineering, historical plan and expedition archive — https://api.mountainscholar.org/server/api/core/bitstreams/7d188961-f2f9-4241-9df1-b8c1845dcd4a/content and https://edspace.american.edu/justinjacobs/wp-content/uploads/sites/986/2021/04/8-Bingham-The-Discovery-of-Machu-PIcchu-1913.pdf#page=10 and https://ead-pdfs.library.yale.edu/4062.pdf#page=6
- Cusco nub wall, Coricancha and photographic survey guidance — https://commons.wikimedia.org/wiki/File:Muro_Inca_palacio_de_Inca_Roqa_ciudad_del_Cusco.jpg and https://commons.wikimedia.org/wiki/File:Inca_wall_1_-_Coricancha_Peru.jpg and https://historicengland.org.uk/images-books/publications/geospatial-survey-specifications-cultural-heritage/heag317-geospatial-survey-specifications-cultural-heritage/#page=32
- Protzen on quarry hollows, finishing and Cobo’s testimony — https://repositoriodigital.bnp.gob.pe/bnp/recursos/2/html/arquitectura-y-construccion-incas/203/ and https://repositoriodigital.bnp.gob.pe/bnp/recursos/2/html/arquitectura-y-construccion-incas/204/ and https://repositoriodigital.bnp.gob.pe/bnp/recursos/2/html/arquitectura-y-construccion-incas/222/ and https://repositoriodigital.bnp.gob.pe/bnp/recursos/2/html/arquitectura-y-construccion-incas/247/
- Protzen on handling and bar-shaped projections — https://repositoriodigital.bnp.gob.pe/bnp/recursos/2/html/arquitectura-y-construccion-incas/242/ and https://repositoriodigital.bnp.gob.pe/bnp/recursos/2/html/arquitectura-y-construccion-incas/243/ and https://repositoriodigital.bnp.gob.pe/bnp/recursos/2/html/arquitectura-y-construccion-incas/244/ and https://repositoriodigital.bnp.gob.pe/bnp/recursos/2/html/arquitectura-y-construccion-incas/245/
- Rowe’s interpretation and a modern suggestion about levering — https://peachv.org/images/GeoRest/IncaCultureSpanishConquest.pdf#page=73 and https://www.earthasweknowit.com/pages/inca_construction
- Ñawpa Pacha issue listing and Segesta archaeological park guide — https://www.tandfonline.com/toc/ynaw20/25/1 and https://www2.regione.sicilia.it/beniculturali/dirbenicult/musei/guidesegesta/TheArchaeologicalParkOfSegesta_A4.pdf#page=3
- Longyou quarry bands and groove groups — https://ygx.sxu.edu.cn/db/%E6%9C%9F%E5%88%8A/ahnykx/ahny2014/1415pdf/141597.pdf#page=2 and https://www.sciencedirect.com/science/article/pii/S1674775515300950
- Sacsayhuamán geology and wall photographs — https://app.ingemmet.gob.pe/biblioteca/pdf/CPG15-291.pdf#page=1 and https://commons.wikimedia.org/wiki/File:Saqsaywaman_wall.jpg and https://commons.wikimedia.org/wiki/File:Rock_Paw_%283834752520%29.jpg
- Gibbon expedition report, Squier book and archive — https://www.govinfo.gov/content/pkg/SERIALSET-00664_00_00-001-0036-0002/pdf/SERIALSET-00664_00_00-001-0036-0002.pdf#page=117 and https://upload.wikimedia.org/wikipedia/commons/5/50/Peru%3B_incidents_of_travel_and_exploration_in_the_land_of_the_Incas_%28IA_peruincidentsoft00squi%29.pdf#page=26 and https://siarchives.si.edu/history/featured-topics/latin-american-research/ephraim-george-squier
- Garreaud album, album index and photo listing — https://repositoriodigital.bnp.gob.pe/bnp/recursos/2/html/BD000707-republica-peruana-1900/ and https://memoriaperu.bnp.gob.pe/micrositio/fernando-garreaud and [Commons album index](https://commons.wikimedia.org/w/index.php?filefrom=N%C2%B0+199.+Casapalca%2C+M%C3%A1quina+que+recibe+el+mineral+en+polvo+y+lo+saca+hecho+ladrillo%2C+de+Backus+y+Johnstons.png&title=Category%3ARep%C3%BAblica_Peruana) and https://commons.wikimedia.org/wiki/Category%3ASacsayhuam%C3%A1n
- Ollantaytambo magazine issue, print and Osireion report — https://commons.wikimedia.org/wiki/Category:Ciudad_y_Campo_y_Caminos%2C_Issue_31 and https://commons.wikimedia.org/wiki/File:%28CCC_No._31%2C_1927%29_-_Gigantescas_Huellas_de_la_Civilizaci%C3%B3n_Incaica.png and https://commons.wikimedia.org/wiki/File:%D8%AE%D8%A8%D8%B1_%D8%B9%D9%86_%D8%A7%D9%83%D8%AA%D8%B4%D8%A7%D9%81_%D8%A3%D8%AB%D8%B1%D9%8A_%D8%A8%D8%A3%D8%A8%D9%8A%D8%AF%D9%88%D8%B3.jpg
- Louvre knife record, interpretation and Indus comparison — https://collections.louvre.fr/en/ark:/53355/cl010007467 and https://moodle.unifr.ch/pluginfile.php/1088833/mod_resource/content/1/ZIEGLER%20ET%20BOVOT%202001-compressed.pdf#page=85 and https://www.harappa.com/sites/default/files/pdf/Kenoyer%202010%20Master%20of%20Animals.pdf#page=19
- Sayburç excavation and Tiwanaku description — https://doi.org/10.15184/aqy.2022.125 and https://whc.unesco.org/en/list/567/
- Stonehenge chronology, stone types and Stukeley drawings — https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/timeline and https://www.english-heritage.org.uk/visit/places/stonehenge/things-to-do/stone-circle/stones-of-stonehenge/ and https://www.gutenberg.org/files/61567/61567-h/61567-h.htm
- Historic England collection history — https://historicengland.org.uk/research/results/reports/6212/AHistoryoftheNationalHeritageCollectionVolumeThree_Stonehenge
- Pre-storm plan, 1901 archive record and 1963 parliamentary answer — https://upload.wikimedia.org/wikipedia/commons/8/87/Journal_of_the_Royal_Institute_of_British_Architects_%28IA_journalofroyalin9190roya%29.pdf#page=151 and https://historicengland.org.uk/images-books/photos/item/CC86/00128 and https://hansard.parliament.uk/Commons/1963-05-07/debates/6cdfcba7-86f3-4e94-a66c-3f8eb0c317de/Stonehenge
- Laser report on outer sarsens, horseshoe, bluestone circle and fragments — https://historicengland.org.uk/research/results/reports/6075/StonehengeLaserScanArchaeologicalAnalysis#page=31 and https://historicengland.org.uk/research/results/reports/6075/StonehengeLaserScanArchaeologicalAnalysis#page=34 and https://historicengland.org.uk/research/results/reports/6075/StonehengeLaserScanArchaeologicalAnalysis#page=35 and https://historicengland.org.uk/research/results/reports/6075/StonehengeLaserScanArchaeologicalAnalysis#page=48 and https://historicengland.org.uk/research/results/reports/6075/StonehengeLaserScanArchaeologicalAnalysis#page=51
- Cosa plan and wall views — https://www.inlibra.com/document/download/pdf/uuid/363d4434-b9df-31cb-99b0-48a90a801723#page=6 and https://commons.wikimedia.org/wiki/Category:Walls_of_Cosa and https://commons.wikimedia.org/wiki/File%3ACosa%2C_mura_ciclopiche%2C_porta_detta_fiorentina_01.jpg and https://commons.wikimedia.org/wiki/File%3AMura_di_Cosa.jpg
- Hattusa general plan, rampart and gate — https://www.hethport.uni-wuerzburg.de/kbo/pdfs/Schwemer_KBo_71_1_3.pdf#page=23 and https://commons.wikimedia.org/wiki/Category:Yerkap%C4%B1 and https://commons.wikimedia.org/wiki/File%3AHattusa_Yerkapi_rampant.JPG and https://commons.wikimedia.org/wiki/File%3AHattusa2008.jpg
- Yerkapı tunnel, archive scan and experimental archaeology background — https://commons.wikimedia.org/wiki/File%3AHattusa_-_Corbelled_stonework_of_the_Yerkap%C4%B1_tunnel.jpg and https://commons.wikimedia.org/wiki/File%3ABogazk%C3%B6y_%28Hattusas_Turkey_1993%29_22_%287621735680%29.jpg and https://www.dainst.org/blogs/experimental-archaeology-research-strategy-with-a-wow-factor/386

## 9. Depth-first research extension — 27 December 2026 (ChatGPT)

- **Construction sequence.** Begin with the two views of the oval. Draw possible insertion directions over the joints. Test them against known repairs and synthetic walls. Identify what evidence would distinguish a patch, leveller and keystone.
- **Tool marks.** Compare quarry cuts, unfinished blocks and experimental trials at the same scale. Keep observations of finished faces separate.
- **Digital archaeology.** Pilot one calibrated overlapping-photo model or suitably licensed scan on an existing wall. Record accuracy, repeatability, terms and tablet cost before considering paid equipment.
- **Expansion shortlist.** Pursue Ollantaytambo wall identification and a Segesta boss comparison. Cosa and Yerkapı have published general plans and open images across years. Check wall coverage and restoration history before proposing visits.
- **Admission.** Recommend at most one new place per week when a clear question, mapped surviving fabric and independent references support an honest visit. Preserve ruins and record gaps. Review time evidence separately.
- **Handoff.** Use the shared queue. Regenerate affected pages, check credits and links and test both spoken versions before publication. Keep the owner’s approval step.
