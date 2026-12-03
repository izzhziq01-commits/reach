# REACH. · Design refinement

## Direction

The cover remains REACH.’s identity. The revision replaces the header strip with a small wordmark and one Menu control. Secondary actions use a native popover, with keyboard dismissal and focus restoration. The chronological sequence stays under the existing charge and release logic. The hold button also accepts a held Enter key. The introduction establishes the device and year before the visitor enters its interactive station.

The composition borrows the pacing of archival exhibits from [Opera's Web Rewind project](https://www.opera.com/rewind-apply) and the earlier study in [REFERENCE_ANALYSIS.md](REFERENCE_ANALYSIS.md). Original REACH. assets, typography and period palettes carry the visual identity. The main design decision was to give photographs a whole screen when establishing the era, then reserve labeled hotspots and period-native controls for the activity.

## Changes by era

- **1850.** Full-bleed stationery and ink plate, sender’s letter with an unboxed writing surface, recipient and Liverpool–Boston route beside the workbench. Ordered preparation and the five postal milestones remain in the interaction.
- **1870.** Brass telegraph plate with offset title, a dot/short tap and dash/long hold key, active signal and physical key feedback. The guided message remains MEET. Retry keeps earlier correct signals.
- **1985.** Full-screen telephone photograph, highlighted address-book action, bold demonstration number and the existing clockwise dial instruction and spring return. Receipts distinguish call connection from message delivery.
- **2000.** Handset introduction and progressively updated preparation captions for cover, SIM, battery, reassembly, rotation and power. Existing keypad and photographic and 3D anatomy remain available. The receipt and comparison use 10 seconds.
- **2005.** CRT-focused plate with an offset title. The shared guidance improves visibility of the ordered IEC, Ethernet and power targets. Guest entry, the period-style messenger and delivery remain.
- **2026.** Phone-led introduction. The charger and swipe states continue into the existing native-style composing controls. Text, voice, video, group and location remain.
- **2040.** The glasses workbench leads into an original photographic library viewpoint. The spatial controls sit above the same environment and foreground the selected contact. The scene is labeled as a simulated wearer view. The art is generated imagery and is not a camera feed. Calibration, review, approval and delivery continue through the existing actions.
- **2100.** Horizontal year-and-heading composition on large displays, cuff and ear-guide setup, and the existing review and explicit approval. This remains an intention-based speculative simulation.
- **Ending.** Added the middle line of “One message. Eight eras. 250 years.” The eight illustrated rows retain their connection, delivery and speculative distinctions. Restart is available inside Menu.

## Communication time assumptions

1850 uses 14 days for packet mail. 1870 uses 20 minutes including processing. The 1985 modeled call connection uses 12 seconds. In 2000 the SMS scenario changes from the audited 15 seconds to **10 seconds** on a working compatible GSM route. Desktop Messenger uses 3 seconds and the 2026 direct message uses 2 seconds, with 8 seconds for the optional video connection. The future uses 1 second for spatial delivery and instant for the neural simulation. These times model specific scenarios. Visual playback is compressed separately.

The 2006 Zerfos et al. carrier trace found that 73.2% of successful messages arrived within 10 seconds. Its population and date differ from the exhibit’s fictional transatlantic route. It provides an empirical basis for illustrating a fast successful delivery, and the GSM store-and-forward standard explains why outcomes vary. See the [measurement study](https://conferences.sigcomm.org/imc/2006/papers/p26-zerfos.pdf), [ETSI GSM specification](https://www.etsi.org/deliver/etsi_gts/03/0340/05.02.00_60/gsmts_0340v050200p.pdf) and [era-by-era sources](HISTORICAL_RESEARCH.md).

## Skills and checkpoint

- Modern Web Guidance was installed into `.agents/skills/modern-web-guidance` using the Codex installer and the inspected revision of [GoogleChrome’s source](https://github.com/GoogleChrome/modern-web-guidance). Its declarative popover and accessibility guidance informed the menu.
- RYUX was installed into `.agents/skills/ryux` from the inspected [RYUX source](https://github.com/ryuxdsgn/design-intelligence). Its Build workflow informed the emphasis on evidence, primary actions and verification. The installed Markdown was read directly. The optional scan CLI, hook and dependencies were not installed or run. Automatic discovery of the project skills can be checked on a fresh session.
- The pre-change checkpoint is `/Users/izzhziq01/codex/ux design/REACH-refinement.hPOYup/snapshot`. Restore to a fresh directory with macOS `ditto`. The previous inspected evidence also remains in the Phase 00 backup.
- Changed site files are `index.html`, `src/exhibition.css`, `src/views.mjs`, `src/app.mjs`, `src/{physical-view,early-devices,devices,journey}.mjs`, and the new `public/media/products/glasses-reading-room.jpg`. The timing documentation and directly related browser and unit assertions were updated.

## Screenshots

[Before · Phase 00 contact sheet](../../REACH-phase00.LvPIS1/baseline-contact.jpg) · [After · 1850 introduction](../REACH-refinement.hPOYup/final/1850-arrival-screen.jpg) · [After · 2040 wearer view](../REACH-refinement.hPOYup/final/2040-wearer-view.jpg) · [After · ending](../REACH-refinement.hPOYup/final/ending.jpg)

The final screenshot directory includes the eight `*-arrival-screen.jpg` images along with capture points for device use and delivery.

[All eight new introductions](../REACH-refinement.hPOYup/final/introductions.jpg) were inspected together for crop, whitespace, heading placement and consistency. The 2040 workbench was also tested in-browser to confirm the wearer-view photograph fills its field. A visual review of the first pass exposed the image's clipped grid area and a click test exposed a popover hit-target issue. Both were repaired and rerun.

## Verification and limits

- 20 unit tests and production build passed with the existing dependency versions.
- The final Chrome walkthrough passed all eight primary routes, including physical interactions, outbound playback, delivery, comparison, language controls, sound toggles and reset. The suite rejected page errors and failed requests. It also verifies oscillator cues for selected events.
- A separate reduced-motion pass decoded all eight opening images, exercised hold-Enter and verified the full-bleed 2040 image. Korean responsive checks passed at 320, 390, 768 and 1440 pixels. The skipped-era ending passed.
- The complete 3D suite passed in Chrome with its default renderer for all eight years. The test invocation changed only the renderer flag, preserving the suite's selection, isolation, photo mode, fallback and viewport checks.
- This was a scripted walkthrough with visual inspection. For genuine first-time testing, have someone unfamiliar with REACH. start without instructions and record where they hesitate or request help, especially at the first Morse dash, opening the rotary address book and finding the AR contact. Headless browser evidence does not establish sound quality on speakers or real-device assistive-technology behavior.
- The change is local. No push or deployment was performed.
