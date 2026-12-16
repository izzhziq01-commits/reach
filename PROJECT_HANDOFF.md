# REACH. · Project handoff

## Current production

REACH. is the bilingual 1850–2100 exhibition at `/Users/izzhziq01/codex/ux design/disconnected`. The prior 1985–2100 site supplied the simulator, archive references, local server and test setup. Its visual evidence remains in `screenshots/`. The original redesign evidence lives in `screenshots/redesign/`. The transmission update evidence lives in `screenshots/payoff/`. The physical interaction update is in `screenshots/physical/`. The production build accepts the deployed address in `REACH_PUBLIC_URL` for social previews and retains relative asset paths for site hosting.

The current route follows eight representative scenarios in 1850, 1870, 1985, 2000, 2005, 2026, 2040 and 2100. The four earlier prototype scenes for 1920, 1995, 2015 and 2070 remain in the source catalog, assets and historical evidence. The exported primary `eras` array does not include them.

The opening uses local identity prompts or fictional example names. The flexible invitation defaults to “I’d love to meet you someday.” The ending compares eight simulated delivery or connection times beside the two names, with the original letter when one was written. The illustrated packet-mail scenario runs from Liverpool via Halifax to Boston in 14 days. [Current production evidence](PRODUCTION_QA.md)

## Code map

- `src/app.mjs` owns focus, session state, event delegation, delivery playback, keyboard and touch controls, and render coordination.
- `src/travel.mjs` owns charging, the committed crossing and the release latch. A hold reaches exactly one adjacent era after 1.2 seconds of charge. Motion and audio receive the same frame timing.
- `src/audio.mjs` has master, ambience, travel and artifact buses. Era pitch and filter values interpolate during transit. Muting and visibility changes release the mix. A local speech voice is used only if available for the optional voice preview.
- `src/early-eras.mjs` and `src/early-devices.mjs` add a fold-address-seal-stamp letter, duration-sensitive Morse, simulated operator and one-way callback pager.
- `src/devices.mjs` retains the rotary pointer dial, SMS multi-tap, desktop messenger, smartphone channels, spatial draft, representative and intention approval. The Nokia’s physical key hotspots follow the actual handset photograph.
- `src/physical-scenes.mjs` specifies the allowed device-specific preparation sequence. `src/physical-view.mjs` renders movable parts and socket or assembly guides. `src/manipulation.mjs` handles pointer capture, flexible cable curves, waypoint checks, snap and return, holds and assisted keyboard gestures. The chapter enables the existing use panel after the physical sequence. A local reset preserves the message draft, completed dispatch and the rest of the exhibition.
- `src/journey.mjs` defines the illustrated route, delivery and connection times, and their labels. `src/transmission.mjs` and `src/transmission-art.mjs` schedule the outbound film and audio. The film pauses while the tab is hidden. `src/delivery-view.mjs` renders arrival status and the eight-era comparison.
- `src/hardware-view.mjs` registers the actual photographic Chester key and Model 500 dial components. Morse character acceptance uses a quiet interval between letters.
- `src/refinement.css` separates the artifact and control layout into distinct grid tracks and styles the delivery states and eight-row comparison.
- Explore inside (device anatomy, hotspots and the 3D viewer) and the per-era time comparison were removed on 2026-12-15 to keep first-time visitors on the message. The last version with them is commit 09630c6; a fuller local copy is in `REACH-explore-inside-archive.20261215/` next to this project.
- `src/staging.css` (2026-12-16) is the current art direction and overrides the older sheets, which load in `@layer base`. [Design system](DESIGN_SYSTEM.md). The version before it is in `REACH-art-direction.20261216/project/` next to this project.
- Final polish (2026-12-16, checkpoint in `REACH-final-polish.20261216/project/`): `handset()` in `src/devices.mjs` draws the unlocked 2026 phone that holds every sending method and, afterwards, what was sent. A step's `tip` in `src/physical-scenes.mjs` is the part's real contact point; the ring is drawn there and `pull()` in `src/manipulation.mjs` brings the part onto it. `src/intention-wave.mjs` draws the 2100 response to the chosen words and tone. `galleryNotes` introduce each gallery; `galleryAbout` holds the limits of the selection, shown under the photographs and on the Sources page. Wording written by the exhibit keeps its language pair (`chapter.sample`) until the visitor edits it. `tests/final-polish.browser.mjs` covers all of this.
- `src/views.mjs` composes the bilingual opening, each era, the date rail and the ending. `src/style.css` sets the redesigned composition and `src/device-base.css` supplies existing device-control primitives.
- `public/media/` stores the compressed original imagery, credited archives and fonts. `dist/` is produced by copying native modules and assets with no runtime CDN.
- `tests/session.test.mjs` and `tests/browser.mjs` cover travel, chapter actions and local privacy. `tests/build.test.mjs` checks that the production build is complete and carries nothing from the removed anatomy.

The date rail reflects visits and dispatches. Previous era is available after the first crossing. The 2026–2040 transition labels the speculative future inside the audiovisual cut. Delivering the 2100 intention unlocks the ending, which starts on the next completed hold.

## Limits


Reference listening, the exhibition rig and calibration of speaker volume on site remain outside the verified work. See [reference notes](REFERENCE_ANALYSIS.md), [asset manifest](ASSET_MANIFEST.md) and [the current QA report](PRODUCTION_QA.md).
