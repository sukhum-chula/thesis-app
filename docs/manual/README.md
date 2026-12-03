# User manual source

The user manual (คู่มือการใช้งาน, Thai) is kept **one PDF per edition**, named by month:
`../user-manual-th-YYYY-MM.pdf`. The current edition is built from `manual-th.html`; an older
edition's source is frozen as `manual-th-YYYY-MM.html` so its PDF can be rebuilt. Editions so far:
`2026-10` (17-step defense, บ.4 uploaded in the system), `2026-11` (12-step defense, บ.4 via
iThesis) and `2026-12` (16-step defense with the graduation documents — matches app `APP_VERSION`
"Dec 2026"). Each is a paged.js document laid out for A4.
Images are shared: when a shot changes, add it under a **new number** so older editions keep theirs. Screenshots are in `img/`, numbered in the order they appear in the
HTML. `../screenshots/manual-*.webp` are WebP copies of the same shots; replace both when retaking one.

```bash
cd docs/manual
npm install          # pagedjs + playwright-core (separate from the app's dependencies)
npm run build        # current edition → ../user-manual-th-<CURRENT_EDITION>.pdf
node build.mjs 2026-10   # rebuild an archived edition from manual-th-2026-10.html
```

The build drives a locally installed Chrome (default `C:/Program Files/Google/Chrome/Application/chrome.exe`,
override with `CHROME_PATH` — on the Ubuntu checkout `CHROME_PATH=/usr/bin/google-chrome npm run build`). It needs network access for the Sarabun font from Google Fonts.
After a build, check the page count it prints and look over the pages you changed, since a
taller screenshot can push a step onto its own page.

The manual describes workflow behavior (step order, checklists, which forms are uploaded where).
When a change to `AGENTS.md` changes what a user sees, update the manual and retake the affected
screenshots. For a new edition: copy `manual-th.html` to `manual-th-<old edition>.html`, edit
`manual-th.html` (cover date included), bump `CURRENT_EDITION` in `build.mjs`, and build.
