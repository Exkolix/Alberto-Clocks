# Handoff (Thu 10 Dec 2026, morning): read after CLAUDE.md

Submission is **today (Thu 10 Dec)**. The site is feature-complete; what remains is cleanup, the report package, and cross-browser checks.

## State of the site (all pushed to `main`)
- Every screen built (Home, Products, Price List, Technology, Store Locator + Contact, Gallery, Support, About, Site Map) plus popup, menu, ticker, visitor count.
- Real/AI photos are placed everywhere: 12 pieces (all 12 now have `.jpg` + a `tint`), 3 collections, 4 services, About workshop, hero poster, window backdrop, gallery g1-g12. Hero video is `assets/video/hero2.mp4` (Home already points at it).
- Home and menu share `assets/img/collections/{vintage,luxury,smart}.jpg`.
- Tested in headless Chrome only (no console errors, no 404s at last run). **Not tested:** Firefox, Edge, Safari, real phone, real GPU smoothness (Obash felt some lag; blur effects on the menu were removed, cause not confirmed).

## Cleanup for submission (NOT done yet, do on request)
Delete candidates (nothing references them):
- `assets/img/**/*.svg` placeholders now replaced by `.jpg` (keep `assets/img/logo-mark.svg`, it is the header logo). Leftovers: `collections/sport.svg`, `watches/{abyss-diver-300,solar-trail,velocity-racer}.svg`, `gallery/g13.svg`, `g14.svg`.
- `tools/make-placeholders.js` is only useful for SVG placeholders (could go, or stay as a dev tool). `tools/bundle.js` MUST stay (keeps double-click mode working).
- Dev-only files: `team.txt`, `docs/TEAM-GUIDE.md`, `docs/GALLERY-BRIEF.md`, `docs/reference/`, `CLAUDE.md`, this file, `.gitignore`. Decide what the zip should contain; `README.txt` is dev notes and should become the real `ReadMe.doc` content (install steps, how to run, browsers, folder map).
- After deleting SVGs, re-run `node tools/bundle.js` and re-check there are no 404s (headless Chrome, load each route).
- Do the cleanup in a **copy** (e.g. `submission/`) or a tagged commit so the working repo stays safe. Never delete without Obash saying so.

## Other deliverables still open (per `original-brief.txt` in the brief)
1. Project report: problem definition, design specs, diagrams, source listing, test data, install instructions.
2. Diagrams (site map / navigation flow, maybe data flow of router + JSON).
3. `ReadMe.doc` (inside the zip).
4. Demo video (screen recording of the site).
5. Final zip (site + ReadMe.doc + report + video; optional hosted URL).
Required features checklist from the brief: logo+menu, line-ups with watch lists, detail popup, price list, gallery, site map/about/contact (email, address, phone), bottom ticker (date, time, geolocation), visitor count beside logo top right, menu hover/active colour, fade transitions, works in leading browsers (IE not supported: say so in the report).

## Decisions to remember
- Style rules in CLAUDE.md still apply to our own copy (no badges/chips, no stat rows, no Geneva/CHF, USD, three cities). Real brand text appears on some photo dials (IWC, PEROZ, RELIC, etc., gallery and Luxury card); Obash said not to edit photos, so leave them.
- Home collection cards: big, square-cornered, slide up (no fade). Menu Collections tiles: fade in one after the other, Luxury then Vintage then Smart.
- Visitor counter is browser-only by decision.
- Obash is token-limited and wants brief replies; only build when he clearly asks.
