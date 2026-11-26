# REACH. · Production QA

November 26, 2026 · Asia/Seoul

## Archived refinement audit

The earlier production build and eleven unit tests passed. The primary Chrome walkthrough, Korean viewport audit and modern read/alternate-ending check passed.

## Baseline

Chrome reproduced the 12-marker timeline, the telegraph’s detached key and control panel, and the letter panel’s duplicated status, low-contrast type and standalone wait control. The latest attachment contained the written brief only. The baseline screenshots were captured from the running production build. [Before · letter](screenshots/refinement/before-letter.jpg) · [Before · telegraph](screenshots/refinement/before-telegraph.jpg)

## Build at the time of the archived audit

- [Onboarding](screenshots/refinement/personalized-opening.jpg) uses localized sender, optional gender and recipient fields. The browser exercises Korean, long names, Unicode and literal punctuation. The visitor’s first letter appears verbatim in the ending. [Letter callback](screenshots/refinement/ending-letter-callback.jpg) · [Example when the visitor skips the letter](screenshots/refinement/ending-example-letter.jpg)
- The primary timeline, traversal, session and comparison use 1850, 1870, 1985, 2000, 2005, 2026, 2040 and 2100. A ten-second Space hold lands one era ahead and waits for release. Typing spaces, completing an artifact and opening a reply stay in the current era.
- Each communication reaches a story milestone for outbound transfer, the same thirty-minute human delay, return and opening. The rotary and modern video branches use a missed call and a callback. The displayed time totals come from the same scenario used for playback. [Time comparison](screenshots/refinement/final-time-comparison.jpg)
- The main Use composition gives headings, artifacts and controls separate grid tracks. The Korean responsive audit covers 320, 390, 768 and 1440 px. It checks heading overlap, document overflow and the scene ink-to-background contrast ratio. The mobile Chrome simulation operates the letter and telegraph by touch. [Korean letter](screenshots/refinement/mobile-ko-1850-paper.jpg) · [Korean key](screenshots/refinement/mobile-ko-1870-key.jpg) · [Korean comparison](screenshots/refinement/mobile-ko-time-comparison.jpg)

## Era-specific evidence

- **1850** — [Compose](screenshots/refinement/1850-composition.jpg) · [Fold](screenshots/refinement/1850-fold.jpg) · [Delivery and human delay](screenshots/refinement/1850-delivery-and-wait.jpg) · [Open the returned envelope](screenshots/refinement/1850-envelope-opening.jpg) · [Read the letter](screenshots/refinement/1850-reply.jpg) · [Audiovisual recording](screenshots/refinement/letter-return.mp4)
- **1870** — [Photographic key depressed](screenshots/refinement/1870-key-depressed.jpg) · [MEET tape](screenshots/refinement/1870-ready-tape.jpg) · [Wire transmission](screenshots/refinement/1870-outbound.jpg) · [Returned telegram](screenshots/refinement/1870-reply.jpg) · [Audiovisual recording](screenshots/refinement/time-travel.mp4)
- **1985** — [Photographic wheel turning](screenshots/refinement/1985-dial-rotating.jpg) · [Callback rings](screenshots/refinement/1985-callback.jpg) · [Conversation](screenshots/refinement/1985-reply.jpg)
- **2000** — [SIM](screenshots/refinement/2000-install-sim.jpg) · [Battery](screenshots/refinement/2000-install-battery.jpg) · [Multi-tap SMS](screenshots/refinement/2000-sms.jpg) · [Incoming SMS](screenshots/refinement/2000-incoming.jpg) · [Read the handset display](screenshots/refinement/2000-reply.jpg)
- **Nokia anatomy** — [Assembled](screenshots/refinement/2000-assembled.jpg) · [25%](screenshots/refinement/2000-anatomy-25.jpg) · [50%](screenshots/refinement/2000-anatomy-50.jpg) · [75%](screenshots/refinement/2000-anatomy-75.jpg) · [100%](screenshots/refinement/2000-anatomy-100.jpg) · [Main board detail](screenshots/refinement/2000-component.jpg) · [Reassembled](screenshots/refinement/2000-reassembled.jpg)
- **2005** — [Power connection](screenshots/refinement/2005-power.jpg) · [Ethernet connection](screenshots/refinement/2005-ethernet.jpg) · [Messenger](screenshots/refinement/2005-messenger.jpg) · [Returned conversation](screenshots/refinement/2005-reply.jpg)
- **2026** — [Phone](screenshots/refinement/2026-phone.jpg) · [Read before reply](screenshots/refinement/2026-read.jpg) · [Reply arrives with timestamps](screenshots/refinement/2026-reply-arrival.jpg) · [Reply](screenshots/refinement/2026-text-reply.jpg)
- **2040** — [Spatial interface](screenshots/refinement/2040-spatial.jpg) · [Returned spatial communication](screenshots/refinement/2040-reply.jpg)
- **2100** — [Intent review](screenshots/refinement/2100-intention.jpg) · [Fictional returned intention](screenshots/refinement/2100-reply.jpg) · [Handwritten ending](screenshots/refinement/ending-letter-callback.jpg)

The walkthrough checks wrong connector placement, delayed character commits, rotary geometry and physical return, all seven Nokia photo layers, preserving an opened SMS after switching into anatomy and back, a held Space event, moving backward and preserving progress, neither a conventional forward control nor generic Wait and Artifact affordances, full reset, both language layouts, mute, browser audio cue scheduling and pausing the communication animation on blur. Chrome runs with local assets and checks the main walkthrough for failed requests and JavaScript errors.

The Nokia anatomy uses 2.5D photographic separation. The assembled grey handset and the exploded flat lay are different verified specimens of the same model. A reusable, verified complete 3D model with independently separable internals has not been obtained. The rotary wheel and telegraph lever use masked photograph layers with movement in one plane. Sound was verified digitally. Physical phone testing, exhibition speaker calibration and screen reader testing were outside this run.

## Reproduce

```sh
npm test
npm run build
npm run preview
```

With production preview running:

```sh
export EXHIBITION_URL=http://127.0.0.1:4173/
export EXHIBITION_CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
npm run test:browser -- --screenshots
node tests/responsive.mjs --screenshots
node tests/ending-variants.mjs --screenshots
node scripts/record-travel.mjs --letter
node scripts/record-travel.mjs
```

## Visual compositing audit · 2026-11-26

The supplied attachment contained the written brief. The baseline was captured from the existing production preview in Chrome. [Before and after](screenshots/compositing/before-and-after.jpg)

- **1850.** Removed the oversized background stationery from the workbench. Checked the rendered pen and inkwell, paper folding, envelope insertion, addressing, sealing, stamping, posting and the return envelope. [Desk](screenshots/compositing/after/1850-chapter.jpg) · [Fold](screenshots/compositing/after/1850-fold.jpg) · [Reply opening](screenshots/compositing/after/1850-envelope-opening.jpg)
- **1870.** Source JPEG backgrounds and overlapping CSS polygons caused halos on the lever and base. Checked registered brass layers, the fork terminal and moving cable, lever depression and tape. [Terminal](screenshots/compositing/after/1870-binding.jpg) · [Depressed lever](screenshots/compositing/after/1870-key-depressed.jpg)
- **1985.** Repositioned the receiver on the photographed cradle, moved the coiled cable endpoint to the earpiece and reconstructed the dial bed behind the acrylic wheel. Checked the modular lead, lift, rotary drag and callback. [Line](screenshots/compositing/after/1985-line.jpg) · [Lift](screenshots/compositing/after/1985-handset-lifting.jpg) · [Dial](screenshots/compositing/after/1985-dial-rotating.jpg) · [Callback](screenshots/compositing/after/1985-callback.jpg)
- **2000.** Replaced seven runtime polygons with independently matted photographic components. Verified the lens window, keypad apertures and chassis openings against light and dark fields. The complete photographic separation uses a second physical Nokia 3310 specimen. [Assembled](screenshots/compositing/after/2000-assembled.jpg) · [SIM](screenshots/compositing/after/2000-install-sim.jpg) · [Battery](screenshots/compositing/after/2000-install-battery.jpg) · [Half separation](screenshots/compositing/after/2000-anatomy-50.jpg) · [Full separation](screenshots/compositing/after/2000-anatomy-100.jpg) · [Reassembled](screenshots/compositing/after/2000-reassembled.jpg)
- **2005.** Replaced mismatched placeholder panels and face-on plug photographs with registered loose and seated connector renders, link lamp and front switch. Validated the wrong-jack rejection, successful IEC and RJ‑45 connections, then startup. [Power](screenshots/compositing/after/2005-power.jpg) · [Ethernet](screenshots/compositing/after/2005-ethernet.jpg) · [Front switch](screenshots/compositing/after/2005-boot-switch.jpg)
- **2026.** A misplaced rear photograph and a procedural puck previously mixed incompatible camera angles. The new slate, charger and lock display share the registered render. Verified magnetic alignment and charging feedback. [Charger detached](screenshots/compositing/after/2026-disconnected.jpg) · [Drag](screenshots/compositing/after/2026-dragging.jpg) · [Aligned](screenshots/compositing/after/2026-aligned.jpg) · [Charging](screenshots/compositing/after/2026-charging.jpg)
- **2040.** Transparent optics and an independent cradle replaced the source-scene cutout. Checked the hinges, temples, optical alpha and transition into the spatial field. [Docked](screenshots/compositing/after/2040-docked.jpg) · [Lift](screenshots/compositing/after/2040-lifting.jpg) · [Aligned](screenshots/compositing/after/2040-aligned.jpg) · [Spatial activation](screenshots/compositing/after/2040-activated.jpg)
- **2100.** The rendered double-band cuff seats in a matching case. Checked the lift, placement, calibration and activated intention controls. [Stored](screenshots/compositing/after/2100-cased.jpg) · [Lift](screenshots/compositing/after/2100-lifting.jpg) · [Aligned](screenshots/compositing/after/2100-aligned.jpg) · [Activated](screenshots/compositing/after/2100-activated.jpg)

The transparent assets were inspected with neutral [light](screenshots/compositing/product-alpha-on-light.jpg) and [dark](screenshots/compositing/product-alpha-on-dark.jpg) backdrops. The historical photographic mattes and desktop renders have separate inspection plates. [Photographs on light](screenshots/compositing/photo-alpha-on-light.jpg) · [Photographs on dark](screenshots/compositing/photo-alpha-on-dark.jpg) · [Desktop on light](screenshots/compositing/desktop-alpha-on-light.jpg) · [Desktop on dark](screenshots/compositing/desktop-alpha-on-dark.jpg)

The production build and unit suite passed. The eight-era Chrome walkthrough passed with actual pointer gestures and the return journey. The Korean responsive check passed at 320, 390, 768 and 1440 px. The dedicated Inside walkthrough decoded the assembled and component artwork for all three repaired modern and speculative devices.

Chrome also verified the clean SMS transmission backdrop, the modern read receipt and the skipped-letter ending. [SMS transmission](screenshots/compositing/after/2000-outbound.jpg)

## Outbound delivery revision

The initial outbound revision used the Boston–New York scenario. Its delivery-only flow continues in the current transatlantic revision. The rotary-phone and video variants measure the time to an answered connection. The 2040 and 2100 settings are speculative.

At the time of that earlier revision the eight default values were 2 days, 20 minutes, 12 seconds to connect, 15 seconds, 3 seconds, 2 seconds, 1 second and instant. Animation lengths range from 2.08 to 3.98 seconds. The final comparison plots the same configured durations on a logarithmic scale that includes zero. Delivery completes the chapter while Space remains the manual time-travel control. Inside exploration remains available after delivery.

[Postal delivery](screenshots/delivery/1850-delivered.jpg) · [Rotary connection](screenshots/delivery/1985-arrival.jpg) · [Final comparison](screenshots/delivery/final-time-comparison.jpg)

Verification passed for all 20 unit tests, the eight-era Chrome walkthrough, the Korean responsive audit at 320–1440 px, and the skipped-animation ending.

## Onboarding, postal handling and guided Morse

The five reported areas were reproduced on the running preview before capture and inspected again after the repair. The English walkthrough covers two-field onboarding, punctuation and mixed-script names, keyboard focus, paper composition, reverse and front envelope states, five guided Morse signals, a mismatched signal, the stationary telegraph base, Nokia’s Inside view and the eight outbound deliveries. [Before and after](screenshots/interface/before-and-after.jpg)

The two names flow through the confirmation, physical postal address, directory, device interfaces and delivery display. The native Nokia display uses weight for emphasis. The keyboard focus ring is retained. The name fields request that the browser skip form suggestions, autocorrection, automatic capitalisation and spellcheck. System-level suggestions can still depend on the device.

This revision established the two-sided addressed cover. The transatlantic update below supersedes the former address and stamp.

The 285 ms boundary is configurable. A hold registers one signal on release. A mismatch preserves earlier marks, and the guide advances as soon as the expected letter is complete. Enter and the secondary dot and dash controls provide keyboard access. Incoming messages and response timers are absent from the outbound flow.

A separate Chrome walkthrough sent a letter longer than 160 characters. The Nokia exposed the complete original so the visitor could shorten it explicitly. Desktop Messenger still received the full message for editing. [Paper editing](screenshots/interface/after/1850-composition.jpg) · [Sealed back](screenshots/interface/after/envelope-back.jpg) · [Addressed front](screenshots/interface/after/envelope-address.jpg) · [Pressed telegraph lever](screenshots/interface/after/1870-key-depressed.jpg) · [Nokia exploration](screenshots/interface/after/nokia.jpg)

The full English Chrome walkthrough, Korean responsive runs at 320–1440 px, touch Morse input and skipped-animation ending passed. The stationary photographic base and transparent gap under the moving lever were inspected in the final capture. [Korean Morse at 320 px](screenshots/interface/after/mobile-ko-1870-signal.jpg)

## Transatlantic delivery, Nokia preparation and closing comparison

The supplied brief contained text. The existing behavior was reproduced and captured in Chrome. In the earlier Nokia state, direct movement let the cover look removed while the release was rejected for missing the hidden waypoint. The replacement accepts a sufficient upward slide, puts the cover in a consistent resting position and advances immediately to the SIM. The SIM and battery start clear of the parked cover. The cover slides down to lock after alignment. The progress caption shows exactly six setup actions, followed by the handset’s SMS interface. [Previous drag state](screenshots/ending-revision/before/nokia-separated.jpg) · [New Nokia sequence](screenshots/ending-revision/after/nokia-sequence.jpg)

The Chrome walkthrough exercised all six Nokia actions with a pointer. It also covered a downward cover drag, a SIM dropped outside its holder, an interrupted drag, recovery, exploration midway through preparation and successful SMS delivery. A separate browser check measured the power marker against the top of the handset at 320, 390, 768 and 1440 px, and held it to boot. [Korean mobile power marker](screenshots/ending-revision/after/mobile-ko-nokia-front.jpg)

The Liverpool–Halifax–Boston packet-mail sequence reveals five dated stops in 4.65 seconds of animation. Delivery and the final comparison both read the configured fourteen-day scenario. Historical sources, the overseas postage and the later network assumptions are in [Historical Research](HISTORICAL_RESEARCH.md). [At sea](screenshots/ending-revision/after/1850-atlantic-crossing.jpg) · [Day 14](screenshots/ending-revision/after/1850-arrival.jpg)

The embedded ending comparison displays all eight device assets with their configured durations, the personalized names and the original letter when available. The skipped-era variant confirms that the comparison labels unused methods as scenarios and omits the original letter when none was written. The phone connection is separately identified and the future rows are labeled as speculative. [Desktop ending](screenshots/ending-revision/after/ending.jpg) · [Korean mobile ending](screenshots/ending-revision/after/ending-korean-mobile.jpg) · [Ending with skipped eras](screenshots/ending-revision/after/ending-skipped-letter.jpg)

The production build, 20 unit tests, full eight-era walkthrough, Korean responsive walkthrough and skipped-era ending checks passed in Chrome.

## REACH. identity and narrative

The November 26, 2026 build uses the REACH. wordmark from the loading screen through the closing comparison. The cover and closing signature use the official English and Korean copy. The heading still identifies the selected sender and recipient, and all eight comparison rows use device images and the same durations displayed at arrival. The 2040 and 2100 rows retain speculative labels.

Chrome verified the served favicon, localized document titles, social title metadata, all eight outbound journeys and the one-hold-per-era Space behavior. The Korean responsive run covered 320, 390, 768 and 1440 px, including touch interaction with the telegraph and Nokia. The skipped-era ending retained all eight comparison rows. The full 3D viewer suite passed for all eight eras, including separation, part selection, reassembly, and the no-WebGL fallback. The production build and 20 unit tests passed. A build using a sample public URL verified both absolute social preview image URLs under a site subpath.

The local project was initialized on the `main` branch. The workspace had no GitHub remote or GitHub Pages configuration.
