# 3D Disassembly Viewer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Inside panel of the eight primary eras with one shared Three.js viewer in which each device can be orbited, pulled apart, and inspected part by part.

**Architecture:** A persistent WebGL canvas lives outside the `render()` innerHTML cycle and is re-attached into a `[data-viewer3d]` placeholder after each render. Pure math (stagger, spring, transform interpolation) sits in its own module with unit tests. Each era supplies a procedural model file that follows one contract (`parts`, `pins`, `cameras`), checked by a validator test.

**Tech Stack:** Native ES modules, Three.js 0.187.0 (vendored locally through an import map), Node 26 `node --test`, Playwright 1.65.1.

**Spec:** `docs/specs/2026-11-26-3d-disassembly-design.md`

## Global Constraints

- No runtime CDN and no external requests. Three.js is served from `/vendor/three/` in dev and production.
- Primary eras only: 1850, 1870, 1985, 2000, 2005, 2026, 2040, 2100. Archived 1920, 1995, 2015 and 2070 keep their current Inside view.
- No brand logos on any model. The 2026 handset is generic.
- No bloom. ACES filmic tone mapping, `RoomEnvironment` through `PMREMGenerator`, `MeshPhysicalMaterial`, paper backdrop `#f2e9d7`, selection colour `--accent` `#ac2f15`.
- Reduced motion: no spring overshoot, no auto-rotate, explode jumps to target.
- The canvas is `aria-hidden`. All interaction is also available through buttons and the range input.
- Every copy string is bilingual `[en, ko]`, passed through the existing `t()`.
- The project has no Git repository. "Checkpoint" steps mean: run `npm test`, and keep the browser walkthrough green.
- **Stop after Task 6** for the user's look-and-feel review of the 1870 pilot.

## Review Focus

1. **Re-render while in Inside** (language switch, component click, sound toggle): one canvas, one WebGL context, no flicker. *Test in Task 5.*
2. **Leaving Inside or the chapter during an animation:** the frame loop stops and no frame is drawn into a detached canvas. *Test in Task 5.*
3. **Reduced motion:** the explode and camera moves jump to their targets. *Unit test in Task 2, browser test in Task 6.*
4. **No WebGL** (`getContext` returns null): the old still image and component list appear with no page error. *Test in Task 5.*
5. **390 px mobile in Korean:** no horizontal overflow, and the canvas fits its container. *Test in Task 6 via `tests/responsive.mjs`.*

---

### Task 1: Vendor Three.js

**Files:**
- Modify: `package.json` (add `"three": "0.187.0"` to `dependencies`)
- Modify: `scripts/serve.mjs` (add `.js` to `types`, and map `/vendor/three/` to `node_modules/three/` in dev)
- Modify: `scripts/build.mjs` (copy `node_modules/three/build/` and the three addons into `dist/vendor/three/`, preserving paths)
- Modify: `index.html` (an import map before the module script)
- Test: `tests/vendor.test.mjs`

**Interfaces:**
- Produces the bare specifiers `three` and `three/addons/…` in the browser:
  ```html
  <script type="importmap">{"imports":{"three":"./vendor/three/build/three.module.js","three/addons/":"./vendor/three/examples/jsm/"}}</script>
  ```
- The addons used are `controls/OrbitControls.js`, `geometries/RoundedBoxGeometry.js` and `environments/RoomEnvironment.js`.

- [ ] **Step 1: Write the failing test** `tests/vendor.test.mjs`: `build copies three and its addons`. It runs `node scripts/build.mjs`, then asserts that `dist/vendor/three/build/three.module.js`, `dist/vendor/three/build/three.core.js` and the three addon files exist. It also asserts that `dist/index.html` contains `"three":"./vendor/three/build/three.module.js"`.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL (file missing).
- [ ] **Step 3: Run `npm install three@0.187.0 --save-exact`, then apply the four modifications.** In `serve.mjs`, in dev, a route starting with `/vendor/three/` resolves under `resolve('node_modules/three')`, with the same `startsWith(base+sep)` guard.
- [ ] **Step 4: Run `npm test`.** Expected: PASS. Then `curl -sI http://127.0.0.1:5173/vendor/three/build/three.module.js` returns `200` and `Content-Type: text/javascript`.
- [ ] **Step 5: Checkpoint.**

### Task 2: Explode and motion math

**Files:**
- Create: `src/viewer3d/motion.mjs`
- Test: `tests/viewer3d.test.mjs`

**Interfaces:**
- Produces:
  - `partProgress(amount: number /*0–100*/, delay: number /*0–0.9*/) -> number /*0–1*/`: `smoothstep(clamp((amount/100 - delay)/(1 - delay)))`.
  - `springStep(state: {value, velocity}, target: number, dt: number /*s*/, reduced = false) -> {value, velocity}`. Stiffness is 170 and damping 26 (semi-implicit Euler). `dt` is clamped to `[0, 1/20]`. When `reduced`, it returns `{value: target, velocity: 0}`.
  - `settled(state, target) -> boolean`: true when `|value-target| < 0.05` and `|velocity| < 0.05`.
  - `mixTransform(a: {position:[x,y,z], rotation:[x,y,z]}, b, t) -> {position, rotation}`: linear per component.

- [ ] **Step 1: Write the failing tests:**
  - `partProgress is 0 before its delay and 1 at 100`: `partProgress(20,.3)===0` and `partProgress(100,.3)===1`.
  - `partProgress staggers`: `partProgress(60,0) > partProgress(60,.4)`.
  - `springStep converges`: repeat 120 steps of `dt=1/60` from 0 toward 100, then `settled` is true.
  - `springStep jumps under reduced motion`: `springStep({value:0,velocity:0},100,1/60,true)` deep-equals `{value:100,velocity:0}`.
  - `springStep tolerates a long frame`: a `dt=5` step gives a finite value ≤ 140.
  - `mixTransform midpoint`: mixing `[0,0,0]` and `[0,2,0]` at `.5` gives position `[0,1,0]`.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL (module missing).
- [ ] **Step 3: Implement `src/viewer3d/motion.mjs`.**
- [ ] **Step 4: Run `npm test`.** Expected: all pass.
- [ ] **Step 5: Checkpoint.**

### Task 3: Model contract, materials and registry

**Files:**
- Create: `src/viewer3d/materials.mjs`, `src/viewer3d/models/index.mjs`, `src/viewer3d/contract.mjs`
- Test: `tests/viewer3d.test.mjs` (append)

**Interfaces:**
- A model module default-exports `build(THREE, materials) -> Model`, where:
  ```
  Model = {
    parts:   [{ id: string, component: number, object: THREE.Object3D,
                assembled: Transform, separated: Transform, delay: number }],
    pins:    [{ component: number, part: string, offset: [x,y,z] }],
    cameras: { hero, front, side, top: { position:[x,y,z], target:[x,y,z] } },
    radius:  number,          // bounding radius, used for orbit limits
    concept?: boolean          // 2040 / 2100 drawing-like material
  }
  ```
- `materials.mjs`: `createMaterials(THREE) -> { brass, steel, bakelite, creamPlastic, greyPlastic, blackPlastic, paper, ink, wax, pcb, copper, glass, rubber, concept, ghost, highlight }`. `highlight` is emissive `#ac2f15` at intensity .25.
- `models/index.mjs`: `export const modelYears = [1850,1870,1985,2000,2005,2026,2040,2100]` and `export const loadModel = year => import(\`./${year}.mjs\`)`. A year with no file yet must not be in `modelYears`, so add each year as its model lands.
- `contract.mjs`: `validateModel(model, componentCount) -> string[]` (an empty array means valid). Checks:
  - Every component index `0…componentCount-1` has at least one part and exactly one pin.
  - Pin `part` ids exist.
  - The cameras `hero`, `front`, `side` and `top` exist.
  - Part ids are unique.
  - `delay` lies in `[0, .9]`.
  - `separated` differs from `assembled` for at least half the parts.

- [ ] **Step 1: Write the failing test** `every registered model satisfies the contract`. For each year in `modelYears`, it loads the model with the real `three` package in Node, finds the era in `[...eras]` from `src/archive.mjs`, and asserts that `validateModel(build(THREE, createMaterials(THREE)), era.components.length)` deep-equals `[]`. Also add `validateModel reports a missing component`: it builds a fake model that covers only component 0 of 2, and the result has length ≥ 1.
- [ ] **Step 2: Run `npm test`.** Expected: FAIL.
- [ ] **Step 3: Implement the three modules,** with `modelYears = []` for now.
- [ ] **Step 4: Run `npm test`.** Expected: PASS. The first test passes vacuously until Task 4.
- [ ] **Step 5: Checkpoint.**

### Task 4: 1870 telegraph key model (pilot)

**Files:**
- Create: `src/viewer3d/models/1870.mjs`
- Modify: `src/viewer3d/models/index.mjs` (`modelYears=[1870]`)

**Interfaces:**
- Consumes the Model contract (Task 3).
- Parts, all procedural:
  - `base`: a brass bar with chamfered ends, about 12 × 1 × 3.5 units.
  - `trunnion`: two pillars with knurled discs.
  - `axle`
  - `lever`: an S-curved brass arm from `TubeGeometry` along a `CatmullRomCurve3`, flattened in section.
  - `knob`: an ivory-coloured `LatheGeometry` mushroom in `creamPlastic`.
  - `spring` and `tension-screw`: a helix tube and a knurled thumb-nut.
  - `contact-upper` and `contact-lower`.
  - `post-left` and `post-right`: binding posts with thumb nuts.
  - `wire`: a short line lead.
- Mapping: component 0 Key → `lever`, `knob`, `axle`, `trunnion`. Component 1 Dot and dash → `contact-upper`, `contact-lower`, `spring`, `tension-screw`. Component 2 Operator → `post-left`, `post-right`, `wire`.
- Separation axis is +Y (vertical lift), with the lever group also rotating -12° about Z. Delays: base 0, pillars .1, axle .2, lever .3, knob .4, contacts .45, spring .5, posts .2.
- Use the reference photograph `public/media/physical/chester-key.jpg` for proportions.

- [ ] **Step 1: Add 1870 to `modelYears`.**
- [ ] **Step 2: Run `npm test`.** Expected: FAIL (contract test, model missing).
- [ ] **Step 3: Implement `build`.**
- [ ] **Step 4: Run `npm test`.** Expected: PASS.
- [ ] **Step 5: Checkpoint.**

### Task 5: Viewer and Inside panel wiring

**Files:**
- Create: `src/viewer3d/viewer.mjs`
- Modify: `src/views.mjs` (`anatomy()`: the branch for `modelYears.includes(era.year)`)
- Modify: `src/app.mjs` (mount after `render()`, route actions, sound, stop on leave)
- Modify: `src/style.css` (`.viewer3d` stage, pins, camera buttons; existing tokens only)
- Test: `tests/browser.mjs` (append an Inside 3D section)

**Interfaces:**
- Consumes `motion.mjs`, `materials.mjs`, `models/index.mjs` and `contract.mjs`.
- Produces `createViewer({ onPick: (component:number)=>void, reducedMotion: ()=>boolean }) -> Viewer | null`. It returns `null` when WebGL is unavailable. The `Viewer` object has:
  - `attach(host: HTMLElement): void`: moves the single persistent canvas and pin layer into `host`, and resizes with a `ResizeObserver`.
  - `async show(year: number, palette: {accent: string}): void`: disposes the previous model's geometries and builds the new one.
  - `setExplode(amount: number /*0–100*/): void`
  - `select(component: number, focus = false): void`: highlight, and with `focus` a camera ease to that part.
  - `setIsolate(on: boolean): void`
  - `view(name: 'hero'|'front'|'side'|'top'): void`
  - `detach(): void`: stops the loop and removes the canvas from the DOM, but keeps the context.
  - `running: boolean`, and `contexts: number` (always 1).
  - For tests: `window.__viewer3d = viewer`.
- Behaviour:
  - It draws only while `!settled` or orbit damping/tweens are active, and goes idle otherwise.
  - A click on a mesh walks up to its part, then calls `onPick(component)`.
  - Pins are HTML buttons `data-action="component" data-value=i`, positioned each frame through `Vector3.project`, and hidden when behind the model.
  - `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`. Era palette accent drives `highlight` and pin colour.
  - The old `zoom` button is not rendered for model years. Camera buttons and component focus replace it.
  - OrbitControls: `enableDamping`, `minDistance=radius*1.4`, `maxDistance=radius*4`, `maxPolarAngle=Math.PI*.55`, pan off. Arrow keys orbit when the stage is focused.
- `views.mjs` markup for a model year:
  - Heading: `Functional system · 3D` / `작동 구조 · 3D`. Concept years use `Conceptual component study`.
  - `<div class="viewer3d" data-viewer3d tabindex="0" aria-label="…">`
  - Camera buttons `data-action="camera" data-value=hero|front|side|top`.
  - Today's Assembled/Disassembled buttons and the `data-explode-range` input for every model year.
  - The isolate button, the component tabs and the unchanged `component-info` block.
  - The caption: "Procedural model · an interpretation, not an engineering drawing" / "절차적 모델 · 공학 도면이 아닌 해석입니다".
- `app.mjs`:
  - New `camera` action.
  - `explode` for model years routes through `setExplode`. Reuse `applyAnatomy`'s sound thresholds by extracting them into `explodeSound(before, amount)`.
  - `component` calls `select(i, true)`. `isolate` calls `setIsolate`.
  - After `root.innerHTML=…`, when a `[data-viewer3d]` host exists: `attach`, `show` if the year changed, then apply state. Otherwise call `detach()`.
  - When `createViewer` returns null, `views.mjs` receives `s.webgl=false` and renders the old branch.

- [ ] **Step 1: Write the failing browser section** in `tests/browser.mjs`. It enters 1870, clicks `mode=inside`, then asserts:
  - (a) `.viewer3d canvas` is visible.
  - (b) After filling `[data-explode-range]` with `100`, within 1.5 s `window.__viewer3d` reports that each part's distance from its assembled position is > 0.
  - (c) Clicking each pin raises the discovery text to `3 / 3`.
  - (d) **Review Focus 1:** after clicking `language` five times, `document.querySelectorAll('canvas').length===1` and `__viewer3d.contexts===1`.
  - (e) **Review Focus 2:** after `mode=use`, `__viewer3d.running===false` within 1 s.
  - (f) **Review Focus 4:** in a second context with `addInitScript` overriding `HTMLCanvasElement.prototype.getContext` to return `null` for `webgl2` and `webgl`, Inside for 1870 shows `.system-stage` and no page errors.
- [ ] **Step 2: Start `npm run dev`, then run `npm run test:browser`.** Expected: FAIL at (a).
- [ ] **Step 3: Implement the viewer and wiring.**
- [ ] **Step 4: Run `npm test` and `npm run test:browser`.** Expected: PASS, with no page errors and no external requests.
- [ ] **Step 5: Checkpoint.**

### Task 6: Pilot polish, reduced motion, mobile, and review stop

**Files:**
- Modify: `tests/responsive.mjs` (1870 Inside at 390 px in Korean)
- Modify: `tests/browser.mjs` (reduced-motion check)
- Output: `screenshots/viewer3d/1870-*.jpg`

- [ ] **Step 1: Add tests.**
  - **Review Focus 5**, in `responsive.mjs`: 1870 Inside in Korean, `fits(390,1870)`, and the canvas `getBoundingClientRect().width` ≤ `.viewer3d` width.
  - **Review Focus 3**, in `browser.mjs` with `reducedMotion:'reduce'`: after clicking `explode` value `100`, on the next animation frame `__viewer3d` reports explode = 100.
- [ ] **Step 2: Run both test scripts.** Expected: PASS after any fixes.
- [ ] **Step 3: Capture screenshots** at 1440 × 900: assembled hero, 50 %, 100 %, a selected part with focus, isolate, top view. Add one 390 px Korean screenshot. Inspect them against the anti-goals: is it matte, warm, and does it look like the same exhibition?
- [ ] **Step 4: STOP.** Show the user the screenshots and the live dev page. Get approval or changes before Task 7.

### Tasks 7–12: Remaining models

Each task repeats the same cycle:

1. Add the year to `modelYears`.
2. `npm test` fails on the contract test.
3. Implement `src/viewer3d/models/<year>.mjs` per the spec table.
4. `npm test` passes.
5. Extend the browser section from Task 5 (b) and (c) to loop over the years done so far.
6. Capture screenshots into `screenshots/viewer3d/<year>-*.jpg`.

The component indexes are the order in `era.components`.

- **Task 7 · 1985 rotary.**
  - Handset (shell, transmitter cap, receiver cap) → 0.
  - Finger wheel, number card and dial mechanism → 1.
  - Ringer bells → 2.
  - Cord and terminal block → 3.
  - Body: cream plastic, Model 500 proportions (`public/media/rotary-reference.jpg`). The handset lifts +Y, the housing lifts above the base, and the bells sit on the base.
- **Task 8 · 2000 Nokia.** One part group per existing component (0 front housing … 6 keypad membrane), separating along +Z (front-to-back stack). Add a `study` toggle: action `study` with value `3d|photo`, state `ch.study`, default `'3d'`. When it is `photo`, today's photographic branch and `moveAnatomy` path render unchanged. The browser test toggles to `photo` and runs the existing Nokia assertions.
- **Task 9 · 2026 handset.**
  - Display → 0, camera module → 1, logic board → 2, battery → 3.
  - Activity signal → 4 is a thin floating translucent plane above the display with a dot-and-bar status glyph.
  - Stack along +Z. No logo.
- **Task 10 · 2005 desktop.**
  - Keyboard (keycap layer lifts off the plate) → 0.
  - CRT bezel plus a screen plane showing a simple client window texture drawn on a `CanvasTexture` → 1.
  - Presence layer: floating status pill above the screen → 2.
  - Tower side panel, NIC and Ethernet cable → 3.
- **Task 11 · 1850 letter.**
  - Folded sheet unfolding in three panels (hinge rotation from the `separated` transforms per panel) → 0.
  - Envelope face with address lines (`CanvasTexture`) and flap → 1.
  - Stamp → 2.
  - The wax seal and nib pen go with component 1 as context parts.
- **Task 12 · 2040 and 2100 concepts.** `concept: true` uses the `concept` material (translucent paper-white with an accent edge line through `EdgesGeometry`). The parts follow each era's four components in order.

### Task 13: Full QA and docs

**Files:**
- Modify: `QA_REPORT.md`, `PROJECT_HANDOFF.md` (code map: `src/viewer3d/`; the Limits paragraph now describes procedural models), `ASSET_MANIFEST.md` (Three.js MIT licence, and a note that models are procedural), `README.md` (no new commands)
- Copy: `node_modules/three/LICENSE` → `dist/vendor/three/LICENSE` through `build.mjs`

- [ ] **Step 1: Run `npm test`, `npm run build`, then `npm run preview`. With `EXHIBITION_URL=http://127.0.0.1:4173/`, run `npm run test:browser -- --screenshots` and `node tests/responsive.mjs --screenshots`.** Expected: all pass, no external requests, no page errors.
- [ ] **Step 2: Record the production build file count and byte total, and the added vendor bytes,** in `QA_REPORT.md`.
- [ ] **Step 3: Update the handoff and manifest.**
