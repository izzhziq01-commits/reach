# REACH. · Critical UX refinement

## What changed

- The wordmark and Menu are transparent editorial overlays with a contrasting text edge. The REACH. typography and colored period remain. Menu retains a 44 px target, keyboard focus, Escape dismissal and a labeled Close menu action that restores focus.
- Removed the scenario/progress strip from all eight introductions and device views. The two future chapters retain plain-language simulation disclosures and their speculative labels in the comparison.
- Active drag destinations use a two-tone dashed ring and center dot. A solid ring signals alignment. The source highlight appears after a short pause and the current step's secondary hint follows. After two failed attempts a brief pulse makes the source easier to find. Reduced-motion mode uses a steady cue and visible guidance.
- A failed drop, short hold or unsuccessful press returns feedback specific to the gesture. Switching out of INSIDE or COMPARE uses the explicit **Back to device** control without resetting setup or delivery. The rotary address-book control tells the visitor whether it will open or close the book.

## Era-by-era

- **1850:** The ring sits beside the ink well so the pen tip lines up with the ink. The fold starts locked with a writing instruction. Typing unlocks the fold target and switches the instruction immediately. The recipient on the postal address has stronger weight and an era-specific ink accent.
- **1870:** The knob has a legible ring throughout MEET. The dot/dash legend, current-signal highlight, live timing bar and correction behavior are retained. The halo disappears with the interactive key when the sequence is complete.
- **1985:** Cable and receiver targets are emphasized. The address-book control explicitly opens and closes. The number gets stronger weight and the correct next digit is marked while the address book is open and the dialed prefix is valid. The arc, spring return and connection outcome are preserved.
- **2000:** The higher-contrast slide and seating targets support cover removal, SIM, battery, cover replacement and rotation. The power hold gets gesture-specific retry feedback. Keypad, SMS and both photographic and 3D anatomy remain.
- **2005:** IEC and Ethernet rings strengthen port identification, including on dark photography. The highlighted switch and gesture feedback are in the physical scene. The boot and guest messenger sequence is preserved.
- **2026:** The charger and swipe targets are visible against the phone photography. Temporary hints cover preparation, and the existing sending choices stay in the device interface.
- **2040:** Contrasting dock and position cues lead into the same library wearer view. Contact selection now says “Select [recipient].” Calibration recovery distinguishes a short hold from a missed drop.
- **2100:** Case, ear alignment and calibration use the same restrained cues while the photo and position guide remain readable. Review, cancel and explicit confirmation remain available. The experience is labeled as speculative.

## Evidence

The full before checkpoint is `/Users/izzhziq01/codex/ux design/REACH-ux.MWM8fd/before`. It was copied with macOS `ditto` and checked with recursive `diff` before edits. Restore by copying it into a new empty folder with `ditto`.

- [Before header](../REACH-ux.MWM8fd/paired/before-header.jpg) · [After header](../REACH-ux.MWM8fd/paired/after-header.jpg) · [Open menu](../REACH-ux.MWM8fd/paired/after-menu.jpg)
- [Before letter target](../REACH-ux.MWM8fd/paired/before-letter-target.jpg) · [After letter target](../REACH-ux.MWM8fd/paired/1850-target.jpg)
- [Telegraph](../REACH-ux.MWM8fd/paired/1870-target.jpg) · [Rotary](../REACH-ux.MWM8fd/paired/1985-target.jpg) · [Nokia](../REACH-ux.MWM8fd/paired/2000-target.jpg) · [Desktop](../REACH-ux.MWM8fd/paired/2005-target.jpg)
- [Smartphone](../REACH-ux.MWM8fd/paired/2026-target.jpg) · [AR](../REACH-ux.MWM8fd/paired/2040-target.jpg) · [Neural](../REACH-ux.MWM8fd/paired/2100-target.jpg)
- [Final comparison](../REACH-ux.MWM8fd/final/ending.jpg)

## Verification and limits

- Existing Modern Web Guidance and RYUX installations in `.agents/skills/` were verified and their popover and visual QA guidance consulted. The optional RYUX scanner was outside this run.
- Production build and 20 unit tests passed. The full Chrome walkthrough passed onboarding, all eight routes, physical actions, Morse retry, outbound delivery, final comparison, locale, Reset and sampled audio cues. The main suite also checks for page errors and failed requests.
- The separate Korean responsive check passed at 320, 390, 768 and 1440 px. The alternate ending and all eight 3D viewer checks passed with Chrome’s default renderer.
- Focused browser checks confirmed menu close and focus restoration, two failed drops, the live fold unlock, the rotary dial cue and address-book close, and return from anatomy with the Nokia still prepared. The checks exposed a fold target that could remain visually hidden after text entry; the target now explicitly shares the lock/unlock state.
- Browser checks used scripted interaction and visual review. First-time human testing should ask a visitor to continue without coaching and record hesitation at the pen, first Morse dash, rotary number and first AR contact. Audio verification covered browser cues and mute, with no listening evaluation on physical speakers.
- Assets, delivery durations and Space progression remain in place. No push or deployment was performed.
