# REACH. Phase 00 baseline audit

**Audit date:** 3 December 2026, Asia/Seoul.

## 1. Current project and version

The active checkout is `/Users/izzhziq01/codex/ux design/disconnected`. Despite its folder name, the running exhibition identifies itself as **REACH. — 250 Years of Human Communication**. The baseline is the complete working tree captured at `main`, commit `f0f777d`, with the untracked `.netlify/` directory. Git showed no modified or staged tracked files before the audit. The local tracking ref matched `main`. Remote state was outside this local audit.

The recent sequence was the REACH. rebrand (`4df1332`), the initial GitHub upload (`4575415`), the history merge (`c2cec91`), the Pages workflow (`e90a6ba`), and the artifact-action compatibility fix (`f0f777d`). The separate `/Users/izzhziq01/codex/reached` repository contains only an initial commit and `.gitattributes`. It is not a runnable alternative.

No `CLAUDE.md` or `AGENTS.md` was found in the active checkout or its workspace parents. The matching Claude project directory had no discovered instruction or memory Markdown in the checked paths. Private agent session logs were outside scope. Git and file contents establish what is present. They do not establish which agent authored each interaction.

### Existing notes and deployment

`README.md` and `PROJECT_HANDOFF.md` are the entry points. `DESIGN_SYSTEM.md`, `ASSET_MANIFEST.md`, `HISTORICAL_RESEARCH.md`, `SPECULATIVE_DESIGN.md`, `PRODUCTION_QA.md`, `QA_REPORT.md`, `PHYSICAL_QA.md`, `REFERENCE_ANALYSIS.md` and `docs/` cover design, licensing, research, archived QA and 3D plans. Some early QA documents describe a wider prototype timeline. Treat those screens as legacy unless they also appear in the active era list.

`.github/workflows/pages.yml` builds on Node 22 from `main`, runs unit tests, and deploys the `dist/` artifact with upload-pages-artifact v3 and deploy-pages v4. `REACH_PUBLIC_URL` supplies absolute social metadata. `.netlify/` is untracked local tooling state and was preserved privately. The audit performed no pushes or deployments.

## 2. Architecture and asset inventory

This is a static HTML/CSS and native JavaScript ES-module exhibition, driven by Node scripts with no application framework or backend. The lockfile pins Three.js 0.187.0 and Playwright 1.65.1. `index.html` is the entry point and import map. `scripts/serve.mjs` serves development and production previews. `scripts/build.mjs` assembles HTML, modules, media and the Three.js dependency closure into `dist/`.

- `app.mjs` coordinates rendering, event dispatch, focus, session state and transitions. `session.mjs` handles chapter data and multi-tap composition. `archive.mjs` and `early-eras.mjs` define era metadata. `locale.mjs` provides shared EN/KR copy.
- `views.mjs` renders cover, onboarding, departure, chapter layouts, comparison and credits. `devices.mjs`, `early-devices.mjs` and `hardware-view.mjs` provide device interfaces, including the photographed telegraph and rotary controls.
- `physical-scenes.mjs` defines ordered steps, coordinates, acceptance radii, constraints, holds and sound cues. `manipulation.mjs` handles pointer capture, drag, selection, snapping and assisted gestures. `physical-view.mjs` renders the workbench.
- `travel.mjs` handles charge, commit and release lock. `journey.mjs` defines simulated durations. `transmission.mjs`, `transmission-art.mjs` and `delivery-view.mjs` handle the audiovisual outbound film, arrival and comparison. `audio.mjs` generates sound with Web Audio synthesis.
- `viewer3d/` contains procedural Three.js geometry and shared render, camera, separation and selection logic. `anatomy.mjs` provides photo-based fallback and Nokia photographic layers. `style.css`, `device-base.css`, `physical.css` and `refinement.css` control global and individual layouts.
- `public/media/` contains 60 JPGs, 39 WebPs, one PNG, two WOFF2s and two font license text files, organized into cover, era, product, physical-device, object and font assets. Audio and animations are authored in the code. There are no standalone audio or model files in this media inventory. `screenshots/` is evidence from earlier revisions.

## 3. Backup and recovery

**Verified local snapshot:** `/Users/izzhziq01/codex/REACH-phase00.LvPIS1/snapshot`.

The complete directory was copied using macOS `ditto` into a private temporary-name directory under the workspace. It includes hidden files, Git metadata and history, untracked `.netlify/`, local dependencies and build output, source, media, procedural models, tests and existing documentation. The audit report and new evidence were created after the snapshot. A recursive `diff -qr` found no differences at capture time; `git fsck --full` succeeded and reported dangling blobs without corruption. The snapshot was then copied separately and used to run the tests, which exercises actual recovery. The parent backup directory is local and must be kept private.

Restore to a **new empty folder**. Verify it before choosing whether to use it as your working checkout.

```sh
snapshot='/Users/izzhziq01/codex/REACH-phase00.LvPIS1/snapshot'
restored=$(mktemp -d '/Users/izzhziq01/codex/REACH-restored.XXXXXX')
ditto "$snapshot" "$restored"
diff -qr "$snapshot" "$restored"
git -C "$restored" status --short --branch
cd "$restored"
npm run dev
```

Stop the audit dev server first if it still occupies port 5173.

## 4. Era-by-era baseline

The core per-era state is an ordered physical setup followed by era-specific device state, outbound playback and receipt. The UI uses localized instructions, visible grips/targets and keyboard assistance. Successful setup advances the step; a rejected placement returns the part or cable. Holds have per-step durations. INSIDE and COMPARE are distinct modes. The times below are simulated communication times and are separate from animation lengths. Device and ambient cues are synthesized.

### 1850 · Handwritten Letter · 14 days
Blue-gray paper workbench with pen, inkwell, stationery, seal and postage. Dip the pen, compose, fold, insert, seal, turn, address, mark postage and post. Draft content gates folding. Paper and closure sounds accompany the steps. The film shows Liverpool, Halifax and Boston and five dated packet-mail stops. This joins `early-devices`, shared manipulation and the postal-specific `journey`/transmission rendering. Keep the physical ordering, personalized envelope and exact route milestones.

### 1870 · Telegraph · 20 minutes
Rust workbench with a photographed Chester key, binding post and wire. Seat the line lead, then tap or hold the physical key for dots and dashes. The guide advances through the prescribed MEET pattern and rejects wrong input; a ready tape unlocks sending. The registered key lever moves independently of the stationary base. Telegraph tones and visual pulses represent wire transmission. `hardware-view`, `early-devices` and `app` share timing and geometry. Keep pointer/Enter timing and Space separation. Arbitrary text-to-Morse composing is outside the implemented guided exercise.

### 1985 · Rotary Telephone · 12 seconds to connect
Apricot scene with a modular wall jack, cord, handset and registered Model 500 dial photographs. Connect the line, lift the receiver, use the address book and dial the demo number. A clockwise drag and spring return represent pulse dialing. The state validates the full number before connecting. Dial tone, dial-return and ring cues support the live connection scenario. Keep dial hit zones, rotation bounds and cable/receiver geometry.

### 2000 · Nokia 3310 · 15 seconds
Pale blue-green handset stage with a gray handset, rear cover, SIM, battery and keypad. Slide off the cover, seat the SIM and battery, close the cover, turn the handset, hold its small power key and complete the menu and SMS composer. The setup enforces target geometry and a boot delay. The keypad supports multi-tap character grouping and an alternative text entry path. INSIDE pairs a procedural 3D model with a photographed layer study, separation and labeled parts. Preserve both studies, their separate rendering lifecycles, the 160-character scenario and the key registration.

### 2005 · Desktop Messenger · 3 seconds
Dark tower hardware and a photographed CRT on a deep teal stage. Connect IEC power and Ethernet to separate ports, press the switch, then launch Messenger, sign in as guest and open the recipient chat. Cable paths animate and wrong ports reject the plug; boot delays gate the desktop interface. Power and contact sounds cue setup. The demonstration uses simulated network link and presence. Keep the port hit geometry, wire anchors, signup-free compose flow and keyboard access.

### 2026 · Smartphone · 2 seconds default, 8 seconds video connection
Coral stage with a contemporary slab, charger puck and lock surface. Align the MagSafe-style charger and swipe up from the charging state. Choose text, voice note, video call, group or location. Mode-specific interfaces share the same delivery engine. The scene uses a snap/charge response and lock cue. The main walkthrough tested text. A separate browser run checked voice preview state and delivery, video connection, group delivery and location sharing with the expected durations. Preserve channel-specific labels and the distinct video duration.

### 2040 · AR Glasses · 1 second
Sand-toned optical stage with frame, dock and separate alignment depths. Undock, bring the frame into viewing position, hold the reticle to calibrate, choose the contact and explicitly approve wording. Spatial cues accompany the dressing and the simulated inbox transfer. The glasses interface is a labeled speculative scenario. Keep positional depth, approval and cancellation, device assets and INSIDE annotations.

### 2100 · Neural Communication · instant
Muted cuff, case and illustrated ear. Lift, position and hold calibration, then select person, intention and tone. Review wording, cancel or approve, and transmit. Position/hold sounds and the outbound film still play even though simulated delivery is instant. Final delivery gates the last Space crossing. This is labeled fiction with explicit consent and no actual sensing. Keep the review state, completion gate and distinction between visual elapsed time and delivery duration.

## 5. Preservation inventory and revision strategy

- **KEEP** the single-hold adjacent-era navigation, short-hold cancellation, keyboard/phone controls, correct focus restoration, localized timeline, menu actions, sound preference, two-name onboarding, literal input escaping, eight-era delivery comparison, and local Reset. Preserve all device-specific setup sequences, asset stacks, cues and durations described above. See the testing section for evidence and coverage boundaries.
- **KEEP** the photo and 3D studies as complementary modes. Preserve the one shared viewer, lazy load, detach/reattach behavior and WebGL fallback. Do not treat the Nokia's photo layers as duplicates of its procedural geometry.
- **REFINE** selectively after approval. Add browser coverage for alternate smartphone channels and manual audio/accessibility checks. Keep device feedback and two languages synchronized if labels or styling are changed.
- **FIX** no blocking application defect reproduced on the exercised local routes. The hosted asset regression remains useful deployment test coverage. Earlier GitHub Pages missing-media behavior is a historical deployment issue; a local source test does not re-verify the live host.
- **MISSING / outside current implementation** real physical telecommunication, arbitrary Morse composition, real neural sensing and hardware audio calibration. The exhibit intentionally simulates these domains. These are not suggested feature additions for Phase 00.
- **LEGACY** 1920, 1995, 2015 and 2070 definitions and corresponding artwork/handlers remain for four archived eras. The separate `reached` checkout, archived recordings and prior QA remain untouched.

For the next approved revision, change copy in the locale/view that owns it and keep shared palette/layout changes confined to the relevant CSS rules. Reuse existing photographs, transparent parts, font files, cues and models. Changes to stage indexing, hold timing, hotspot coordinates or photo aspect ratios must be tested across the affected era and on touch/keyboard. Changes to global layers, input handlers, sound lifecycle or shared viewer mounting can cause cross-era regressions. Compare new captures with this baseline and exercise the primary and alternate routes. Use the current working files and the saved snapshot as the comparison pair when Claude and Codex notes disagree; preserve both histories and avoid attributing behavior to an agent without evidence.

## 6. Baseline screenshots

All captures below came from this audit's local Chrome session. The [contact sheet](../../REACH-phase00.LvPIS1/baseline-contact.jpg) shows the cover, onboarding, each delivery state and both endings. Full-size evidence is in `/Users/izzhziq01/codex/REACH-phase00.LvPIS1/baseline-screenshots/`.

- [Opening](../../REACH-phase00.LvPIS1/baseline-screenshots/opening.jpg) and [onboarding](../../REACH-phase00.LvPIS1/baseline-screenshots/onboarding-empty.jpg)
- [1850 paper composition](../../REACH-phase00.LvPIS1/baseline-screenshots/1850-composition.jpg) and [1870 pressed telegraph key](../../REACH-phase00.LvPIS1/baseline-screenshots/1870-key-depressed.jpg)
- [1985 turning dial](../../REACH-phase00.LvPIS1/baseline-screenshots/1985-dial-rotating.jpg) and [2000 SIM placement](../../REACH-phase00.LvPIS1/baseline-screenshots/nokia-sim-install.jpg)
- [2005 power cable](../../REACH-phase00.LvPIS1/baseline-screenshots/2005-power.jpg) and [2026 charger drag](../../REACH-phase00.LvPIS1/baseline-screenshots/2026-dragging.jpg)
- [2040 glasses lifting](../../REACH-phase00.LvPIS1/baseline-screenshots/2040-lifting.jpg) and [2100 cuff alignment](../../REACH-phase00.LvPIS1/baseline-screenshots/2100-aligned.jpg)
- [Desktop ending](../../REACH-phase00.LvPIS1/baseline-screenshots/ending.jpg) and [Korean mobile ending](../../REACH-phase00.LvPIS1/baseline-screenshots/ending-korean-mobile.jpg)

## 7. Test results, issues and limitations

| Check | Result |
| --- | --- |
| Snapshot parity and Git integrity | Recursive copy comparison matched the original. Git object check succeeded. |
| `npm test` | 20 passed. Covers state, timeline, durations, input, assets/build and model contracts. |
| `npm run build` | Passed with the existing dependencies. Output assembled in the test copy only. |
| Development Chrome walkthrough | Passed all eight physical and transmission paths, EN/KR, long names, exact comparison durations, Space hold/release, returning to earlier eras, reset and sound toggles. No page exceptions, failed HTTP responses or unexpected external requests on this path. |
| Mobile responsive walkthrough | Passed the Korean checks at 320, 390, 768 and 1440 px. Covered touch input and long names. |
| Skipped-era comparison | Passed. Simulated delivery and the skipped-film route work, and untouched eras remain labeled as scenarios. |
| Supplemental Chrome runs | Passed the four alternate smartphone channels and canvas mount, separation, reassembly and detach for all eight eras. No page exceptions or failed HTTP responses. |
| Full 3D browser suite | Passed for all eight eras with Chrome’s default renderer, including selection, isolation, camera controls, Nokia photo mode, reduced motion, WebGL fallback and mobile layout. Only the launch flags differed in the test copy. The slower forced SwiftShader run was stopped after this suite passed. |
| Production media parity | All 104 files under built media match the source media directory byte for byte. |
| Screenshot review | Inspected the rendered cover and contact sheet. The 2040 post-delivery frame shows the low-contrast optical surface by design; the glasses product is visible in the workbench sequence. |

**Observed limitations.** Headless Chrome confirmed sound-toggle state and oscillator events for SMS arrival and rotary ringing. It did not establish audible output levels, whether every sound is perceptible on a physical device, or native speech voice availability. The checklist does not exhaust all input combinations, physical mobile hardware, assistive technology, browser engines or production hosting. The Pages asset failure documented previously was outside this local run.
