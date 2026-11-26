# 3D disassembly for every device · design

**2026-11-26 · REACH. (1850–2100)**

## Intent

Every device in the exhibition should be something the visitor can take apart. Today only the Nokia 3310 (2000) separates, and it does so with photographic 2.5D layers. The other eras show a still image with a list of components ("Functional system diagram"), or a pair of still photos (2026), or concept stills (2040, 2100). The visitor reads about the parts but cannot handle them.

The goal is a hands-on Inside view across the whole route. The visitor turns the object, pulls it apart, picks a part and reads what it does. The interaction quality comes from the Three.js "precision hardware visualizer" brief the user shared: exploded slider, callout pins, camera presets, damped orbit. It is adapted to this exhibition's look, not to a product configurator's.

## Goals

- The Inside view of all eight primary eras (1850, 1870, 1985, 2000, 2005, 2026, 2040, 2100) becomes one interactive 3D disassembly viewer.
- One shared viewer module, plus one procedural model file per device. No external model files.
- The existing bilingual component data (`era.components` in `src/archive.mjs`) drives the callouts and the info panel. No new copy is needed except short part labels where a component has no physical part.
- The existing discovery count ("n / m technical discoveries") keeps working.
- Build order: viewer + 1870 telegraph key as a pilot that the user reviews, then the remaining seven.

## Non-goals

- The four archived eras (1920, 1995, 2015, 2070) are not on the primary rail. They keep their current Inside view. *(My call: they are not in the main route; they can follow later with the same viewer.)*
- Engineering accuracy. Interiors are plausible, labelled interpretations. The viewer says so in a caption, the same way the site already labels conceptual studies.
- Configurator features from the Mac mini brief that don't serve the exhibition: finish switcher, fan RPM simulator, environment presets, thermal airflow.
- Brand marks. The 2026 phone is a generic contemporary handset with no Apple logo. The Nokia model has no Nokia wordmark on the 3D body.

## Anti-goals (failure even if it works)

- Generic glossy CG that looks like a different site. The models must sit in the exhibition's palette: warm paper backgrounds, matte materials, the era's accent colour, the existing type in the HUD.
- Losing the photographic evidence. The Nokia's verified photo study stays available.
- Breaking keyboard use, reduced motion or the local-only rule (no CDN, no external requests).

## Constraints found in the code

- `render()` in `src/app.mjs` replaces `root.innerHTML` on every state change. The WebGL canvas and renderer must live outside that cycle: one persistent canvas, re-attached into a placeholder element after each render, with no new WebGL context per render.
- The project has no runtime dependencies and `scripts/build.mjs` copies `src/` and `public/media` only. Three.js is added as a dependency, and the build copies `three.module.js` plus the few addons used (OrbitControls, RoundedBoxGeometry, RoomEnvironment) into `dist/vendor/`. `index.html` gets an import map. About 700 KB is added.
- The browser test (`tests/browser.mjs`) blocks external requests and fails on page errors. The viewer must pass under it, including headless Chromium (WebGL via SwiftShader).
- Reduced motion: no spring overshoot, no auto-rotate, and the explode transition jumps to its target.
- Mobile 390 px layout and the Korean locale must hold.

## Approaches considered

- **A · Three.js procedural 3D for every device.** Chosen by the user. One viewer, rotation, true layered separation and one consistent interaction. It costs the most work, the interiors are interpretive, and it adds ~700 KB.
- **B · Photographic 2.5D layers (like the Nokia) for every device.** Closest to the current look, but it needs licensed teardown photographs per device. These mostly don't exist (telegraph key, letter, concept devices), and nothing rotates.
- **C · Hybrid.** Rejected: half the route in 3D and half in photos reads as two exhibitions.

## The viewer (shared)

Layout, in the existing Inside panel area:

```
FUNCTIONAL SYSTEM · 3D            Manual telegraph key
┌──────────────────────────────────────────┬─────────────┐
│                                          │ 01 Key      │
│        [ 3D model, orbitable ]           │ 02 Dot/dash │
│          ①  pin       ② pin              │ 03 Operator │
│                                          │             │
│ Hero · Front · Side · Top    ⟲ reset     │             │
└──────────────────────────────────────────┴─────────────┘
 Assembled ──────────●────────── Separated   48%
 Isolate part · Show all
 [component title + existing bilingual text + sources]
```

- **Scene:** paper-coloured backdrop with a soft cyclorama floor and contact shadow. A procedural studio environment (`RoomEnvironment` via `PMREMGenerator`), ACES filmic tone mapping, and `MeshPhysicalMaterial` for brass, bakelite, plastics, glass and paper. No bloom by default. The era accent is used for the selected-part highlight and pins.
- **Explode slider (0–100%):** every part has an assembled transform and a separated transform along the device's natural axis. Separation is staggered per part and spring-eased. The slider, buttons and arrow keys all drive the same value. It keeps today's "Assembled / Disassembled" buttons as shortcuts.
- **Orbit:** damped OrbitControls with limited polar angle and zoom range, so the object can't be lost. Camera preset buttons per device (Hero 3/4, Front, Side, Top) with a damped transition.
- **Callouts:** numbered pins attached to parts and projected to screen each frame. Clicking a pin, a list item or the part itself selects that component. The camera eases toward it, the part is highlighted and the info panel updates. This uses the existing `component` action, so discoveries are counted as today.
- **Isolate:** fades every part except the selected one to a ghost.
- **Accessibility:** the canvas is `aria-hidden`. All controls are real buttons and the range input. The component list remains the accessible path. Rotation has keyboard controls (arrow keys when the stage is focused).
- **Sound:** the existing anatomy sounds (`anatomySound` in `src/audio.mjs`) play on separation and selection for every era, as they do now for the Nokia. Muting is respected. *(My call.)*
- **Entry points:** the Inside tab, and the Nokia's existing "Split the Nokia case" / "Explore the Nokia parts" buttons, both open the viewer.
- **Performance:** render only while something moves (orbit damping, explode spring, camera tween), otherwise idle. Pixel ratio capped at 2. The viewer is torn down when leaving Inside or the chapter.
- **Fallback:** if WebGL is unavailable, show today's still image and component list.

## The eight models

Each model maps its parts to the era's existing components. Where a component is not a physical object, a labelled part stands in for it.

| Era | Object | Parts that separate | Component mapping |
|---|---|---|---|
| 1850 | Letter, pen and post | Envelope body, flap, wax seal, folded sheet (unfolds), stamp, nib pen | Fold → sheet; Address → envelope face with address lines; Adhesive stamp → stamp |
| 1870 | Straight telegraph key (pilot) | Base plate, trunnion pillars, lever arm, pivot axle, knob, spring + tension screw, contact points, binding posts | Key → lever and knob; Dot and dash → contact points and spring; Operator → binding posts and line terminal |
| 1985 | Rotary telephone (Model 500 type) | Handset (shell, transmitter cap, receiver cap), cradle housing, finger wheel, number card, dial mechanism, ringer bells, base plate, line cord | Handset; Pulse dial → wheel and mechanism; Ringer → bells; Line connection → cord and terminal block |
| 2000 | Nokia 3310-style handset | Front cover, LCD, keypad membrane, main board, inner chassis/antenna, battery, rear cover | One-to-one with the seven existing components. The photographic study stays as a second view toggle. |
| 2005 | Desktop: CRT monitor, keyboard, tower | Keyboard keycap layer and plate, CRT bezel and tube, tower side panel, network card, Ethernet cable | Keyboard; Messaging client → screen layer showing the client; Presence service → labelled status layer above the screen; Network link → NIC and cable |
| 2026 | Contemporary handset (generic, no logo) | Display, frame, logic board, battery, camera module, rear glass | Display assembly; Camera module; Logic board; Battery; Activity signal → floating UI layer above the display |
| 2040 | SIGHTLINE optical wearable (concept) | Frame, optical layer, anchor sensors, compute module | Following the existing concept text |
| 2100 | TACIT ear cuff (concept) | Contact surface, intention selector, interpretation layer, consent control | Following the existing concept text |

Concept devices (2040, 2100) keep the "Conceptual component study" heading and a slightly translucent, drawing-like material, so they read as speculative.

## Code shape

- `src/viewer3d/viewer.mjs`: renderer, scene, environment, orbit, explode spring, camera tweens, pin projection, picking, idle loop, mount/unmount.
- `src/viewer3d/materials.mjs`: shared palette (brass, bakelite, cream plastic, paper, PCB, glass, concept).
- `src/viewer3d/models/<year>.mjs`: one per era. Each exports `{ parts: [{ id, component, mesh, assembled, separated, delay }], cameras, pins }`.
- `src/views.mjs`: the Inside panel renders a `<div data-viewer3d>` placeholder plus the HTML controls.
- `src/app.mjs`: after each render, it mounts or reattaches the viewer and routes the `explode`, `component`, `isolate` and `zoom` actions to it.
- `scripts/build.mjs` and `index.html`: vendor copy and import map.
- Tests: a unit test for the explode and stagger math, and a browser step per era: open Inside, drag to 100%, select each component, and assert the discovery count and no page errors.

## Phases

1. Viewer, vendor setup and the **1870 telegraph key pilot**. Screenshots and a short clip for the user's review. **Stop for approval on look and feel.**
2. 1985 rotary, 2000 Nokia (with photo toggle), 2026 handset.
3. 2005 desktop, 1850 letter.
4. 2040 and 2100 concepts.
5. Full QA: browser walkthrough of all eight, mobile and Korean, reduced motion, and the production build. Update `QA_REPORT.md`, `PROJECT_HANDOFF.md` and `ASSET_MANIFEST.md`.

## Calls I made (check these)

- Primary eight eras only. The archived four keep their current Inside view.
- Mac mini brief features dropped: finish, fan RPM, thermal airflow, environment presets.
- No bloom. Restrained, matte lighting to match the exhibition.
- The Nokia keeps its photographic study as a toggle beside the 3D model.
- 2005 and 2026 non-physical components (presence, activity signal, messaging client) appear as labelled floating layers.
- No brand logos on any model.

## Left to the builder

Exact dimensions and part counts per model, material values, spring constants, camera preset angles per device, and pin placement.
