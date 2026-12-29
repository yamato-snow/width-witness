# Width Witness

**A page can fit at 375px and 430px and still scroll sideways in between.** Scan a local HTML file at every CSS pixel, see where it breaks, and keep the failing widths as Playwright tests.

[日本語の使い方](README.ja.md) · [Broken example](examples/broken.html) · [One-line fix](examples/fixed.html)

![Width Witness shows a striped red band from 400 to 415px, with screenshots at 399, 400, 415 and 416px](docs/before.png)

## Try it locally

Use Node.js 20+ and npm. The examples below use a POSIX shell. The scan runs offline after installation.

```sh
git clone https://github.com/yamato-snow/width-witness.git
cd width-witness
npm ci
npx playwright install --only-shell chromium
npm run scan -- examples/broken.html --out artifacts/before
```

The last command **exits 1 on purpose**. Open [the generated report](#what-you-get) at `artifacts/before/index.html` in your browser. Both cards need 200px plus a 16px gap. The grid switches to two columns at 400px, but it needs 416px to fit.

```text
16 of 56 widths overflow (375–430px).
  400–415px · up to +16px
```

### Keep the regression test

Run the generated spec twice in headless Chromium (the default). The first run catches the defect. The second changes only the input page.

```sh
WW_TARGET=examples/broken.html npx playwright test -c artifacts/before
# 2 failed (400, 415), 2 passed (399, 416)

WW_TARGET=examples/fixed.html npx playwright test -c artifacts/before
# 4 passed

npm run scan -- examples/fixed.html --out artifacts/after
# 0 of 56 widths overflow
```

![The same 56 widths pass after moving the breakpoint to 416px](docs/after.png)

Pass `-c` the generated directory so Playwright finds the spec even inside ignored output. To keep it, copy `width.spec.mjs` into your Playwright test directory and set `WW_TARGET` to a local HTML path relative to the working directory. On PowerShell, set `$env:WW_TARGET = 'examples/fixed.html'` before running Playwright.

## Check your own page

```sh
npm run scan -- ./page.html --from 320 --to 768 --height 800 --out artifacts/home
```

| Option | Default | Meaning |
| --- | --- | --- |
| `--from` / `--to` | 375 / 430 | First and last CSS pixel widths, both included |
| `--height` | 560 | Fixed viewport height in CSS pixels |
| `--out` | `width-witness-report` | A **new** directory for each run |

Dimensions are integers from 100 through 3840. Use a narrow range for quicker feedback. Exit codes are `0` for a clean scan, `1` for overflow and `2` for a usage or execution error. A failed command can leave an incomplete directory. Choose a new path on retry.

## What you get

- `index.html` shows the width strip and links to the first 32 selected viewport screenshots. Keep the PNGs next to the report.
- `results.json` includes every measurement, affected intervals, peak overflow per interval and all selected widths.
- `width.spec.mjs` checks the first and last failing width of each interval plus their immediate neighbors inside the scan. A clean scan selects the two endpoints. Rerun the full scan to catch new failures elsewhere.

## Scope

Width Witness measures `document.documentElement.scrollWidth` against `clientWidth` in desktop Chromium after the page loads and fonts settle. It reuses one page for the scan. Each generated test opens a fresh page. A positive difference means document overflow. It does not identify the offending element or detect clipped text and nested scrollers.

A visible scrollbar in a headed browser can reduce the viewport width. Use **trusted, static, standards-mode HTML** with local assets. Page JavaScript is disabled and network access is offline. URLs, authenticated apps, animations, lazy content and mobile device emulation are outside the intended scope. Screenshots show the viewport at the top of the page. Review them before sharing. Keep private inputs and output directories out of version control.

Run `npm test` to exercise the CLI, fixtures and generated spec. No API key or service is required.

## Project information

[Contributing](CONTRIBUTING.md) · [Report a vulnerability privately](SECURITY.md) · [MIT license](LICENSE)
