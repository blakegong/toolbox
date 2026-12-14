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
The checks temporarily clear the listed tool keys and restore them on completion.

## Add a tool or cup

Start with the closest example and follow the [design principles](AGENTS.md).

- [Temperature](docs/temperature/) shows a two-way converter. The last edited
  field stays authoritative so rounding never compounds.
- [HCHO](docs/hcho/) shows how to add presets and conditions that recalculate
  the result without changing the source input.
- [Splitter](docs/splitter/) shows a custom calculator with a configurable list.

Use [shared controls and styles](docs/shared/) where they fit. Keep tool-specific
layouts alongside their pages.

- Add a directory under `docs/` with `index.html`, a transparent 300 × 230 `icon.webp`
  and any tool-specific code. Register its slug, title and description in
  [catalog.js](docs/catalog.js). Match the page heading and subtitle exactly.
  Use relative links and link back to `../`.
- Add a calculation test and a phone-width interaction to the [browser checks](test-support/browser.html).
  Update the expected menu count and the list of storage keys saved and restored.
- Add a record to [cups.js](docs/splitter/js/cups.js) and a matching transparent square
  illustration, such as `docs/splitter/cups/mug.webp`. Keep IDs stable when
  renaming or reordering. Add `selected: true` to select a cup on first visit.

```js
{ id: 'mug', name: 'Mug', ml: 180, color: '#9caa90' }
```

## Verify and publish

1. Run `node scripts/version-modules.js` and `node --test`. Commit updated
   import hashes and the generated [offline file list](docs/offline-files.js).
2. Run the browser checks. At phone width, check layout and tap targets,
   change an input and reload to verify persistence.
3. Load the menu online, wait for the service worker to activate, then go
   offline and reload the affected direct URLs. Check images and calculations.
4. GitHub Pages publishes `main` → `/docs`. Confirm deployment and open the
   affected live URLs.

The [versioning script](scripts/version-modules.js) follows relative JS and CSS
references in `from`, `src` and `href` and collects WebP, PNG and web manifest
files. Check the generated list when introducing another import pattern or file
type. An omitted dependency can work online and fail offline.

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
