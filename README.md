# Toolbox

[Menu](https://blakegong.github.io/toolbox/) · [Splitter](https://blakegong.github.io/toolbox/splitter/) · [HCHO](https://blakegong.github.io/toolbox/hcho/) · [Temperature](https://blakegong.github.io/toolbox/temperature/)

Each tool has a directory under `docs/` and an entry in [the menu catalog](docs/catalog.js).
Use a stable slug for the folder, URL and preferences. Add an index.html and
a 300 × 230 icon.webp. Shared CSS, converter controls and cookie handling live
in `docs/shared/`. Preferences use `toolbox.<slug>.v1` and the tool's URL path.
The old pourSettings cookie is ignored.

## Converters

Edit either field. Only the last valid source value and its direction are saved.
Temperature uses °F = °C × 9/5 + 32. HCHO uses the selected air temperature (default 25 °C, adjustable in 0.5 °C steps)
and assumes an ideal gas at 101325 Pa with a [molar mass of 30.026 g/mol](https://webbook.nist.gov/cgi/cbook.cgi?Name=50-00-0).
At 25 °C and 1 atm 1000 ppb rounds to [1.23 mg/m³](https://www.cdc.gov/niosh/npg/npgd0293.html).
Measurements taken under different conditions may require a different factor.

## Splitter

Splitter divides espresso among cups in proportion to their capacities.
Each cup gets the liquid weight times its capacity divided by the total selected
capacity. The final ratio is 1 to total capacity in ml divided by dose in grams.
The ratio assumes every cup is filled to its stated capacity. Individual weights
are rounded to 0.1 g for display, so their sum can differ slightly from the input.

## Manage cups

Edit [the catalog](docs/splitter/js/cups.js). Each record defines one selectable type.
For example, to add a 180 ml mug, add this line inside the array and place a
square transparent illustration at `docs/splitter/cups/mug.webp`.

```js
{ id: 'mug', name: 'Mug', ml: 180, color: '#9caa90' },
```

- Keep IDs unique, lowercase and stable. The image filename and saved quantities use the ID.
- Change the name, capacity or color in place. Reorder records to change display order.
- Add `selected: true` for a cup selected on first visit.
- To retire a cup, remove the record and its image. Avoid recycling an old ID.

## Develop and deploy

No build step, dependencies or external services are required. Use Node 22+
for tests and a local HTTP server for ES modules.

```sh
node scripts/version-modules.js  # refresh script and stylesheet hashes before committing
node --test
python3 -m http.server 8080 --directory docs
```

Open http://localhost:8080/ and verify the illustrations, selection, quantity
buttons and half-gram controls. Reload to check saved values. A first-party
cookie remembers settings for up to a year. Use HTTPS for persistence.

For GitHub Pages, select **Settings → Pages → Deploy from a branch → main → /docs**
and save. Only files under `docs/` belong on the public site. Keep all links
relative so the app works under the repository path.
