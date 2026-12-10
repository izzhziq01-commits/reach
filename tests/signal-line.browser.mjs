import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// The signal line under the header jumps straight to any era, marks where the visitor is and what was sent.
const browser=await chromium.launch({headless:true,executablePath:process.env.EXHIBITION_CHROME||undefined});
try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.EXHIBITION_URL||'http://127.0.0.1:5173/');
  await page.evaluate(()=>localStorage.setItem('disconnected-language','en')); await page.reload();
  await page.locator('[data-action="start"]').click();
  await page.locator('[data-profile="sender"]').fill('Ren'); await page.locator('[data-profile="recipient"]').fill('Sol');
  await page.locator('[data-onboarding] button[type="submit"]').click();
  assert.equal(await page.locator('.signal-line').count(),0,'no signal line before the journey starts');
  await page.locator('[data-action="depart"]').click();
  await page.locator('main[data-year="1850"]').waitFor();
  const jumps=page.locator('.signal-line [data-action="jump"]');
  assert.equal(await jumps.count(),8);
  assert.equal(await page.locator('.signal-line [aria-current="step"]').getAttribute('data-value'),'0');
  assert.match(await jumps.nth(3).getAttribute('aria-label'),/^2000 · .+ · not visited$/);
  await jumps.nth(5).click();
  await page.locator('main[data-year="2026"]').waitFor();
  assert.equal(await page.locator('.signal-line [aria-current="step"]').getAttribute('data-value'),'5');
  assert.equal(await page.locator('.signal-line li[data-here]').getAttribute('data-kind'),'wave');
  assert.match(await jumps.nth(0).getAttribute('aria-label'),/visited$/);
  await jumps.nth(1).click();
  await page.locator('main[data-year="1870"]').waitFor();
  assert.deepEqual(errors,[]);
  console.log('Signal line jumps forward and back between eras.');
}finally{await browser.close();}
