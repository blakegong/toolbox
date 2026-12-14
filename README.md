# Toolbox

[Menu](https://blakegong.github.io/toolbox/) · [Splitter](https://blakegong.github.io/toolbox/splitter/) · [HCHO](https://blakegong.github.io/toolbox/hcho/) · [Temperature](https://blakegong.github.io/toolbox/temperature/)

Static HTML, CSS and ES modules. Each tool saves inputs under its own
`toolbox.<slug>` localStorage key. Calculations also work with storage disabled.

## Run and test

Use Node 22+ and Python 3. No package installation is required.

```sh
node scripts/version-modules.js
node --test
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [Toolbox](http://127.0.0.1:8080/docs/) to try it.
Open [browser checks](http://127.0.0.1:8080/test-support/browser.html)
on a disposable local origin to exercise the pages in a phone-width frame.
The checks temporarily clear the three tool keys and restore them on completion.

## Add a tool or cup

- Add a directory under `docs/` with `index.html`, a 300 × 230 `icon.webp`
  and any tool-specific code. Register its slug, title and description in
  [catalog.js](docs/catalog.js). Use relative links and link back to `../`.
- Add a record to [cups.js](docs/splitter/js/cups.js) and a matching square
  illustration, such as `docs/splitter/cups/mug.webp`. Keep IDs stable when
  renaming or reordering. Add `selected: true` to select a cup on first visit.

```js
{ id: 'mug', name: 'Mug', ml: 180, color: '#9caa90' }
```

## Publish

Run the first two commands again before committing. Include the updated import
hashes so browsers refresh changed scripts and styles. GitHub Pages publishes
`main` → `/docs`. Check the Pages deployment and open the affected direct links.

## Calculation notes

Splitter divides by capacity and reports total selected ml per gram of dose.
Per-cup weights round independently to 0.1 g.

HCHO uses the ideal gas law at the selected temperature and 1 atm with
[NIST's molar mass](https://webbook.nist.gov/cgi/cbook.cgi?Name=50-00-0).
At 25 °C, 1000 ppb rounds to [1.23 mg/m³](https://www.cdc.gov/niosh/npg/npgd0293.html).

## Mobile and offline

Hold an adjustment button to repeat. Release or move off it to stop.
Open the menu online before adding Toolbox to the Home Screen. After the
service worker installs, the menu and all tools are available offline.
The existing hash script also refreshes the offline file list. It includes
only app files. Inputs stay in localStorage.
