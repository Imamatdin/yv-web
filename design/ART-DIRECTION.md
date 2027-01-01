# Art direction: Across the Pacific — 2027-01-01

Owner review: Azim / Yoshlar Ventures SF. User explicitly requests a light site with **no visual boxes anywhere**, no generic cards and intentional creative craftsmanship. Existing official assets were authorized for reuse; preserve the waitlist handoff and founder content.

## References and decisions

Reviewed supplied screenshot references (illustrated Arbor/Corniche/Canopy endings, Derek's flock, computational ASCII/dither work, Claude developer pixel character, cinematic technology scenes), plus the public sites below on 2027-01-01. We borrow principles, not templates, artwork, mascots, or proprietary interfaces.

- Stripe Press (https://stripe.press/book/scaling-people): typographic rhythm, readable editorial notes and object-led composition.
- DesignBookmark Motion (https://designbookmark.com/motion), Movin (https://movin.design/), 60fps (https://60fps.design/), Animate UI (https://animate-ui.com/): investigate purposeful motion, state clarity and responsive interaction. Implement original lightweight CSS/canvas motion; no copied components or dependencies.
- Memorables (https://memorabl.es/), Refero (https://refero.design/), Mobbin (https://mobbin.com/), 21st (https://21st.dev/): visual direction and shipped interaction patterns; not a pattern library as the final design.
- DjectStudio (https://djectstudio.com/), Slidshift (https://slidshift.com/), Shotreel (https://shotreel.app/): composition, presentation and film sequencing references; no template import.
- Neat Icons (https://neaticons.com/), Logosystem (https://logosystem.co/), SVGL (https://svgl.app/), Component Gallery (https://component.gallery/): restraint in iconography, marks and semantic controls. Preserve Yoshlar's official logo and use text arrows rather than a decorative icon library.
- Claude developer site (https://claude.dev/): developer culture and playful detail; the user revised the companion direction to actual Clawd and Codex; Buildcored (https://buildcored.com/) demonstrates a small strolling Clawd. Use first-party artwork, not copied site code or an imitation, with restrained hover movement and text fallbacks. No endorsement.
- CSS Design Awards, Dec 2026 and other 2026 entries: cinematic, typographic, WebGL and motion-led work. Use motion as an accent, not a mandatory scroll experience.

## Acceptance contract

- Continuous paper and ink composition; no cards, raised panels, border-enclosed controls, pills, bento grids or boxed section fills. Images are editorial photographs, not card backgrounds. Use purposeful whitespace, horizontal reading rules only where useful, scale shifts and an illustrated full-width ending. Preserve official logo even though its mark has a square silhouette; focus outlines are essential accessibility indicators, not layout chrome.
- Home: broad typography, one authentic full-bleed documentary photograph, geographically accurate illustrated Pacific atlas, editorial founder register, one-at-a-time photo archive and a memorable Golden Gate footer. The two developer companions are incidental, using first-party Clawd and Codex imagery; no fabricated affiliations.
- All 16 routes, 11 founder profiles, search, category filter, 19 photos, mobile menu, lightbox and official application link remain functional. No data collection. Desktop single line directories adapt to readable stacked rows. Text actions are underlined or arrow-marked, keyboard focus obvious, touch targets normally 44px. Modal occupies the whole viewport rather than a floating box.
- English only. 320/390/768/1440 px reflow, keyboard checks, reduced motion (no looping programmatic animation); no hover-exclusive content. All art is decorative or explicitly labeled with text alternatives. Maintain 4.5:1 contrast for body copy.
- Confidence: founder profile data and photos remain the previously acquired official archive, not newly verified claims. No production domain/DNS change. The separate Pages review uses noindex. No new third-party JS dependencies.
- Prior editable Figma token specimen: https://www.figma.com/design/G2TBO9V933BcdJ3134zjMV (previous foundations, not a current full-page mockup). Original Blender source remains in design/render-bridge.py as history; page now uses a static geographic atlas.
- Rollback: original commits remain in history. Deploy the current static build using the separate gh-pages branch.

## Companion asset provenance / 2027-01-01
- Clawd still: https://claude.ai/images/clawd/core/Clawd-Still.png (official Anthropic artwork, unmodified source stored as public/assets/clawd-still.png after live hotlinking failed; displayed via a clipped image).
- Codex: https://persistent.oaistatic.com/codex/pets/v1/codex-spritesheet-v4.webp (official public Codex pet CDN; 8×9 atlas, 192×208 cell, as documented at https://github.com/openai/codex/blob/main/codex-rs/tui/src/pets/catalog.rs and asset_pack.rs; display the first idle cell).
- The original Clawd image is stored unmodified for the review build; the Codex atlas is externally referenced rather than redistributed. No partnership claim; verify vendor permissions before production. The footer uses a reduced-motion-safe hover/focus lift, and text links if remote artwork is unavailable.

## Atlas revision — 2027-01-01
- Mobile feedback: the abstract circle did not communicate geography, and its play action had no practical purpose. Removed both; no new interaction, border, or boxed UI.
- Natural Earth, `ne_110m_land.geojson` (blob 04811d72fff2701ec67587e30ad8942675b511e3) and `ne_110m_lakes.geojson` (blob 1225bab890f0b29f19089f9ce36820407ee34913), from https://github.com/nvkelso/natural-earth-vector/tree/master/geojson; public domain per https://www.naturalearthdata.com/about/terms-of-use/. Original map rendering uses green ink stipple and copper path on the existing paper token.
- City label anchors are computed from the destination coordinates. No travel routing claim. On narrow screens the artwork extends to the viewport edges; caption remains within the text gutter. Keep both endpoints and caption visible without JavaScript.

## Living city / founder stories — 2027-01-01
- Task owner: Imamatdin, review by Azim. Extend the accepted ivory, ink and copper design; no bounded cards, pills, overlays or new page theme. Existing atlas and the 19-photo gallery remain unchanged, including their accessibility and navigation.
- City clocks: local 24-hour time plus weekday via IANA zones (America/Los_Angeles, Asia/Tashkent), minute updates, no time/location API and no stale fake no-JS values. The SF illustration is color-graded based on approximate solar elevation, not weather or a literal live photograph.
- Seven original procedural bird silhouettes take off, move as a group, land on the illustrated bridge and perch. Scene-space coordinates follow the aspect-ratio/object-fit crop on mobile. Canvas is decorative; motion stops offscreen, in hidden tabs, and with the pause action or reduced-motion preference. No new image assets.
- Mascots: preserve the two official artworks, separate outbound vendor links, text fallbacks; Codex's waving frames reference row 3 of the official sprite atlas (https://github.com/openai/codex/blob/main/codex-rs/tui/src/pets/model.rs). A short greeting sequence moves the sprites closer, waves, huddles and separates; no fabricated hand motion or new versions of the character art. A quiet repeat action is available only when both images load; reduced motion offers an immediate static huddle instead.
- Founder editorial: original authorized portraits, one lead feature and two asymmetric short stories, no card backgrounds. Four individual profiles include sourced, editorially written product stories (see src/stories.json). Official site and founders' own company sites reviewed 2027-01-01. No fake quotations, new biographies, metrics, investment claims or image sourcing. Existing roster of eleven named profiles matches the official site's named portrait list; the official homepage's KPI says twelve, so avoid stale count in the CTA and resolve with the owner before production.
- Out of scope: photo essay until user supplies approved photographs; SF neighborhood map until a public office location and actual useful places are supplied. No guessed founder hangouts.
- Acceptance: English, paper theme, 320/390/768/1440px, legible real text, 44px mobile actions, existing keyboard focus, natural static fallback if JS/assets fail, motion consent via pause + reduced-motion, unchanged 16 routes/official application handoff. Tests cover zone and DST calculations, solar phase, bird path continuity/visibility, regenerated pages, story references and asset/link integrity.
- Review and rollback: use the separate Pages build and Git histories; do not overwrite the organization's production host. Final production brand use, content edits, roster and interviews remain subject to owner review.
