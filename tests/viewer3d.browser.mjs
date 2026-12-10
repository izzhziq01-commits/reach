// Browser checks for the 3D disassembly viewer. Run with the dev or preview server up:
//   npm run test:viewer3d [-- --screenshots]
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { modelYears } from '../src/viewer3d/models/index.mjs';
import { eras } from '../src/archive.mjs';

// VIEWER_YEARS=1985,2000 limits the run to some models while iterating.
const years = process.env.VIEWER_YEARS ? process.env.VIEWER_YEARS.split(',').map(Number) : modelYears;
const origin = process.env.EXHIBITION_URL || 'http://127.0.0.1:5173/';
const capture = process.argv.includes('--screenshots');
const output = 'screenshots/viewer3d';
if (capture) await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.EXHIBITION_CHROME || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function open(options = {}, init) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(20000); // software rendering in CI is slow with shadows and surface maps
  const errors = [], external = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(response.status() + ' ' + response.url()); });
  await context.route('**/*', route => {
    if (new URL(route.request().url()).origin === new URL(origin).origin) return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  if (init) await page.addInitScript(init);
  await page.goto(origin);
  const clickTarget=(action, value) => page.locator(`[data-action="${action}"]` + (value === undefined ? '' : `[data-value="${value}"]`)).first().click();
  const click=async (action,value)=>{
    if (['language','sound','reset-open'].includes(action)) await page.locator('.exhibit-menu-trigger').click();
    return clickTarget(action,value);
  };
  await click('start');
  await page.locator('[data-profile="sender"]').fill('Ren'); await page.locator('[data-profile="recipient"]').fill('Sol'); await page.locator('[data-onboarding] button[type="submit"]').click();
  await click('depart');
  await page.locator('main[data-year="1850"]').waitFor();
  return { context, page, click, errors, external };
}

async function travelTo(page, year) {
  while (!(await page.locator(`main[data-year="${year}"]`).count())) {
    const now = Number(await page.locator('main[data-year]').getAttribute('data-year'));
    const nextYear = eras[eras.findIndex(era => era.year === now) + 1].year;
    await page.locator('main').focus();
    await page.keyboard.down('Space');
    await page.locator(`main[data-year="${nextYear}"]`).waitFor();
    await page.keyboard.up('Space');
  }
}

const shot = async (page, name) => { if (capture) await page.locator('.model-anatomy').screenshot({ path: `${output}/${name}.jpg`, type: 'jpeg', quality: 86 }); };
// Generous: the software renderer used in CI draws each frame on the CPU.
const idle = page => page.waitForFunction(() => window.__viewer3d && !window.__viewer3d.running, null, { timeout: 30000 });

try {
  const { context, page, click, errors, external } = await open();
  for (const year of years) {
    await travelTo(page, year);
    await click('mode', 'inside');
    const canvas = page.locator('.viewer3d canvas');
    await canvas.waitFor();
    assert.ok(await canvas.isVisible(), `${year} canvas visible`);
    await idle(page);
    await shot(page, `${year}-assembled`);

    await page.locator('[data-explode-range]').fill('100');
    await page.waitForFunction(() => window.__viewer3d.offsets().filter(Boolean).length > 0, null, { timeout: 1500 });
    await idle(page);
    const offsets = await page.evaluate(() => window.__viewer3d.offsets());
    assert.ok(offsets.filter(distance => distance > 0).length >= offsets.length / 2, `${year} parts separate`);
    await shot(page, `${year}-separated`);

    const count = eras.find(era => era.year === year).components.length;
    let pinned = 0;
    for (let i = 0; i < count; i++) {
      // A pin can leave the frame after the camera focuses elsewhere; the component list is the other path.
      const pin = page.locator(`.viewer3d [data-pin="${i}"]`);
      await idle(page);
      if (await pin.evaluate(node => getComputedStyle(node).visibility === 'visible' && !node.hidden)) await pin.click();
      else await page.locator(`.system-flow [data-action="component"][data-value="${i}"]`).click();
      pinned += 1;
    }
    assert.match(await page.locator('.component-info .hint').innerText(), new RegExp(`^${count} / ${count}`), `${year} discoveries`);
    await idle(page);
    await shot(page, `${year}-selected`);

    await click('isolate');
    await idle(page);
    await shot(page, `${year}-isolated`);
    await click('isolate');
    await click('camera', 'top');
    await idle(page);
    await shot(page, `${year}-top`);
    await click('camera', 'hero');

    if (year === 2000) {
      await click('study', 'photo');
      await page.locator('.layer-stage').waitFor();
      assert.equal(await page.locator('canvas.viewer3d-canvas').count(), 0, 'photo study detaches the canvas');
      await click('study', '3d');
      await page.locator('.viewer3d canvas').waitFor();
    }

    // Review Focus 1: re-rendering keeps one canvas and one context.
    for (let i = 0; i < 5; i++) await click('language');
    assert.equal(await page.locator('canvas.viewer3d-canvas').count(), 1, `${year} one canvas`);
    assert.equal(await page.evaluate(() => window.__viewer3d.contexts), 1, `${year} one context`);

    // Review Focus 2: leaving Inside stops the frame loop.
    await click('explode', '0');
    await click('mode', 'use');
    await page.waitForFunction(() => !window.__viewer3d.running, null, { timeout: 1000 });
    assert.equal(await page.locator('canvas.viewer3d-canvas').count(), 0, `${year} canvas detached`);
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await context.close();

  // Review Focus 3: reduced motion jumps straight to the target.
  {
    const { context, page, click, errors } = await open({ reducedMotion: 'reduce' });
    await travelTo(page, modelYears[0]);
    await click('mode', 'inside');
    await page.locator('.viewer3d canvas').waitFor();
    await click('explode', '100');
    assert.equal(await page.evaluate(() => new Promise(done => requestAnimationFrame(() => done(window.__viewer3d.explode)))), 100);
    const moved = await page.evaluate(() => new Promise(done => requestAnimationFrame(() => done(window.__viewer3d.offsets().filter(distance => distance > 0).length))));
    assert.ok(moved > 0, 'reduced motion moves the parts at once');
    assert.deepEqual(errors, []);
    await context.close();
  }

  // Review Focus 4: without WebGL the still diagram returns.
  {
    const { context, page, click, errors } = await open({}, () => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        return /webgl/.test(type) ? null : original.call(this, type, ...rest);
      };
    });
    await travelTo(page, modelYears[0]);
    await click('mode', 'inside');
    await page.locator('.system-stage .system-image').waitFor();
    assert.equal(await page.locator('.viewer3d').count(), 0);
    assert.deepEqual(errors, []);
    await context.close();
  }
  // Review Focus 5: 390 px in Korean keeps the canvas inside its stage with no page overflow.
  {
    const { context, page, click, errors } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await click('language');
    for (const year of years) {
      await travelTo(page, year);
      await click('mode', 'inside');
      await page.locator('.viewer3d canvas').waitFor();
      await idle(page);
      const { scroll, canvas, stage } = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        canvas: document.querySelector('.viewer3d canvas').getBoundingClientRect().width,
        stage: document.querySelector('.viewer3d').getBoundingClientRect().width
      }));
      assert.ok(scroll <= 390, `${year} page overflow ${scroll}`);
      assert.ok(canvas <= stage + .5, `${year} canvas ${canvas} > stage ${stage}`);
      await page.locator('[data-explode-range]').fill('100');
      await idle(page);
      await shot(page, `${year}-mobile-ko`);
      await click('mode', 'use');
    }
    assert.deepEqual(errors, []);
    await context.close();
  }
  process.stdout.write(`Viewer checks passed for ${years.join(', ')}\n`);
} finally {
  await browser.close();
}
