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
- `src/anatomy.mjs` contains verified photograph annotations and seven original Nokia photographic masks. The range moves each part continuously, starting with the rear battery cover. Inside also offers a photographed iPhone 16 teardown with detail zoom, a rotary functional diagram and labeled future concept plates.
- `src/viewer3d/` holds the 3D disassembly viewer used by INSIDE in all eight primary eras. `viewer.mjs` keeps one persistent WebGL canvas that `app.mjs` re-attaches after each render; `motion.mjs` holds the staggered separation and spring; `contract.mjs` checks every model; `models/<year>.mjs` builds each device procedurally with `models/kit.mjs`; `surfaces.mjs` adds procedural colour, roughness and bump maps to the shared materials. The viewer lights each model in a soft-box studio environment, with soft shadows and ambient occlusion (GTAO). On slow devices it falls back after a few slow frames to direct rendering without occlusion, with lighter shadows and a pixel ratio of 1. The Nokia keeps its photographic study behind a 3D model / Photographs switch. Without WebGL, INSIDE falls back to the still diagram.
- `src/views.mjs` composes the bilingual opening, each era, the date rail and the ending. `src/style.css` sets the redesigned composition and `src/device-base.css` supplies existing device-control primitives.
- `public/media/` stores the compressed original imagery, credited archives and fonts. `dist/` is produced by copying native modules and assets with no runtime CDN.
- `tests/session.test.mjs` and `tests/browser.mjs` cover travel, chapter actions and local privacy. `tests/viewer3d.test.mjs` checks the motion math and every model's contract; `tests/viewer3d.browser.mjs` drives the viewer in every model era. See the README for commands.

The date rail reflects visits and dispatches. Previous era is available after the first crossing. The 2026–2040 transition labels the speculative future inside the audiovisual cut. Delivering the 2100 intention unlocks the ending, which starts on the next completed hold.

## Limits

Every primary device now has an orbitable procedural 3D model with continuous separation, part selection, isolation and camera presets. These are interpretations, not engineering models. The four archived eras (1920, 1995, 2015, 2070) keep their earlier INSIDE views. The Nokia photographic study remains available as a second view. That study is photographic 2.5D, with masks derived from a verified flat lay. It supports continuous separation, part selection, isolation, close-up inspection and reassembly. The front and teardown images use different specimens. The asset audit did not find a verified, legally usable 3310 model with separately modeled internal parts. Many exhibit plate backgrounds are original generated editorial imagery, with verified real photographs used for the central Nokia study and other archival anatomy. Sources and licensing are credited in the site and manifest.

Reference listening, the exhibition rig and calibration of speaker volume on site remain outside the verified work. See [reference notes](REFERENCE_ANALYSIS.md), [asset manifest](ASSET_MANIFEST.md) and [the current QA report](PRODUCTION_QA.md).
