# Yoshlar Ventures — San Francisco

Experimental editorial redesign, 2027-01-01. A standalone, host-independent redesign of the December 19 editorial prototype. No third-party runtime dependencies, analytics, API keys or framework lock-in. The optional Codex sprite atlas is the only cross-origin asset request; all core content is self-hosted.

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
- design/render-route.py — deterministic geographic atlas illustration from Natural Earth land and lake data
- public/assets/ — previously acquired office photography, portraits, logo, self-hosted open fonts and a new original illustrated panorama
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

See [the art-direction brief](design/ART-DIRECTION.md). The previous [editable Figma foundations](https://www.figma.com/design/G2TBO9V933BcdJ3134zjMV) and procedural Blender artwork in design/render-bridge.py remain as earlier design history. The current site uses a static, original Pacific-centered atlas instead.

- Light ivory canvas, charcoal/forest neutrals, muted burnt-orange accent; orange reserved primarily for key actions and selected display.
- Original logo and authentic photos of the office and founders. The footer is an original AI-generated Golden Gate print-style illustration, not documentary imagery. Fonts are licensed under included OFL files: Fraunces, DM Sans, DM Mono.
- Continuous no-card typography and photographs; office explanation, Pacific-centered geographic atlas, featured founder register, full-screen documentary photo archive and application handoff. Two tiny footer companions link out to Claude and Codex. Clawd uses the unmodified first-party PNG downloaded from Anthropic’s public asset URL, stored locally for reliability because hotlinking failed. Codex uses the first-party public sprite atlas remotely rather than bundling it; these references are not endorsements or partnerships. The links remain usable as text when assets fail or JavaScript is off. The single optional lazy-loaded external image omits the referring URL. Confirm applicable brand permissions before production release.
- Searchable, filterable 11-profile directory and stable individual profile routes, with no-JS fallback.
- Gallery has 19 archival photos, native modal, keyboard navigation, Escape dismissal, focus recovery and a standalone no-JS gallery archive.
- English-only, matching the previous design. Mobile navigation, reduced motion, local typography and no compulsory JavaScript to read content.

## QA, 2027-01-01

Passed eight automated tests: all 16 expected routes with unique profile slugs; every internal link, anchor and asset; static profiles; 19 gallery photos; safe application handoff; semantic headings/navigation; server responses; and regression checks for the continuous layout, route, illustration and developer companions. The Pages build validates the /yv-web/ link, asset and gallery paths. CSS and JS filenames are content-fingerprinted to prevent stale cached assets after a Pages update. Node syntax checks also passed.

Manual Chrome preview checks: desktop ~1363 CSS px; original photo archive next action 1/19 → 2/19, Escape close with restored focus; Robotics filter three matches, nonsense query zero, resetting eleven; Husan Mavlonov profile navigation; legacy route animation (subsequently replaced by the atlas); footer illustration loaded; fonts loaded. Responsive iframe screenshots at 320, 390, 590 and 768 CSS px; mobile menu open and Escape close verified. Real mobile hardware, full browser matrix, 200% zoom and screen-reader review not completed; no production application, deployment or accessibility-compliance claim. The application handoff is unchanged.

## GitHub Pages review fallback

Railway project creation was blocked by the expired trial. For free static review hosting, run `npm run build:pages` to produce the static project site under `/yv-web/`. The builder rewrites and verifies internal links, gallery images and fonts, and includes noindex metadata and .nojekyll. The generated files are published from the separate `gh-pages` branch (root). Enable **Settings → Pages → Deploy from a branch → gh-pages / (root)**. The GitHub Pages URL is expected to be https://imamatdin.github.io/yv-web/ once publication succeeds; this is not the official site. Rebuild and update the generated branch for future changes. The normal root-domain build remains `npm run build`.

### 2027-01-01 — geographic atlas revision
Replaced the abstract wireframe globe and replay action after mobile feedback. The new static, borderless illustration uses Natural Earth 1:110m land and lake geometry (public domain; https://www.naturalearthdata.com/about/terms-of-use/), projected on an equirectangular Pacific-centered map. The line is a spherical great circle between Tashkent (41.2995 N, 69.2401 E) and San Francisco (37.7749 N, 122.4194 W); calculated distance 11,143 km, rounded to about 11,100 km. It is not an airline route. Labels are real HTML aligned to geographic endpoints. No JS or external map requests. Regenerate the image with `python design/render-route.py` (Pillow + NumPy). Original geographic data is preserved in design/. The review site retains existing application and gallery behavior.

### 2027-01-01 — living city and founder editorial revision
- `public/living-footer.js`: minute-aligned local clocks, approximate SF solar elevation, shade changes on the existing illustration, seven birds that take off/land, viewport-aware motion and an explicit pause control. It respects reduced motion and preserves content with JavaScript disabled; the clock runs without network requests.
- Both original companion assets remain linked to their respective companies. The optional four-second greeting uses Codex's official wave track and aligned sprite transforms to approximate a huddle; it is not a literal handshake. The user can repeat it or toggle a static huddle in reduced-motion mode. Failed images retain text links.
- `src/stories.json`: four sourced founder narratives based on the current official site and founder companies' published product descriptions. Three appear on the homepage; four are expanded on their own existing profile routes. No new portrait, invented quote or undocumented metric. Gallery unchanged; neighborhood map deferred until office details are verified.
- Validation: `npm test` passes all 13 tests; `npm run build:pages` validates all 16 routes. Browser review is separate from unit tests. The 320/390/768/1440px geometric bird crop test is not a screenshot or real-hardware test.

### 2027-01-01 — relief atlas / mobile composition
The original title/intro/photograph stack is now a coordinated two-column spread on desktop and a title/photo/intro sequence on phones. The geographic atlas is a Lambert azimuthal equal-area rendering using the existing Natural Earth coastlines and a real global elevation raster credited in `design/ART-DIRECTION.md`. It uses independently framed desktop and mobile assets selected by a native picture element, with real HTML place labels. The Pages build rewrites and checks the single-source srcset as well as the href/src and gallery paths. Regenerate both plates with `python design/render-route.py` (Python, Pillow, NumPy, SciPy; inputs in design/). All original founder, application, footer and photo archive interactions remain in place. The map is not a commercial flight itinerary or a navigational map.

### 2027-01-01 — separate phone and desktop editions
The canonical site uses the desktop stylesheet and independently authored mobile.css (media <=760 CSS px). Homepage image sources select a candid mobile photograph and a separately rendered vertical geographic relief plate; desktop keeps its landscape photo and atlas. The primary content and inner routes share source data and behavior. Explicit review-only homepage routes `/mobile/` (mobile design even on a laptop, capped at 390 CSS px) and `/desktop/` (desktop design, intended for wide displays) let reviewers inspect both independently. They use noindex and preserve local homepage navigation. There are now 18 generated HTML pages; the original 16 routes are unchanged. `npm test` and `npm run build:pages` run the acceptance checks.

The footer keeps all six original navigation destinations, arranged as a compact horizontal group on desktop and two short rows of three links in the illustrated footer’s upper margin on mobile. No layout selector is added. The canonical version automatically selects mobile at 760 CSS px or narrower and desktop above that threshold, including when the browser window is resized. No cookies or user-agent detection are required.
