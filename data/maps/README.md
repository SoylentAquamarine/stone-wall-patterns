# Map data behind the 3D sites

| Files | What | Source and licence |
|---|---|---|
| `<place>-osm.json` | Walls, buildings, paths, woods and named points, copied on 24 December 2026 | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| `<place>-heights.png` and `.json` | Land heights on a grid of about 30 metres. Pixel × 0.1 + `min` = metres above sea level | [Copernicus DEM GLO-30](https://registry.opendata.aws/copernicus-dem/), [licence](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf) |

`tools/site_model.py` turns these into `docs/visit/data/`, and `tools/site_plan.py` draws the plans. The site models and plans are databases derived from OpenStreetMap, so they are also under the Open Database License.

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.

If you distribute or publicly share the heights, use the credit in Article 6 for the form you share. The credit above is for adapted heights. Include the liability sentence in your licence or notice and make sure recipients understand it. Avoid giving the impression of official endorsement. If you give others the right to distribute or publicly share the heights, you must make sure they are bound by the same obligations. [Copernicus WorldDEM-30 licence, Article 6](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf#page=2).

Names of businesses, phone numbers and addresses were left out where the map tags allowed it. `ollantaytambo` is stored but has no 3D site yet, and the `pumapunku` files also cover the centre of Tiwanaku.
