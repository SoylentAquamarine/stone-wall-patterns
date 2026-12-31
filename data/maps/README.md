# Map data behind the 3D sites

| Files | What | Source and licence |
|---|---|---|
| `<place>-osm.json` | Walls, buildings, paths, woods and named points, copied on 24 December 2026 | © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| `<place>-heights.png` and `.json` | Land heights on a grid of about 30 metres. Pixel × 0.1 + `min` = metres above sea level | [Copernicus DEM GLO-30](https://registry.opendata.aws/copernicus-dem/), [licence](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf) |

`tools/site_model.py` turns these into `docs/visit/data/`, and `tools/site_plan.py` draws the plans. The site models and plans are databases derived from OpenStreetMap, so they are also under the Open Database License.

Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. The organisations in charge of the Copernicus programme accept no liability for any use of the Copernicus WorldDEM-30. Anyone who passes these heights on must keep this notice.

Names of businesses, phone numbers and addresses were left out where the map tags allowed it. `ollantaytambo` is stored but has no 3D site yet, and the `pumapunku` files also cover the centre of Tiwanaku. Files copied on 31 December 2026 with `tools/fetch_map.py` (Mycenae and fourteen places not yet built) record their own date inside.
