# Plan: where Stone Wall Patterns stands, and what to do next

Written on 24 December 2026 by Claude, after reading the code, the data, the pages and a sample of the images. No existing file was changed.

> **What has changed since this was written (24 December 2026).** The rest of this file is the review as delivered.
> - Confirmed by image matching: the two Cusco photos show the same wall. It is now counted once.
> - The two square marks at Didyma no longer count as clear nubs, marks that miss their outline are reported and not forced to zero, and the Vinapu page says our small-stone rule can't judge a close-up.
> - The 3D walk no longer mirrors its walls, and says that some are repeated.
> - Protzen's paper was readable through another tool. It does describe wedge-shaped keystones at Sacsayhuamán, on pages 180 to 182.
> - A first Stonehenge time slider and a page of dated whole-site pictures are built.
> - Two scheduled jobs are set up: a weekly review and a worker every three hours. See `tools/jobs/`.

## 1. The short version

The project has a good base: a catalogue of 3,100 openly licensed photos, 14 traced walls, a clear website and a 3D walk. But the findings are not yet solid.

Every stone and nub was marked by one AI, once, with no check. The photos were picked because they looked good. I also found real errors. Two of the "walls" appear to be the same wall counted twice. The showcase "small connecting stone" at Easter Island fails the project's own test. Two of the six Greek "nubs" at Didyma look like carved marks, not lumps. The 3D walk shows some walls as mirror copies.

The plan has five steps. Fix those errors. Measure how far the marking can be trusted. Pick photos at random and add a sense of scale. Only then re-run the tests. Upgrade the 3D view and build the time slider, starting with Stonehenge, where the dating evidence is best.

## 2. What we can trust so far, and what we can't

**The catalogue.** `data/catalog.json` is a trustworthy list of candidate photos, with credits. Only 122 have been downloaded and 14 traced. A Commons category or caption proves nothing: the uploader of the home page's scoop-mark photo (Commons 74096342) captions it "consistent with moulding technology".

**The line drawings.** Nine of the 14 walls were outlined by hand by the AI (the `polygons` entries in `data/traces.json`). Software traced the other five, starting from the AI's marks. The home page says this correctly, but the comment at the top of `tools/trace.py` claims software traced all the outlines. The page's "good to a few pixels" has never been measured.

**Probable double count.** `cusco-01-inca-roca` (Commons 62992332) and `cusco-05-long-wall` (Commons 62992333) are by the same photographer and are the same height. One is exactly twice the width of the other: 7,552 pixels against 15,104. By eye, the stones at the left edge of the first match stones just past halfway along the second. If so, about 57 stones are counted twice. That inflates the "438 stones" total (built in `tools/build_site.py`) and gives one wall two rows in the shape table. A quick image-matching check in OpenCV would settle it.

**Square or irregular.** A stone counts as "squared" if it has five sides or fewer and fills 85% of its bounding box. Both cut-offs are arbitrary, and the result depends on how the outline was made. A hand-drawn five-corner outline can never have more than five sides, while a software outline wiggles and gains corners. So the page's "Delphi is the least square" (1 in 12, traced by software) partly reflects the method. Didyma, drawn by hand as rectangles, scores 6 of 6.

**Small connecting stones.** The flagged example at Ahu Vinapu fails the project's own test: `data/summary.json` shows no connectors for `vinapu-01`. Only one stone in that close-up is wholly inside the photo. The rule compares each stone with the wall's typical whole stone, which here is that same stone, so it can never count as small. The walk's Easter Island stop repeats the example. The page credits Protzen with describing keystones at Sacsayhuamán. I could not check this, because the linked PDF is a scan with no readable text.

**Inca nubs.** The strongest finding is that nubs sit low: 38 of 42 measurable marks are in the bottom quarter of their stone. But the same wall gives two typical heights, 0.15 in `data/nub_test.json` and 0.10 in `data/nub_sites.json`. And `tools/nub_sites.py` forces heights into the range 0 to 1. Six Cusco marks come out at exactly 0. That means the mark fell on or below the traced bottom edge (a wrong stone or a bad outline), and forcing the value hides the problem. Three of those six are among the 14 clear nubs behind the 0.10 figure.

"Wide stones get two" rests on just 13 stones with clear nubs, measured in pixels on an uncorrected photo. Adding faint marks shrinks the width gap from 1.7 times to 1.3. "More nubs on the upper row" could simply be wear on the lower rows. And 28 of the 49 marks are faint traces, which are judgement calls.

**Greek nubs.** The sample is 6 nubs at Didyma and 4 clear ones at Delphi. In `docs/drawings/didyma-01/overlay.jpg`, two of the six Didyma marks, at (745, 290) and (795, 1560), look like carved squares (perhaps masons' marks), not lumps. I judged that from a 1,500-pixel image, so it needs a closer look. The page also leaves out some context. Didyma was still unfinished centuries after it was begun, and Segesta was abandoned with its lifting bosses still on. Greek bosses are often leftovers of unfinished work. The Cusco walls are finished.

**The code test.** `tools/nub_code.py` uses 75 left-to-right pairs on one wall and treats faint and clear marks alike. It could only catch a strong, simple code. "We found no message" is fair. "There is none" would not be.

**Scoop marks.** Engelbach's 1922 book confirms two Aswan figures: the trench averages 75 cm wide, and the lines between scoops are 29.9 cm apart. His "about 5 mm an hour" I could only see in a summary. The Longyou figure of 60 cm bands rests on a Wikipedia sentence marked "citation needed". Sacsayhuamán has no measurements at all.

**Cloud watching and shared imagery** are honestly labelled. I spot-checked one date: Wikipedia puts the Gebel el-Arak knife at about 3450 to 3400 BC, which agrees with the page. I did not check the other dates.

**The 3D walk.** Depth is guessed, as the caption says. It does not say that walls are copied and mirrored: the Coricancha wall appears four times, every other copy flipped (`docs/walk/main.js`, line 107), and five Sacsayhuamán photos fill 15 wall sections. Mirroring invents symmetry, which matters in a project about patterns. Nobody has timed the walk on a tablet.

**Rebuilding.** No tool makes `docs/img/nubwall.jpg` or `docs/img/walk.jpg`, and one height map was trimmed by hand. The sharp photos in `photos/hires/` are not in the repository, so the 3D textures and five of the walls can only be rebuilt on the original computer.

## 3. Better analysis

**Three ground rules.** Write the prediction down before measuring, including what would sink it. Draw photos by lot from the catalogue, then reject only by stated rules and log each rejection. Record every stone, including blanks.

**Repeat-marking check.** Re-mark three walls blind: once with a fresh AI session, and once by a person if possible (the owner, for one wall). For outlines, measure how much each pair overlaps and count stones one marker split and the other didn't. For nubs, measure agreement beyond chance (a standard score called Cohen's kappa). Set pass marks in advance, say 85% overlap and 0.7 agreement, and show error bars on the site if they fail. Two AI sessions agreeing shows consistency, not truth.

**Perspective and scale.** On a roughly flat wall, mark four points that should form a rectangle. OpenCV can then flatten the photo (a "homography"). Start with the Cusco long wall, since its width test depends on it. For scale, look for photos with a person or a measured object. Test the method at Aswan first: if it gives about 30 cm for the scoop spacing, it can be trusted elsewhere.

**Outlines on an 8 GB laptop without a graphics card:**

- The current OpenCV tools run, as they already have.
- Segment Anything 2.1 "tiny" (an AI that outlines an object when you click on it) is described as running on a CPU, only slower. Time it on one wall before relying on it.
- Meshroom's main 3D step needs an NVIDIA card. Without one, only a lower-quality draft mode works.
- COLMAP can work out camera positions on a CPU, but its detailed step needs an NVIDIA card.
- Brush (section 4) works on many graphics chips without NVIDIA software. Built-in laptop graphics are unconfirmed.

**Stones.** Replace the yes/no label with measurements: corner angles, corners counted at a fixed tolerance, and convexity. Use at least 100 whole stones per site, from three or more photos. A difference counts only if it beats the spread between photos of the same site.

**Keystones.** Test whether small stones sit where three or more big ones meet more often than chance. Compare with the same stones shuffled around their wall, about 300 stones over six walls. If small stones turn up equally often anywhere, or mainly in repairs, the idea fails.

**Nubs.** Log at least 300 Inca stones from four sites and 100 Greek blocks from four, including Segesta. Choose them at random. With 100 nubbed stones per region, a share like "two per stone" is known to within about 10 percentage points. If random Inca walls show single central nubs as often as low pairs, the regional rule fails. Before testing for a code, plant a fake code in made-up data. If the test cannot find the fake, its silence means nothing.

**Scoop marks.** With scale, measure the width, depth and spacing of at least 30 hollows per site. Pounding leaves round bowls and chisels leave straight lines. If the Sacsayhuamán hollows show straight tool lines, the pounding idea fails. Mud cannot be tested from photos, so look for published reports of clay or plaster traces.

**Cloud watching.** Show 20 unlabelled drawings to at least five people or fresh AI sessions: Inca walls, Greek walls, and walls made up by a computer. Ask them to name any shapes. If Inca walls don't produce more shapes per 100 stones than both kinds of comparison wall, the shapes come from our eyes.

**Shared imagery.** For each example, record the place, the date, the museum record and the pose. Count a link only where dated examples form a chain along known trade routes. For the Andes, it would take evidence of contact, and no source offers any.

## 4. Better 3D and the time slider

**Options, cheapest first:**

1. **Stop mirroring the current walls** and label their depth as estimated.
2. **Photogrammetry** (3D built from 30 to 100 overlapping photos of one wall). Commons may hold enough photos for the busiest walls. The detailed step needs a rented NVIDIA card.
3. **Gaussian splats** (3D made of millions of soft coloured blobs, very lifelike). Training needs a graphics card; Brush widens which ones work. Spark (free, MIT licence) displays splats in three.js version 180 or later, and the walk uses version 188. Cloudflare caps each hosted file at 25 MiB, so large splats belong in Cloudflare R2. R2 gives 10 GB free each month, with no download fees.
4. **Existing scans**, mostly under non-commercial licences:
   - Open Heritage 3D sets terms per dataset. Its Peru sites include Chavín de Huántar, Chan Chan, Tambo Colorado and Chankillo, but I found nothing for Sacsayhuamán.
   - For Sacsayhuamán there are iPhone LiDAR scans (CC BY-NC-SA 4.0), a 2009 University of Arkansas photo set (non-commercial), and a Smithsonian wall model (licence not checked).
   - Stonehenge's 2011 laser scan for English Heritage is about 850 GB, and I found no download licence. Some CC BY models on Sketchfab exist, but check each one.
   - Machu Picchu models on Sketchfab: licences not checked.

**The time slider.** Every period gets one of three labels, each with its own look:

- **Seen** (real photos or scans): full colour.
- **Documented** (old photos, plans, excavation records, dated samples): solid line drawing, with a sources button.
- **Guessed**: faint dotted outline, with the reason given.

Ruins are the anchor. Today is the best-known state. Moving back adds stones that the records say were removed. Nothing is invented going forward.

**Stonehenge first.** English Heritage dates the stone settings to about 2500 BC, after an earlier earthwork. There are dated events too. A trilithon (two uprights and a lintel) fell in 1797 and an upright fell in 1900. Stones were re-erected or straightened in 1901, 1919 to 1920, 1958 to 1959, and 1964. Some of those records are incomplete.

**Machu Picchu.** Dated burials show use from about AD 1420 to 1530, two decades earlier than the documents suggest. The layout for that span counts as documented. Roofs and fittings are guessed.

**Sacsayhuamán has the weakest evidence.** Sources agree that building began in the mid-1400s and that after the 1536 siege the Spanish quarried it for colonial Cusco. It was excavated in 1934. The surviving terraces are seen. The tower bases become documented once the excavation plans are found. The upper walls must be guessed.

## 5. Automation (the original proposal)

Claude Code can run scheduled cloud jobs: up to 5 a day on Pro, per Anthropic's announcement, in preview. They probably also share the plan's usage; I could not confirm that. Two constraints: every push to main publishes the site, and cloud jobs cannot see the sharp photos.

Worth having:

1. **Number check, on every push.** Confirm that the figures on the pages match the data files and that links work. A plain script does this, so it costs no Claude usage.
2. **Trace one wall, twice a week.** Take the next photo from a pre-drawn random list and open a pull request with the overlay for review. It may touch only `data/traces.json`, a new folder in `docs/drawings/`, and a log file.
3. **Blind re-mark, monthly.** Re-mark one traced wall and record the agreement scores.
4. **Catalogue refresh, monthly.** Look for new photos only, touching only `data/catalog.json`.

Guardrails:

- Jobs only open pull requests. They never push to main or edit page text.
- Start at three runs a week in total.
- Each job stops if a pause file exists, and writes one line to a log.
- Switching a job off in the scheduled-task settings is the master stop.

## 6. Order of work

**Phase 0: Fix known errors.** Done when:

- the Cusco overlap is checked and fixed;
- the small-stone rule works on close-ups;
- the Didyma marks are re-checked;
- forced zero heights are reported;
- the walk stops mirroring walls, or says so;
- every site image comes from a tool.

**Phase 1: Measure marking error.** Done when three walls are re-marked, the scores are saved, and the pages show error bars. *Owner: mark one wall.*

**Phase 2: Random sample, perspective and scale.** Done when:

- 60 photos have been drawn by lot, with rejections logged;
- five walls are flattened and three have a scale;
- the Aswan spacing comes out within 10% of 29.9 cm.

**Phase 3: Re-run the tests.** Done when predictions are committed before running, and every strand has a result, even a "no".

**Phase 4: 3D upgrade.** Done when load time and smoothness are recorded on a real tablet, and one wall exists as a splat or photogrammetry model. *Owner: test on the tablet; decide on renting a graphics card.*

**Phase 5: Time slider.** Done when Stonehenge has at least five dated, labelled, sourced states. Sacsayhuamán and Machu Picchu follow. *Owner: decide the guide's role at Stonehenge.*

**Phase 6: Automation and domain.** Done when the owner approves the jobs and the pause file is tested. *Owner: approve the jobs; buy a domain if wanted.*

## 7. Questions for the owner

1. Will the site stay strictly non-commercial? That decides which existing scans can be used.
2. Could you mark one wall yourself, and test the walk on your tablet?
3. Is renting a graphics card for a few hours acceptable?
4. Should the time slider start with Stonehenge (best evidence) or Sacsayhuamán (your main interest)? Should Wayra guide at Stonehenge?
5. Are scheduled jobs that only open pull requests, about three a week, acceptable?

## 8. Sources

Checked for this plan:

- Burger and others, "New AMS dates for Machu Picchu", *Antiquity* 2021: https://doi.org/10.15184/aqy.2021.99 ; https://archaeology.org/news/2021/08/05/210805-machu-picchu-date/
- English Heritage: https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/history/ ; https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/history/conservation/ ; https://www.english-heritage.org.uk/visit/inspire-me/blog/blog-posts/excavation-restoration-stonehenge-1950s-60s/
- Historic England: https://historicengland.org.uk/research/results/reports/7994/RestoringStonehenge1881-1939 ; https://historicengland.org.uk/research/results/reports/6075/StonehengeLaserScan_ArchaeologicalAnalysis ; scan size: https://physicstoday.aip.org/news/laser-scan-reveals-surface-details-of-stonehenge
- Sacsayhuamán: https://en.wikipedia.org/wiki/Sacsayhuam%C3%A1n ; https://www.worldhistory.org/Sacsayhuaman/ ; https://www.frommers.com/destinations/cusco/things-to-do/exploring-the-ruins/
- Open Heritage 3D and CyArk: https://openheritage3d.org/faq ; https://openheritage3d.org/data ; https://cyark.org/data-use-policy
- Sacsayhuamán scans and photos: https://fgribreau.com/en/research/3d-scans.html ; https://gmv.cast.uark.edu/?p=1521 ; https://3d.si.edu/object/3d/saqsaywaman-wall-segment:d4f0afeb-98ee-4f86-9218-8f47339ce576
- Historic England on Sketchfab: https://sketchfab.com/historicengland
- Brush: https://github.com/ArthurBrussee/brush ; Spark: https://sparkjs.dev/ and https://github.com/sparkjsdev/spark
- Meshroom: https://meshroom-manual.readthedocs.io/en/latest/faq/needs-cuda/needs-cuda.html ; https://github.com/alicevision/meshroom/wiki/Draft-Meshing
- COLMAP: https://colmap.github.io/faq.html ; https://groups.google.com/g/colmap/c/fqvNYnglhx0
- Segment Anything 2.1 tiny: https://mixpeek.com/models/sam2-1-hiera-tiny
- Cloudflare: https://developers.cloudflare.com/workers/platform/limits/ ; https://developers.cloudflare.com/changelog/2025-09-02-increased-static-asset-limits/ ; https://developers.cloudflare.com/r2/pricing/
- Claude Code scheduled tasks: https://claude.com/blog/introducing-routines-in-claude-code ; https://code.claude.com/docs/en/routines ; https://code.claude.com/docs/en/web-scheduled-tasks
- Engelbach, *The Aswân Obelisk*, 1922: https://gutenberg.org/files/59320/59320-h/59320-h.htm
- Longyou Caves: https://en.wikipedia.org/wiki/Longyou_Caves
- Didyma unfinished: https://penelope.uchicago.edu/encyclopaedia_romana/greece/paganism/didyma.html ; Coulton, "Lifting in Early Greek Architecture", 1974: https://www.cambridge.org/core/journals/journal-of-hellenic-studies/article/lifting-in-early-greek-architecture/83AECC23A4CFF572B9B01B204832F222
- Segesta unfinished: https://livius.org/articles/place/segesta/segesta-temple ; https://dome.mit.edu/handle/1721.3/110506
- Gebel el-Arak knife: https://en.wikipedia.org/wiki/Gebel_el-Arak_Knife

Could not check: Protzen, "Inca Quarrying and Stonecutting", 1985 (https://drmsh.com/PaleoBabble/Inca%20Quarrying%20and%20Stonecutting.pdf, a scan with no readable text); Engelbach's 5 mm an hour in his own words; the Stonehenge scan licence; Segment Anything's speed on a CPU; Brush on built-in laptop graphics.
