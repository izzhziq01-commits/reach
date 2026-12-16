import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { eras } from '../src/archive.mjs';
import { artifactDriver } from './artifact-driver.mjs';

const browser=await chromium.launch({headless:true,executablePath:process.env.EXHIBITION_CHROME||undefined});
try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const click=(id,value)=>page.locator('[data-action="'+id+'"]'+(value?'[data-value="'+value+'"]':'')).first().click();
  const {assist,press}=artifactDriver(page);
  await page.goto(process.env.EXHIBITION_URL||'http://127.0.0.1:5173/');
  // The signal line is the deliberate way to pass over eras; their messages stay unsent.
  async function advance(year) {
    await click('jump',String(eras.findIndex(era=>era.year===year)));
    await page.locator('main[data-year="'+year+'"]').waitFor();
  }
  await click('start');
  await page.locator('[data-profile="sender"]').fill('Ren'); await page.locator('[data-profile="recipient"]').fill('Sol'); await page.locator('[data-onboarding] button[type="submit"]').click();
  for(const year of [1870,1985,2000,2005,2026])await advance(year);
  await click('enter-era');
  await assist('magsafe');
  await assist('authenticate');
  await click('method','text');
  await page.locator('#draft').fill('I’d love to meet you someday, Sol.');
  await click('transmit','text');
  await page.waitForFunction(()=>document.querySelector('[data-dispatch-phase]').textContent.startsWith('Delivered'));
  if(process.argv.includes('--screenshots'))await page.screenshot({path:'screenshots/refinement/2026-arrival.jpg',type:'jpeg'});
  await page.locator('[data-transmission]').waitFor({state:'hidden'});
  await page.locator('[data-delivered]').waitFor();
  for(const year of [2040,2100])await advance(year);
  await click('enter-era');
  await assist('case-tacit');
  await assist('position-tacit');
  await press('calibrate-tacit',800);
  await click('intent','act:0');
  await click('intent','tone:0');
  await click('intent-preview');
  await click('transmit','intent');
  await click('skip-dispatch');
  await page.locator('main').focus();
  await page.keyboard.down('Space');
  await page.locator('.ending-page').waitFor();
  await page.keyboard.up('Space');
  assert.match(await page.locator('.ending-page h1').innerText(),/One message.*250 years/is);
  assert.equal(await page.locator('.ending-message').count(),0);
  assert.equal(await page.locator('[data-comparison-year="1850"]').getAttribute('data-completed'),'false');
  assert.match(await page.locator('[data-comparison-year="1850"]').innerText(),/Not sent · scenario only/);
  assert.equal(await page.locator('[data-comparison-year="1850"] .time-total').innerText(),'14 days');
  assert.equal(await page.locator('[data-comparison-year="1985"]').getAttribute('data-completed'),'false');
  assert.equal(await page.locator('[data-comparison-year="2026"]').getAttribute('data-completed'),'true');
  if(process.argv.includes('--screenshots')) {
    await page.waitForTimeout(1800);
    await page.screenshot({path:'screenshots/ending-revision/after/ending-skipped-letter.jpg',type:'jpeg',fullPage:true});
  }
  console.log('Modern delivery and skipped-letter ending both passed.');
}finally{await browser.close();}
