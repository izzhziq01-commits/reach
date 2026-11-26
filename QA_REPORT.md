# Transmission update QA · REACH.

[Current physical interaction QA](PHYSICAL_QA.md)

November 26, 2026 · Asia/Seoul

## Browser walkthrough

The production build was tested in Chrome at 1440 × 900 and at a 390 px mobile viewport. The walkthrough exercises all twelve communication interactions, all five contemporary channels, both 2070 paths, session reset and both exhibition languages. All sends preserve the current year. Audio cue assertions check the six Morse pulses and the receiving cues for the rotary phone, Nokia and intention sequence. The flight mix builds during the hold and its gain target returns to zero at arrival.

A physical Space hold lasting ten seconds advances from 1850 to 1870, including repeated keydown. A new hold advances to 1920. An early release, quick presses, a simulated loss of window focus and cancellation on the virtual key in Chrome’s touch emulation keep the visitor in place. Space inserts normal spaces in drafts and does not start travel during transmission. The timeline has no actionable year markers. The final control appears after the 2100 send and holds the calendar at 2100 when the ending opens.

## Browser evidence

- Delivery and outcomes — [letter](screenshots/payoff/transmission-1850-post.jpg), [telegraph](screenshots/payoff/transmission-1870-telegram.jpg), [rotary](screenshots/payoff/transmission-1985-call.jpg), [Nokia SMS](screenshots/payoff/transmission-2000-sms.jpg), [modern smartphone](screenshots/payoff/transmission-2026-text.jpg), [2100 intention](screenshots/payoff/transmission-2100-intent.jpg).
- Nokia separation — [0%](screenshots/payoff/nokia-00-assembled.jpg), [25%](screenshots/payoff/nokia-25-separation.jpg), [50%](screenshots/payoff/nokia-50-separation.jpg), [75%](screenshots/payoff/nokia-75-separation.jpg), [100%](screenshots/payoff/nokia-100-separation.jpg), [part selected](screenshots/payoff/nokia-inspection.jpg), [zoom](screenshots/payoff/nokia-close-up.jpg), [reassembled](screenshots/payoff/nokia-reassembled.jpg). Browser assertions compare the seven layers’ positions at each stop.
- [iPhone 16 logic-board detail](screenshots/payoff/iphone-logic-board-inspection.jpg), [Korean mobile opening](screenshots/payoff/29-korean-mobile.jpg), [ending](screenshots/payoff/27-ending.jpg).

## 3D disassembly viewer

`npm run test:viewer3d -- --screenshots` passed against the production build for all eight models (1850, 1870, 1985, 2000, 2005, 2026, 2040, 2100). Screenshots are in `screenshots/viewer3d/`. The run covers assembly, separation and discovery of every component, isolation, the camera presets, one canvas and one WebGL context across re-renders, the loop stopping, reduced motion, the no-WebGL fallback and Korean at 390 px. The models use procedural surface maps, a soft-box studio environment, soft shadows and ambient occlusion. The tests run on the CPU renderer (SwiftShader), so the viewer drops to its slow-device fallback there, and the suite allows 20–30 s waits. The full-quality rendering was checked visually in still renders, not on a range of real GPUs.

## Audiovisual recordings

Both clips contain production Chrome frames and audio tapped from the browser’s Web Audio output. [Travel and telegraph](screenshots/payoff/time-travel.mp4) shows an undershot hold, a held arrival at 1870 and normal completion of the telegraph dispatch. [Nokia disassembly](screenshots/payoff/nokia-anatomy.mp4) shows slider positions through fully exploded, part selection, zoom and reassembly. The travel clip is 1280 × 720 and the Nokia clip is 1280 × 900. Both have AAC audio. Measured peaks are −21.4 dBFS and −22.0 dBFS respectively. Timing and levels were inspected digitally. Listening on the exhibition rig, physical mobile devices and assistive technology remain unverified.

## Reproduce

```sh
npm ci
npm test
npm run build
npm run preview
```

With the production preview running:

```sh
export EXHIBITION_URL=http://127.0.0.1:4173/
export EXHIBITION_CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
npm run test:browser -- --screenshots
npm run test:viewer3d -- --screenshots
node scripts/record-travel.mjs
node scripts/record-travel.mjs --nokia
```

The two recording commands use FFmpeg.
