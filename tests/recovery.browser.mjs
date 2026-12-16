// A first-time visitor makes the likely mistakes in every era and must always be told what to do and be able to go on.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { artifactDriver } from './artifact-driver.mjs';
const browser=await chromium.launch({headless:true,executablePath:process.env.EXHIBITION_CHROME||undefined});
try{
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  page.setDefaultTimeout(9000);
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.EXHIBITION_URL||'http://127.0.0.1:5173/');
  await page.evaluate(()=>{localStorage.setItem('disconnected-language','en');localStorage.setItem('disconnected-sound','off');}); await page.reload();
  const {drag,press,grip,assist,workbench}=artifactDriver(page);
  const act=(id,value)=>page.locator(`[data-action="${id}"]${value===undefined?'':`[data-value="${value}"]`}:visible`).first();
  const click=(id,value)=>act(id,value).click();
  const status=()=>page.locator('[data-work-status]').innerText();
  const refused=async pattern=>{ await page.waitForFunction(()=>document.querySelector('[data-work-status]')?.textContent); assert.match(await status(),pattern); };
  const at=id=>grip(id).waitFor();
  const year=value=>page.locator(`main[data-year="${value}"]`).waitFor();
  const centre=async l=>{const b=await l.boundingBox();return[b.x+b.width/2,b.y+b.height/2];};
  const tapOnly=async id=>{const[x,y]=await centre(grip(id));await page.mouse.move(x,y);await page.mouse.down();await page.mouse.up();};
  const jump=async(index,value)=>{await click('jump',index);await year(value);await click('enter-era');};

  // Names: blank submission points at the empty field, Back keeps what was typed.
  assert.match(await page.locator('.opening-premise').innerText(),/handwritten letters in 1850 to imagined/);
  await click('start');
  await page.locator('[data-profile="sender"]').fill('Ren');
  await click('home'); await click('start');
  assert.equal(await page.locator('[data-profile="sender"]').inputValue(),'Ren');
  await page.locator('[data-profile="recipient"]').fill('Sol');
  await page.locator('[data-onboarding] [type="submit"]').click();
  await year(1850);
  assert.match(await act('enter-era').innerText(),/Write a letter/);
  await click('start'); await page.locator('[data-onboarding] [type="submit"]').click(); await year(1850);
  // Only the button opens the era; a click on the picture does not.
  await page.mouse.click(1000,400); assert.equal(await page.locator('.era-opening').isVisible(),true);
  await click('enter-era'); await at('pen');

  // 1850: tap instead of drag, drop far away, then a near miss that still snaps in.
  await tapOnly('pen'); await refused(/drag/i);
  assert.equal(await act('assist-step').isVisible(),true,'help is offered after a slip');
  await drag('pen',{wrong:[620,420]}); await refused(/ink pot/);
  // Released beside the circle rather than inside it: close enough.
  { const [x,y]=await centre(grip('pen')), b=await workbench.boundingBox(); await page.mouse.move(x,y); await page.mouse.down();
    await page.mouse.move(b.x+.405*b.width,b.y+.27*b.height,{steps:10}); await page.mouse.up(); }
  await at('fold');
  assert.match(await page.locator('#work-instruction').innerText(),/Write your message/);
  await page.locator('#draft').fill('Meet me by the river.');
  assert.match(await page.locator('#work-instruction').innerText(),/fold/);
  await drag('fold'); await at('letter');
  await click('step-back'); await at('fold');
  assert.equal(await page.locator('#draft').inputValue(),'Meet me by the river.');
  await drag('fold'); await drag('letter');
  // Looking at the photographs mid-step returns to the same step.
  await at('seal');
  await click('to-gallery'); await page.locator('[data-gallery-step="1"]').click(); await click('to-device');
  await drag('seal');
  await click('restart-era'); await at('pen');
  await assist('pen'); assert.equal(await page.locator('#draft').inputValue(),'Meet me by the river.','words survive a restart');
  for(const id of ['fold','letter','seal','turn-envelope','stamp']) await assist(id);
  await drag('post'); await click('skip-dispatch'); await page.locator('[data-delivered]').waitFor();
  // Going on, and back to a finished era: the result waits and does not count the visitor out again.
  await page.locator('[data-auto] [data-action="advance"]').click(); await year(1870);
  await click('previous'); await year(1850); await page.locator('[data-delivered]').waitFor();
  await page.locator('[data-auto].paused').waitFor();
  await page.locator('[data-auto] [data-action="advance"]').click(); await year(1870); await click('skip-intros');

  // 1870: too short, too long, correction, recovery.
  await drag('binding');
  const key=page.locator('[data-morse-key]'); const prompt=page.locator('#morse-prompt');
  await key.press('Enter',{delay:40}); assert.match(await prompt.innerText(),/too short/);
  for(let i=0;i<2;i++) await key.press('Enter',{delay:380});
  await key.press('Enter',{delay:380}); assert.match(await prompt.innerText(),/too long/);
  await click('step-back'); assert.equal(await page.locator('.morse-guide .entered').count(),1);
  for(const d of [380,50,50,380]) await key.press('Enter',{delay:d});
  await page.locator('.tape-send').click(); await click('skip-dispatch');
  await page.locator('[data-auto] [data-action="advance"]').click(); await year(1985);

  // 1985: introductions are skipped; wrong socket, wrong digit, clear, keyboard.
  await at('line');
  await drag('line',{wrong:[590,258]}); await refused(/wrong socket/);
  await drag('line'); await drag('handset');
  await click('book');
  const dialled=page.locator('.dial-record output');
  await click('digit','9'); assert.match(await page.locator('.step-error').innerText(),/That was 9.*highlighted 5/);
  assert.equal(await dialled.innerText(),'—');
  await click('digit','5'); assert.equal(await dialled.innerText(),'5');
  assert.equal(await page.locator('.step-error').count(),0);
  await click('clear-number'); assert.equal(await dialled.innerText(),'—');
  for(const d of '5550135') await click('digit',d);
  assert.match(await page.locator('.device-instruction').innerText(),/Press Call Sol/);
  await click('transmit','call'); await click('skip-dispatch'); await page.locator('[data-delivered]').waitFor();
  await click('auto-pause');

  // 2000: cover barely moved, power released early, back through the menus.
  await click('jump',3); await year(2000); await at('rear-cover');
  await drag('rear-cover',{wrong:[484,225]}); await refused(/further up/);
  for(const id of ['rear-cover','sim','battery','close-cover','inspect']) await drag(id);
  const [px,py]=await centre(grip('power')); await page.mouse.move(px,py); await page.mouse.down(); await page.waitForTimeout(200); await page.mouse.up();
  await refused(/Hold a little longer/);
  await press('power',900); await act('stage',2).waitFor();
  await click('stage',2); await click('step-back'); await act('stage',2).waitFor();
  await click('step-back'); await at('power'); await press('power',900); await act('stage',2).waitFor();
  await click('stage',2); await click('stage',4); await click('step-back'); await act('stage',4).waitFor();

  // 2005: the neighbouring socket.
  await click('jump',4); await at('iec');
  await drag('iec',{wrong:[544,238]}); await refused(/wrong socket/);
  await drag('iec'); await click('step-back'); await at('iec');
  // 2026
  await click('jump',5); await at('magsafe'); await drag('magsafe',{wrong:[560,420]}); await refused(/circle/);
  await drag('magsafe'); await drag('authenticate'); await click('method','voice'); await click('step-back');
  assert.match(await page.locator('.device-instruction').innerText(),/Choose how/);
  // 2040: forgiving alignment, early release.
  await click('jump',6); await at('undock-ar'); await drag('undock-ar');
  await drag('view-ar',{wrong:[520,380]}); await refused(/between the eyes/);
  await drag('view-ar'); await tapOnly('calibrate-ar'); await refused(/Hold a little longer/);
  // 2100
  await click('jump',7); await at('case-tacit'); for(const id of ['case-tacit','position-tacit']) await drag(id);
  await press('calibrate-tacit',900);
  // Until both choices are made the button is locked and the instruction stands in its place.
  assert.equal(await page.locator('[data-action="intent-preview"]').isDisabled(),true);
  assert.equal(await page.locator('[data-action="intent-preview"]').isVisible(),false);
  assert.match(await page.locator('.intent-next').innerText(),/one from each line/);
  await click('intent','act:0'); await click('intent','tone:1'); await click('intent-preview');
  await click('step-back'); assert.equal(await page.locator('[data-intent="tone"] [aria-pressed="true"]').innerText(),'Direct');
  // Introductions can be switched back on.
  await page.locator('.exhibit-menu-trigger').click(); await click('intros');
  // Back to an unfinished era: its place is kept.
  await click('jump',4); await at('iec');
  // Space activates a focused control instead of skipping the era.
  await page.locator('main').focus(); await page.keyboard.press('Space',{delay:900}); await year(2005); await at('iec');
  assert.deepEqual(errors,[]);
  console.log('Every era explains mistakes, steps back, restarts and lets the visitor go on.');
}finally{await browser.close();}
