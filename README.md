# Yoshlar Ventures — San Francisco

Production frontend candidate, 2027-01-01. A standalone, host-independent redesign of the December 19 editorial prototype. No third-party runtime dependencies, analytics, API keys, framework lock-in or network calls beyond ordinary outbound links.

## Run

Node.js 20+:

```sh
npm run build
npm test
cd dist
python3 -m http.server 8000
```

Open http://localhost:8000. The static output in dist/ is generated locally and is not checked into Git. Host it at a domain root with directory-index support (not a subdirectory).

## Hosted staging

The GitHub repository is intended for a separate review deployment, not the official domain. A multi-stage Dockerfile builds the site and runs a dependency-free Node static server (`PORT` defaults to 3000). It serves index routes, proper 404 responses, a health endpoint (`/healthz`), basic browser security headers and noindex by default. To preview the server locally, run `npm run build && npm start`.

## Structure

- src/build.mjs — static page generation; layout, content and routes
- src/founders.json — editable source data from the previous prototype
- public/styles.css — typography, semantic color tokens, layout, responsiveness and focus states
- public/app.js — progressively enhanced directory, navigation and accessible image gallery
- public/assets/ — previously acquired office photography, portraits, logo and self-hosted open fonts
- tests/site.test.mjs — repeatable build, route/link/asset and semantic checks
- dist/ — generated 16-page site

## Deployment boundary — do not overwrite the official site yet

The existing production site and the previous ChatGPT Site were not changed. The official waitlist is currently linked at https://sf.yoshlarventures.uz/apply; this replacement does not collect application data or send requests. The link is appropriate for this independent build, but **would loop if the new site's /apply page replaced the existing /apply route on that same host**. Integrate the current application backend into the production repo, retain its route, or supply a verified application endpoint:

```sh
YOSHLAR_APPLY_URL=https://verified-application-host.example/apply npm run build
```

Set YOSHLAR_DEPLOY_ORIGIN when building an actual deployment; the generator rejects an application URL that would point back to the replacement /apply route on that origin.

Obtain production repository/hosting access, confirm the existing routes (including application APIs, validation, privacy, anti-spam and error handling), and integrate before changing DNS or deploying. The user confirmed that Azim, who heads the project, authorized reuse of the official photographs and branding in this review site and public source repository. Verify current founder content before production release. Existing profile descriptions and portrait/media files are the Dec 19 prototype's archived material, originally obtained from the official site; they have not been reverified individually. Founder fundraising numbers and investment claims are omitted from the public source and pages until the organization verifies them. The current live application is an outbound link; its actual submission was not tested.

## Design decisions

See [the art-direction brief](design/ART-DIRECTION.md), the [editable Figma foundations](https://www.figma.com/design/G2TBO9V933BcdJ3134zjMV), and the procedural Blender artwork in design/render-bridge.py. The illustrative globe was rendered locally and is not an archival photograph.

- Light ivory canvas, charcoal/forest neutrals, muted burnt-orange accent; orange reserved primarily for key actions and selected display.
- Original logo; authentic photos of the office and founders instead of generated imagery. Fonts are licensed under included OFL files: Fraunces, DM Sans, DM Mono.
- Hero establishes people and place; office explanation, featured founders, documentary photo archive and application handoff.
- Searchable, filterable 11-profile directory and stable individual profile routes, with no-JS fallback.
- Gallery has 19 archival photos, native modal, keyboard navigation, Escape dismissal, focus recovery and a standalone no-JS gallery archive.
- English-only, matching the previous design. Mobile navigation, reduced motion, local typography and no compulsory JavaScript to read content.

## QA, 2027-01-01

Passed 7 automated tests, including runtime server responses and the following six static checks: all 16 expected routes and unique profile slugs; internal links including anchors and assets; static founder profiles; 19 photo assets; application handoff (no local collection); page headings/navigation. Node syntax checks passed. Declared key foreground/background color pairs passed 4.5:1 contrast (minimum tested 5.16:1).

Manual Chrome preview checks: desktop at ~1363 CSS px (hero, directory, profile, waitlist, gallery); directory Robotics filter 3 matches, a nonsense query zero, Defex one; clicked through to Husan Mavlonov profile; modal next photo 1/19 → 2/19, Escape closed and restored focus. Narrow iframe-based tests at 320 and 390 CSS px showed no horizontal overflow; 390 directory, mobile menu open and Escape close passed. Font assets loaded. Refined bridge artwork, featured founder storytelling, and gallery reviewed at desktop and narrow iframe widths (320, 390, 590 CSS px, no horizontal overflow); corrected word separation on mobile headings. Real phone hardware, full browser matrix, 200% zoom and screen-reader review not completed. No production application, deployment or accessibility-compliance claim. Original source checkouts remained unchanged.

## GitHub Pages review fallback

Railway project creation was blocked by the expired trial. For free static review hosting, run `npm run build:pages` to produce the static project site under `/yv-web/`. The builder rewrites and verifies internal links, gallery images and fonts, and includes noindex metadata and .nojekyll. The generated files are published from the separate `gh-pages` branch (root). Enable **Settings → Pages → Deploy from a branch → gh-pages / (root)**. The GitHub Pages URL is expected to be https://imamatdin.github.io/yv-web/ once publication succeeds; this is not the official site. Rebuild and update the generated branch for future changes. The normal root-domain build remains `npm run build`.
