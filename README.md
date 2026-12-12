# Toolbox

Pour Split divides espresso among cups in proportion to their capacities.
Each cup gets the liquid weight times its capacity divided by the total selected
capacity. The final ratio is 1 to total capacity in ml divided by dose in grams.
The ratio assumes every cup is filled to its stated capacity. Individual weights
are rounded to 0.1 g for display, so their sum can differ slightly from the input.

## Manage cups

Edit [the catalog](docs/js/cups.js). Each record defines one selectable type.
For example, to add a 180 ml mug, add this line inside the array and place a
square transparent illustration at `docs/cups/mug.webp`.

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
node --test
python3 -m http.server 8080 --directory docs
```

Open http://localhost:8080/ and verify the illustrations, selection, quantity
buttons and half-gram controls. Reload to check saved values. A first-party
cookie remembers settings for up to a year. Use HTTPS for persistence.

For GitHub Pages, select **Settings → Pages → Deploy from a branch → main → /docs**
and save. Only files under `docs/` belong on the public site. Keep all links
relative so the app works under the repository path.
