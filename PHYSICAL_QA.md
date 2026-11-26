# REACH. · Archived physical interaction QA

This report describes the earlier twelve-era build. Its recordings and screenshots remain as reference evidence. [Current eight-era QA](PRODUCTION_QA.md)

November 26, 2026 · Asia/Seoul

The production build and nine Node tests passed. Browser evidence comes from production Chrome with a 1440 × 900 desktop viewport, a 390 px mobile viewport, and Chrome touch emulation.

## Browser evidence

- **2005 desktop.** The IEC and Ethernet endpoints follow the pointer while the cable bends. Dropping the IEC plug on Ethernet or interrupting the drag by blurring the window returns it to rest. Correct connections illuminate their indicators. The front power switch then boots the simulated desktop. [Desktop recording](screenshots/physical/desktop-connection.mp4) · [Wrong socket](screenshots/physical/desktop-wrong-socket.jpg) · [Power connection](screenshots/physical/desktop-power-connector-drag.jpg) · [Ethernet](screenshots/physical/desktop-ethernet-insertion.jpg) · [Startup](screenshots/physical/desktop-startup.jpg)
- **2000 Nokia.** Real pointer actions turn the handset, operate the catch, remove the cover and battery, seat the SIM and battery, and close the cover. A brief power press keeps the phone off. A hold starts the simulated LCD and opens the existing multi-tap interface on the same grey handset photograph. [Preparation recording](screenshots/physical/nokia-preparation.mp4) · [SIM insertion](screenshots/physical/nokia-sim-insertion.jpg) · [Battery seating](screenshots/physical/nokia-seating-battery.jpg) · [SMS operation](screenshots/physical/18-nokia-use.jpg)
- **Nokia anatomy.** The browser compares seven layer positions at 0%, 25%, 50%, 75% and 100%. It selects, isolates and zooms the main board and waits for the assembled position after reassembly. After SMS, the same anatomy remains accessible and the sent outcome is present on returning to Use. [Anatomy recording](screenshots/physical/nokia-anatomy.mp4) · [0%](screenshots/physical/nokia-00-assembled.jpg) · [25%](screenshots/physical/nokia-25-separation.jpg) · [50%](screenshots/physical/nokia-50-separation.jpg) · [75%](screenshots/physical/nokia-75-separation.jpg) · [100%](screenshots/physical/nokia-100-separation.jpg) · [Close-up](screenshots/physical/nokia-close-up.jpg)
- **Other eras.** The walkthrough completes the personalized letter and fold, terminal and timed Morse, switchboard routing, handset lift and rotary dial, sender-side paging and receiver display, iPhone 6 SIM tray and swipe, magnetic charging and simulated unlock, spatial calibration, representative aperture alignment and cuff calibration. It checks all twelve transmission outcomes and the ending. [Letter fold](screenshots/physical/letter-fold.jpg) · [Telegraph binding post](screenshots/physical/telegraph-binding.jpg) · [Manual exchange](screenshots/physical/10-1920.jpg) · [Rotary handset](screenshots/physical/rotary-lift-receiver.jpg) · [Pager battery study](screenshots/physical/pager-battery-study.jpg) · [iPhone 6 tray](screenshots/physical/2015-nano-sim.jpg) · [Spatial calibration](screenshots/physical/2040-optical-calibration.jpg) · [Cuff alignment](screenshots/physical/2100-cuff-alignment.jpg)
- **Input and state.** Chrome checks ordinary spaces in a draft, a 10-second hold that advances one era, a second hold, early release, reduced motion, auto-repeat, focus loss, touch cancellation, a touch cable drag, keyboard-assist, and an artifact-only reset that preserves the letter draft. It also checks that Space has no effect while a plug is held or while a transmission plays, that timeline entries cannot move the visitor, and that completed intentions unlock the closing hold.

## Audio and asset scope

The clips contain 1280 × 900 production browser frames and AAC from the page’s Web Audio output. Captured peaks are −24.2 dBFS for the desktop, −22.6 dBFS for Nokia preparation and −21.3 dBFS for Nokia anatomy. The browser also verifies cue events for the cable connectors, paper fold, SIM, battery, casing and tray. Physical phone speakers, venue playback and real mobile hardware were outside this browser run.

The Nokia preparation and assembled front share the same photographed grey 3310. The battery and exploded parts use a second specimen of the same model. The optional pager compartment is a labeled drawing based on a Motorola BRAVO PLUS manual. The desktop rear panel, terminals and some small moving parts use reference-based artwork. The artifact simulations and fictional technology are two-dimensional, with the Nokia and optical props using layered photographs. [Asset sources and licenses](ASSET_MANIFEST.md)

## Reproduce

```sh
npm test
npm run build
npm run preview
```

Run the browser commands while the production preview is active.

```sh
export EXHIBITION_URL=http://127.0.0.1:4173/
export EXHIBITION_CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
npm run test:browser -- --screenshots
node scripts/record-travel.mjs --desktop
node scripts/record-travel.mjs --nokia-prep
node scripts/record-travel.mjs --nokia
```
