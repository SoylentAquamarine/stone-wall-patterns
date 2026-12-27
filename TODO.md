# To do

Shared queue, reviewed 24 December 2026. Take the first open worker item. Edit templates in `tools/` for generated pages and edit the three 3D folders directly. Link new public claims beside the text and in `tools/sources.html`. Record an unresolved source as unknown. The first items return incomplete work from the review.

## For the worker

- [ ] **Audit the three handled objects.** Create `data/motifs.md` with records for Commons 157762619, 96186711 and 63083182. Include repository, inventory ID, find context, date, visible features, proposed use and a museum or excavation link. Done when each field is sourced or explicitly unresolved, including the conflicting La Venta date ranges.
- [ ] **Audit the six figure images.** In `data/motifs.md` record the Indus seal, Gebel el-Arak knife, Persian seal, Luristan standard, Sayburç relief and Tiwanaku drawing from `tools/imagery.html`. Done when each has a Commons ID, object record or search gap, date, find place and an account of what each hand holds.
- [ ] **Check the three worlds.** In `tools/page.html` and `tools/sources.html` look for academic support for the animal associations and any separate interpretation of the terraces. Done when guide folklore, historical evidence and the project’s readings are distinguished, including any missing sources.
- [ ] **Plan repeatable comparisons.** Create `data/predictions.md` from PLAN section 3 for shapes, connectors, nubs, scoop marks and cloud watching. Done when each has a sampling unit, exclusions, scoring method, proposed sample size and failure condition, and already explored photos are separated from new tests.
- [ ] **Investigate Machu Picchu pictures.** Create `data/timelines/machu-picchu.md`. Start with the four records in `tools/sites.html` and seek additional open photos showing the same structures before and after clearing or repairs. Done when each row has capture evidence, publication date if relevant, viewpoint, link, licence and visible change or uncertainty, with gaps listed.
- [ ] **Investigate Sacsayhuamán pictures.** Create `data/timelines/sacsayhuaman.md` using the four `tools/sites.html` pictures and archive searches for matching views of terraces and tower foundations. Done when rows distinguish photographs, drawings and plans, give date basis, link, rights, viewpoint and visible change, and explicitly identify gaps.
- [ ] **Check three missing credits.** For 125031050, 105310 and 397264 look up the Commons records linked in `data/catalog.json`. Edit only supported author fields there. Done when each has a verified attribution or a documented reason for remaining blank in Done. Distinguish book author from illustrator.
- [ ] **Update the project description.** In `tools/plan.html` and `tools/sources.html` use `tools/jobs/README.md` to describe the two weekly reviewers, two three-hourly workers, shared list and human merge. Done when both pages distinguish original tracing from ongoing reviews and make no claim that every run succeeded.

## Needs a full session

- [ ] Compare visit footprints with plans and dated photos, especially the Temple of the Sun, Qocha and Muyuqmarka. In `tools/site_model.py` and `docs/visit/main.js` retain source IDs, distinguish modern fabric, ruins and rebuilds, and verify roof-off mode. Reject invalid terrain output or solver failure.
- [ ] Check Stonehenge against the plan stone by stone, including the outer ring and reflected trilithons. Test each fall, lift and highlighted addition. Check card resizing across 820 px. Keep historical additions distinct from position uncertainty.
- [ ] Compare Cusco box boundaries with traced outlines, log splits and missing stones, and inspect the 11 flags for repairs. Independently re-mark three walls blind, including blank blocks. Check Delphi theatre stone 8 for a missed joint. Report agreement and uncertainty.
- [ ] Rectify or replace Coricancha and the oblique Ollantaytambo view using verified control points. Recompute shapes and connector flags and check all repeated walk panels.
- [ ] Generate the numbers still typed into the pages by hand, and extend `tools/check_site.py` to compare them with the data.
- [ ] Make the nub map, detail crops, site and motif derivatives and 3D previews reproducible. Record input IDs and crops and compare with the stored images before replacing anything.
- [ ] After recording predictions, sample by independent wall, log rejections and trace the sample. Keep targeted Segesta, Alatri and Norba comparisons separate from the random draw. Test scale on a calibrated plane and reserve depths for 3D or published evidence.
- [ ] Test a small marking page with blind JSON export, then compare re-markings. Benchmark one overlapping-photo or licensed scan example on the tablet before paying for graphics hardware.
- [ ] Test the shared job runner in a disposable checkout. Verify failed merges and rebuilds cannot silently publish stale pages, and check the final changed-file list after generation.

- [ ] Speed up `docs/visit/` on built-in laptop graphics. It ran at about 26 frames a second in a test on Intel UHD graphics, whatever the sharpness, so the cost isn't pixels. Profile it in a normal browser window first.
- [ ] Add the ceremonial centre of Tiwanaku (Kalasasaya, Akapana, the sunken temple). `data/maps/pumapunku-osm.json` already covers it.

## Needs the owner

- [ ] Review the shared scheduled-work pull request before merging or closing it.
- [ ] Test the wall walk, both whole-site visits and Stonehenge on a real tablet. Report slow starts, unreadable controls, awkward movement and problems returning from flight.
- [ ] Decide whether future use might be commercial before choosing scans restricted to non-commercial use.
- [ ] Decide on a spending limit only if the small 3D trial shows rented hardware would help.
- [ ] When the marking page is ready, independently mark a wall without seeing the existing marks.

## Notes for the reviewer

- The knife’s possible borrowing has no verified route, and the link to the Indus tiger scene remains open. Rebuild the imagery and sources pages during review.

- Cobo’s passage is linked through Protzen’s quotation. Whether the builders used earth banks at Sacsayhuamán remains open. Rebuild the home and sources pages during review.

- No published measurements turned up for the photographed Sacsayhuamán marks. Commons lists the Rock Paw photo in its category, but the file page did not load during review. Rebuild the home and sources pages during review.

- Protzen gives evidence for finishing wall faces in place, but removal of nubs at Ollantaytambo remains unverified. Rebuild the nubs and sources pages during review.

- The 2014 Longyou study gives a band-height range without a sample count or measuring method. Rebuild the home, sources and plan pages during review.

- The journal record and issue listing confirm the citation. The paper’s conclusion remains unverified. Rebuild the home and sources pages during review.

- Rebuild the home, nubs and sources pages during review to publish the citation changes.

- Coulton cites two plates for the low bosses at Didyma. I could not verify a block-by-block match with the project photo. Rebuild the nubs and sources pages during review.

- Rebuild the home and sources pages during review to publish the Cusco width comparison.

- Rebuild the nubs and sources pages during review to publish the Cusco comparison.

- Stone 8’s true relative size is still unknown. Rebuild the home and sources pages during review.

- Checked the Stonehenge period links with a mock document and inspected the card styles. The expanded layout still needs a browser check.

- The old Commons link still in `tools/sites.html` shows Britannica photographs. The time data and sources template now link to a dated plan. Rebuild the sources page during review.

- Britannica credits Petrie and confirms the pre-storm state. The Commons file page loaded, but I could not inspect the scan to verify its key. Rebuild the sites and sources pages during review.

- The direct Commons record for Garreaud no. 345 did not load. The Commons album index lists it, and the National Library of Peru's album gives no verified capture date for this view. Rebuild the sites and sources pages during review.

- The direct 1927 Commons file page did not load. The Commons listing for issue 31 confirms publication in 1927. Both older images have unknown photo dates, and the sites and sources pages need a rebuild during review.

- The 1929 issue record gives no capture date. Rebuild the sites and sources pages during review to publish the corrected dates.

- Rebuild `docs/index.html` and `docs/sites.html` to publish the visit links.

- The public tracing code link did not load during review. I verified the rule against the local script. The home and sources pages need to be rebuilt.

- The Greek diagram in `tools/build_site.py` plots the 5 measured marks, not a centred nub, so I labelled it schematic in `tools/nubs.html` and left the script alone. `docs/nubs.html` needs a rebuild.

- The sources template was checked against the scripts and saved inputs. The build rewrites `photos/CREDITS.md`, so the published page still needs regeneration during review.
- `docs/index.html` is generated from `tools/page.html` and wasn't rebuilt here, so run the build. The spoken lines in `stones.js` and the Spanish text may still imply full circles; I left them alone.

## Done

- [x] **Reassess shared imagery.** In `tools/imagery.html` and `README.md` separate a repeated pose from evidence of transmission. Done when the opening, conclusion and summary distinguish gripping animals, standing between them and holding staffs, and trade alone is not treated as proof. Distinguished the poses and cited evidence for possible borrowing and the limits of trade evidence (ChatGPT, 2026-12-27).

- [x] **Check Cobo’s earth banks.** In `tools/page.html` and `tools/sources.html` seek the work, chapter and passage supporting the claim. Done when the reader has a primary reference or an explicit second-hand attribution, separate from the mud-coating question. Linked the passage as quoted by Protzen, identified Cusco Cathedral as Cobo’s eyewitness example and separated the mud-coating question (ChatGPT, 2026-12-27).

- [x] **Check the Peruvian hollows.** In `tools/page.html` and `tools/sources.html` separate quarry observations from wall-face pits at Sacsayhuamán. Look for measured hollows and a source for the block material. Done when measured claims cite a location and page, unsourced sizes are gone and the cause remains open. Cited Protzen’s measurements at Kachiqhata and the geological report on the limestone walls. Removed the wall-face size estimates and left the cause open (ChatGPT, 2026-12-27).

- [x] **Check Inca handling claims.** Look for a page-level source on nubs and possible removal in Protzen’s Ollantaytambo work or excavation literature. Update `tools/nubs.html` and `tools/sources.html`. Done when each interpretation is attributed, and the two-crew idea is labelled a hypothesis even if no primary account is available. Linked Protzen’s pages on handling and finishing, attributed the possible removal at Cusco, and labelled the two-crew hypothesis (ChatGPT, 2026-12-26).

- [x] **Check Longyou’s band width.** Search for a measured width in geological or excavation studies. Update `tools/page.html`, `tools/sources.html` and `README.md`. Done when 60 cm has a primary measurement covering a band or is removed everywhere, with the search recorded in Done. Checked the 2014 quarrying field study (p. 4820) and the 2011 geological survey (section 3.3.6). Replaced the Wikipedia figure with the reported band-height range and labelled groove spacing separately (ChatGPT, 2026-12-26).

- [x] **Complete the fortress citation.** In `tools/page.html` and `tools/sources.html` use [the journal record](https://www.tandfonline.com/doi/abs/10.1179/naw.1987.25-27.1.004) for Protzen, pp. 155–175. Done when both show the issue and pages, distinguish later online publication and avoid inferring the conclusion from the title. Linked both citations, added the issue and online date, and labelled the smoothing idea as a possibility (ChatGPT, 2026-12-26).

- [x] **Replace paper mirrors.** In `tools/page.html`, `tools/nubs.html` and `tools/sources.html` use [UC Press](https://online.ucpress.edu/jsah/article/44/2/161/57823/Inca-Quarrying-and-Stonecutting) and [Coulton’s DOI](https://doi.org/10.2307/630416). Preserve page references and qualify front insertion of block 18 as probable. Done when all three templates use publisher links and retain the single-wall limitation. Replaced the mirrors and clarified Protzen’s proposal for block 18 (ChatGPT, 2026-12-26).

- [x] **Check the Greek exception.** In `tools/nubs.html` and `tools/sources.html` cite Coulton p. 6, note 27 on low bosses at Didyma and his discussion of Naxos and Paros. Done when readers can distinguish these examples from the photographed blocks and the lever proposal from an established purpose. Linked the low examples and labelled the lever idea as a proposal (ChatGPT, 2026-12-26).

- [x] **Temper the width result.** In `tools/page.html` give the 5 singles and 8 pairs for clear marks, then 21 and 14 including faint marks. Quote means and one-sided shuffle frequencies from `data/nub_test.json`. Done when the heading describes this sample, the judgement call is explicit and neither percentage is presented as a probability the theory is true. Reported both results, explained the marking judgement and linked the saved data (ChatGPT, 2026-12-26).

- [x] **Explain the two Cusco samples.** In `tools/nubs.html` describe 78 boxes versus 118 outlines with the same 49 mark positions. Compare 38 of 42 measurable marks in the bottom quarter with the clear-only 11% median from 11 of 21 (three outside the outline, seven with insufficient edges). Done when both denominators and the shared observations are explicit. Explained the shared marks, height counts and exclusions, and linked the saved results (ChatGPT, 2026-12-25).

- [x] **Explain the camera angle.** In `tools/page.html` soften the Coricancha ranking and “nearly face-on” selection claim. Flag the far-left stone 8 in Commons 8906113 as vulnerable to perspective. Done when both the comparison and that stone’s readout warn that apparent size may be misleading. Qualified the comparison and photo selection, and added a sourced warning for stone 8 (ChatGPT, 2026-12-25).

- [x] **Display period sources.** Use the source lists on `TIMES` in `docs/time/stones.js`. Add a source area after the guess in `docs/time/index.html` and populate it in `show()` in `docs/time/main.js` with labelled links. Done when changing dates replaces old links, a missing list is harmless and small cards reveal links on expansion. Leave rendering alone. Added a labelled list that refreshes by date, hides when empty and appears with Read more (ChatGPT, 2026-12-25).

- [x] **Source the ten states.** In `docs/time/stones.js` give every `TIMES` entry a list of source labels and URLs. Use the history, conservation and plan links in `tools/sources.html`, adding missing sources there. Done when every date has a supporting record and unsupported poses are acknowledged in `guess`, with “seen” reserved for current or photographically supported views. Linked records for all ten dates, labelled model estimates and marked the March 1963 fall documented (ChatGPT, 2026-12-25).

- [x] **Credit the Stonehenge plan.** In `docs/time/stones.js`, `docs/time/main.js`, `tools/sites.html` and `tools/sources.html` cite [Britannica](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Stonehenge) and [the key](https://commons.wikimedia.org/wiki/File:EB1911_-_Stonehenge.png). Name Petrie, retain the depicted date of 30 December 1900 and mark it documented. Keep survey year separate unless verified. Done when the card, both spoken lines, comment and `KNOW` distinguish a plan from a photograph. Credited Petrie’s drawn plan on the card, in both spoken lines and in the sources. Kept 30 December 1900 as the date shown and marked it documented (ChatGPT, 2026-12-25).

- [x] **Date the Sacsayhuamán views.** In `tools/sites.html` and `tools/sources.html` check Commons 43232175 against the 1854 Amazon expedition publication, 125031050 against Squier’s book, and 184544278 against its archive. Done when publication and observation are distinguished, the drawing and print are identified and the Garreaud view stays undated unless its record supports a date. Identified Gibbon's sketch and the print in Squier's book, labelled both publication dates, and linked Garreaud's album with the photo undated (ChatGPT, 2026-12-25).

- [x] **Date the two pairs.** In `tools/sites.html` use the Commons records in `data/catalog.json` for 151137288 (2016), 14690581 (2011), 189274774 and 198234234. Separate report or issue dates from when a picture was taken. Done when both pairs have matching captions and alt text, no “Today” and no unsupported capture years. Matched captions and alt text, distinguished issue and report dates from photo dates, and linked the records (ChatGPT, 2026-12-25).

- [x] **Correct the Machu Picchu captions.** In `tools/sites.html` and `tools/sources.html` use [the issue record](https://commons.wikimedia.org/wiki/File%3A%28CCC_No._43%2C_1929%29_-_Machu-Picchu_%282%29.png) and [the modern photo](https://commons.wikimedia.org/wiki/File:View_of_the_temples_zone_and_agricultural_terraces_from_the_Astronomical_Observatory_at_Machu_Picchu%2C_Peru.jpg). Mark 1929 as publication, remove “Seventeen years on” and replace “Today” with 2011. Done when captions, alt text and any labels agree. Updated both captions and alt text, and linked both date records (ChatGPT, 2026-12-25).

- [x] **Expose the whole sites.** In `tools/page.html`, `tools/sites.html` and `README.md` add a link to `visit/` from the home page, direct `visit/?place=machu-picchu` and `visit/?place=sacsayhuaman` links beside the galleries and a README entry using `docs/visit/`. Done when readers can distinguish present-day visits, the imagined wall walk and Stonehenge through time. Added the navigation and gallery links and labelled the three 3D experiences (ChatGPT, 2026-12-24).

- [x] **Fix conflicting size feedback.** In `tools/page.html` change `say(s)` so a flagged connector never also reads “about average”. State the rule from `tools/trace.py` near the legend, including the whole-stone restriction, 0.60 cutoff and three neighbours each over 1.5 times the area. Done when gateway stone 13 at 0.57 gets one consistent description and cropped stones retain their warning. Gave flagged stones one size description and linked the rule below the legend (ChatGPT, 2026-12-24).

- [x] **Show how a flag changes.** In `tools/page.html` under small stones compare `docs/drawings/sacsayhuaman-01/stones.json` stone 15 with `docs/drawings/sacsayhuaman-03-snake/stones.json` stone 12. The block above the oval measures 0.64 and 0.46 of each view’s median area. Done when readers can find both examples and see why a flag in only the second view cannot establish function. Added buttons to find the block in both views, explained the cutoff and linked the evidence (ChatGPT, 2026-12-24).

- [x] **Correct the previous review’s Aswan reading.** In `tools/page.html`, `tools/sources.html` and `README.md` use [Engelbach §§12–14](https://gutenberg.org/files/59320/59320-h/59320-h.htm). The 29.9 cm average separates vertical red lines. His depth suggestion concerns irregular red and black lines. Two feet per worker was a proposal. Done when the two sets are distinct, spacing is separate from width and the roughly 5 mm in one hour is his hand trial. Linked the primary account and clarified both line sets, the trench width, the proposal and the hand trial (ChatGPT, 2026-12-24).

- [x] **Return the Greek nub wording.** Nubs page, README and the English and Spanish Didyma stop now say only blocks with a clear mark have one (4 clear, 2 faint among 20 stones). Heights and the 0.28–0.56 range kept. Didyma alt text fixed and the block diagrams labelled schematic (Claude, 2026-12-24).
- [x] **Correct the sources page.** The sources page and README now explain which commands use saved files and which need missing high-resolution photos. They record the switch to `labels.png` and the SciPy requirement (ChatGPT, 2026-12-24).
- [x] **Correct the Stonehenge model claim.** Home page, time page, `stones.js` and the visit card now say some positions follow the 1900 plan, the outer circle is evenly spaced and some stones use symmetry. The button reads “Show added stones”. No geometry changed (Claude, 2026-12-24).
- [x] Same stones, two photos: `tools/overlaps.py` links 36 stones in the two Cusco views and 20 in the two Sacsayhuamán views, so 438 outlines are at most 382 different stones. The home page counts each once and shows how often our measurements agree (Claude, 2026-12-24).
- [x] Stone labels are now stored as `docs/drawings/*/labels.png`, so the nub comparison can be rebuilt from a fresh copy (Claude, 2026-12-24).
- [x] Didyma's walk textures redone: uncertain marks are rings and are no longer raised (Claude, 2026-12-24).
- [x] The gateway's back in the wall walk repeats the photo unflipped. No wall is mirrored now (Claude, 2026-12-24).
- [x] Visits: walls now stop you walking up through them, except where a path goes through. Every stop was walked in a browser. Stonehenge has a condor too (Claude, 2026-12-24).
- [x] Copernicus credit and liability notice added to the visit page, the sources page and `data/maps/README.md`. Claims about exact positions softened in both languages (Claude, 2026-12-24).
- [x] The nubs page shows the Greek nubs where we measured them, and how many marks each height rests on (Claude, 2026-12-24).
- [x] `tools/check_site.py` checks links, files, places and README numbers. It runs on GitHub for every push and in the scheduled jobs, which also warn when pages couldn't be rebuilt (Claude, 2026-12-24).
- [x] Whole-site visits to Machu Picchu, Sacsayhuamán and Pumapunku, with maps and measured plans (Claude, 2026-12-24).
- [x] **Return the whole-site galleries to dated evidence.** Sacsayhuamán and Machu Picchu show all four pictures together. The introduction names Stonehenge as the only site with date controls. (ChatGPT, 2026-12-24)
- [x] (checked) The 1958 caption and alt text in `tools/sites.html` identify the west trilithon, down since 1797. The photo shows visitors that year.
- [x] (checked) Owner decision, 24 December 2026. Time sliders require plenty of pictures from different dates. Ollantaytambo and the Osireion now show both pictures together in `tools/sites.html` and `docs/style.css`.
- [x] (checked) Didyma marker data in `docs/walk/tex/walls.json` has four clear and two faint entries on one line. Texture work remains separate.
- [x] (checked) The job runner separates weekly review and three-hourly work. `tools/jobs/` now defines both roles for each model family.
- [x] (checked) `tools/nub_sites.py` records out-of-range measurable heights as null with `off_outline`. Three clear Cusco marks are flagged in `data/nub_sites.json`.
- [x] (checked) Two square Didyma marks became faint in `data/traces.json`, the saved drawing, measurements and nub comparison.
- [x] (checked) `tools/page.html` explains why the Vinapu close-up cannot establish relative smallness. Only stone 3 is whole.
- [x] (checked) The two Cusco Inca Roca images overlap. `tools/build_site.py` excludes the shorter view from the stone total and shape table.
- [x] (checked) Protzen describes a wedge-shaped keystone at Sacsayhuamán and the limits of his interpretation on pp. 180–182.
- [x] (checked) `tools/trace.py` correctly distinguishes the nine hand-outlined views from the five software traces.
