import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { artifactDriver, viewportIssues } from './artifact-driver.mjs';
const [vw,vh]=(process.env.VIEWPORT||'1440x900').split('x').map(Number);
import { dialLimit } from '../src/hardware-view.mjs';
import { formatDuration, scenarioFor } from '../src/journey.mjs';
import { desktopHardware } from '../src/physical-scenes.mjs';
import { eras } from '../src/archive.mjs';

const origin = process.env.EXHIBITION_URL || 'http://127.0.0.1:5173/';
const shouldCapture = process.argv.includes('--screenshots');
const output = process.env.EXHIBITION_SCREENSHOTS || 'screenshots/ending-revision/after';
if (shouldCapture) await mkdir(output,{recursive:true});

const browser = await chromium.launch({headless:true, executablePath:process.env.EXHIBITION_CHROME || undefined});
const context = await browser.newContext({viewport:{width:vw,height:vh}});
const page = await context.newPage();
page.setDefaultTimeout(8500);
const errors=[],external=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('response',response=>{if(response.status()>=400) errors.push(response.status()+' '+response.url());});
await context.route('**/*',route=>{
  if (new URL(route.request().url()).origin===new URL(origin).origin) return route.continue();
  external.push(route.request().url());
  return route.abort();
});
await page.addInitScript(()=>{
  window.arrivalAudio=[];
  const play=OscillatorNode.prototype.start;
  OscillatorNode.prototype.start=function(...args){
    const scene=document.querySelector('[data-transmission]:not([hidden])');
    if(scene)window.arrivalAudio.push({phase:scene.dataset.phase,kind:scene.dataset.kind,pitch:this.frequency.value});
    return play.apply(this,args);
  };
});

const action = (id,value)=>page.locator('[data-action="'+id+'"]'+(value===undefined?'':'[data-value="'+value+'"]')).first();
const clickTarget=(id,value)=>action(id,value).click();
const click=async (action,value)=>{
    if (['language','sound','reset-open'].includes(action)) await page.locator('.exhibit-menu-trigger').click();
    return clickTarget(action,value);
  };
const title=year=>page.locator('main[data-year="'+year+'"]').waitFor();
// Soundtrack: exactly one arrangement for the current scene once the crossfade settles (dev server only).
const yearIndex={1850:0,1870:1,1985:2,2000:3,2005:4,2026:5,2040:6,2100:7};
async function music(expected){
  const ok=await page.evaluate(async expected=>{
    let m; try { m=await import('./src/soundtrack.mjs'); } catch { return 'skip'; }
    for (let i=0;i<60;i+=1) {
      const state=m.musicState();
      if (state.scene===expected && state.layers.length===1 && state.layers[0]===expected && state.all<=2) return true;
      await new Promise(r=>setTimeout(r,250));
    }
    return JSON.stringify(m.musicState());
  },expected);
  if (ok!=='skip') assert.equal(ok,true,'soundtrack for '+expected);
}
const overlay=page.locator('[data-travel]');
const dispatch=page.locator('[data-transmission]');
const delivered=page.locator('[data-delivered]');
const {drag,press,grip,workbench,assist}=artifactDriver(page);
const draft=page.locator('#draft');
const enTitle='REACH. — 250 Years of Human Communication';
const koTitle='REACH. — 250년간의 소통 방식의 변화';
const enTagline='Different technologies. Same human intention.';
const koTagline='기술은 달라져도, 서로에게 닿고자 하는 마음은 같습니다.';
async function screenshot(name,fullPage=true){
  if(!shouldCapture)return;
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(async()=>{
    // Lazy photographs outside the viewport (the gallery's later frames) load only when they come near it.
    const inView=img=>{const r=img.getBoundingClientRect();return r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight;};
    const images=[...document.images].filter(img=>img.getClientRects().length&&img.getAttribute('src')&&(img.loading!=='lazy'||inView(img)));
    return (await Promise.all(images.map(img=>img.decode().then(()=>true,()=>false)))).every(Boolean);
  });
  await page.screenshot({path:output+'/'+name+'.jpg',quality:86,type:'jpeg',fullPage});
}
async function enterExhibit(){
  await click('enter-era');
  assert.equal(await page.locator('.era-opening').isVisible(),false);
  assert.equal(await page.locator('#era-exhibit').evaluate(node=>node===document.activeElement),true);
}
// "In everyday life.": at least five photographs per era, only the current era's files requested,
// a resting pointer never holds the countdown, and browsing pauses it without losing the gallery's place.
const galleryRequests=[];
page.on('request',request=>{ const m=request.url().match(/media\/gallery\/(\d{4})-/); if(m) galleryRequests.push(m[1]); });
async function galleryCheck(year,pause=false){
  // An era revisited from its introduction shows the gallery only once the exhibit is entered.
  if(await page.locator('.era-opening').isVisible()) return assert.equal(await page.locator('[data-gallery]').count(),0);
  const section=page.locator(`[data-gallery="${year}"]`);
  assert.ok(await section.locator('.gallery-item').count()>=5,'gallery '+year);
  assert.equal(await section.locator('h2').innerText(),'In everyday life.');
  assert.deepEqual([...new Set(galleryRequests)].filter(y=>!seenGalleries.has(y)&&y!==String(year)),[],'only the current era\'s photographs load');
  seenGalleries.add(String(year));
  const strip=section.locator('.gallery-track');
  await strip.scrollIntoViewIfNeeded();
  await screenshot(year+'-gallery');
  if(!pause) return;
  const counting=await page.locator('[data-auto-count]').innerText();
  await strip.hover();
  await page.waitForTimeout(1300);
  assert.notEqual(await page.locator('[data-auto-count]').innerText(),counting,'a resting pointer does not hold the journey');
  await section.locator('[data-gallery-step="1"]').click();
  await page.locator('[data-auto].paused [data-action="advance"]').waitFor();
  await page.waitForFunction(()=>document.querySelector('[data-gallery-index]').textContent==='02');
  await page.waitForTimeout(800);
  const left=await strip.evaluate(node=>node.scrollLeft);
  assert.ok(left>0);
  await strip.focus();
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(()=>document.querySelector('[data-gallery-index]').textContent==='03');
  await page.keyboard.press('Space');
  assert.equal(await overlay.isVisible(),false,'Space on the gallery does not start travel');
  await page.waitForTimeout(900);
  const kept=await strip.evaluate(node=>node.scrollLeft);
  await click('mode','inside');
  await click('mode','use');
  assert.equal(Math.round(await page.locator('[data-gallery] .gallery-track').evaluate(node=>node.scrollLeft)),Math.round(kept),'re-render keeps the gallery position');
  assert.equal(await delivered.count(),1,'the result survives');
  await page.locator('[data-auto].paused [data-action="advance"]').waitFor();
}
const seenGalleries=new Set();
async function next(year){
  const from=await page.locator('main[data-year]').getAttribute('data-year');
  await galleryCheck(from,from==='1870');
  // After a delivery, Continue now starts the trip that automatic progression would start a few seconds later.
  await page.locator('[data-auto] [data-action="advance"]').click();
  await title(year);
  await music(yearIndex[year]);
  await screenshot(year+'-intro',false);
  await enterExhibit();
}
const stages=async (...values)=>{for(const value of values)await click('stage',value);};
const sender="Ren & O’Hara <태양> 長名🌙";
const recipient='민지 & "Nova" <Co.>';
const letter='I’d love to meet you someday. <A note for you & yours> 🌿';
let namePattern=true;
async function outbound(method,year,trigger=()=>click('transmit',method)) {
  assert.equal(await page.locator('.brand strong').innerText(),'REACH.');
  await trigger();
  await dispatch.waitFor();
  assert.match(await dispatch.locator('.transmission-top').innerText(),/^REACH\./);
  if(namePattern) {
    assert.equal(await page.locator('[data-dispatch-from]').innerText(),sender);
    assert.equal(await page.locator('[data-dispatch-to]').innerText(),recipient);
  }
  await screenshot(year+'-outbound',false);
  await page.waitForFunction(()=>document.querySelector('[data-transmission]')?.dataset.phase==='1');
  if(year===1850) {
    assert.match(await page.locator('[data-dispatch-route]').innerText(),/Liverpool → Boston.*Halifax/);
    await page.waitForFunction(()=>document.querySelector('[data-transmission]')?.dataset.postalStop==='2');
    await screenshot('1850-atlantic-crossing',false);
  }
  await page.waitForFunction(()=>document.querySelector('[data-transmission]')?.dataset.phase==='2');
  assert.equal(await page.locator('.journey-events li:not([hidden])').count(),year===1850?5:3);
  await screenshot(year+'-arrival',false);
  await dispatch.waitFor({state:'hidden'});
  await title(year);
  await delivered.waitFor();
  assert.match(await delivered.innerText(),new RegExp(formatDuration(scenarioFor(year,method).seconds,'en',true)));
  assert.equal(await page.locator('[data-action="open-reply"]').count(),0);
  await screenshot(year+'-delivered');
}
function assertNoConventionalNavigation(){
  // The photo gallery's own Previous/Next photograph buttons are not journey navigation.
  return page.getByRole('button',{name:/^(next|finish|wait)( (?!photograph)|$)/i}).count().then(n=>assert.equal(n,0));
}

try {
  await page.goto(origin);
  assert.equal(await page.locator('h1').innerText(),'REACH.');
  // The cover carries only the wordmark and the start button.
  assert.equal(await page.locator('.opening-headline, .opening-tagline, .opening-subtitle').count(),0);
  assert.equal(await page.title(),enTitle);
  assert.equal(await page.locator('meta[property="og:title"]').getAttribute('content'),enTitle);
  const favicon=await page.request.get(new URL(await page.locator('link[rel="icon"]').getAttribute('href'),origin).href);
  assert.equal(favicon.status(),200);
  assert.equal(favicon.headers()['content-type'],'image/png');
  assert.deepEqual(await page.locator('[data-year-marker]').evaluateAll(nodes=>nodes.map(node=>Number(node.dataset.yearMarker))),eras.map(e=>e.year));
  assert.equal(eras.length,8);
  await assertNoConventionalNavigation();
  await screenshot('opening');
  const menu=page.locator('#exhibit-menu');
  assert.equal(await menu.isVisible(),false);
  await page.locator('.exhibit-menu-trigger').press('Enter');
  assert.equal(await menu.isVisible(),true);
  await page.keyboard.press('Escape');
  assert.equal(await menu.isVisible(),false);
  await click('start');
  const submit=page.locator('[data-onboarding] [type="submit"]');
  assert.equal(await page.locator('[data-onboarding] input').count(),2);
  assert.equal(await page.locator('.brand strong').innerText(),'REACH.');
  await screenshot('onboarding-empty');
  await page.locator('[data-profile="sender"]').fill(sender);
  await page.locator('[data-profile="recipient"]').fill(recipient);
  await screenshot('onboarding-filled');
  await submit.click();
  assert.ok((await page.locator('.departure').innerText()).includes(recipient));
  await screenshot('personalized-opening');
  assert.equal(galleryRequests.length,0,'no gallery photographs load before the exhibit');
  await click('depart');
  await screenshot('1850-intro',false);
  await enterExhibit();
  await screenshot('1850-chapter');
  await music(0);
  // No skipping ahead before the message is delivered; Compare is a view inside the era, not an exit.
  assert.equal(await page.locator('[data-action="advance"]').count(),0);
  await click('mode','inside');
  await click('mode','compare');
  assert.equal(await page.locator('main[data-year="1850"] [data-comparison-year]').count(),8);
  assert.equal(await page.locator('.ending-page, [data-action="replay"]').count(),0);
  await click('mode','use');
  await title(1850);
  assert.equal(await page.locator('[data-action="advance"]').count(),0);
  await page.keyboard.press('Space',{delay:155});
  await overlay.waitFor({state:'hidden'});
  await title(1850);
  await drag('pen');
  await draft.fill('Ordinary');
  await draft.press('Space');
  assert.equal(await draft.inputValue(),'Ordinary ');
  assert.equal(await overlay.isVisible(),false);
  await draft.fill(letter);
  assert.equal(await page.locator('[data-letter-ink]').innerText(),letter);
  await screenshot('1850-composition');
  await drag('fold',{afterMove:()=>screenshot('1850-fold')});
  await drag('letter');
  await drag('seal');
  await screenshot('envelope-back');
  await press('turn-envelope');
  await press('address');
  assert.equal(await page.locator('.postal-address .person-name').count(),1);
  assert.match(await page.locator('.postal-address').innerText(),/Boston, Mass./);
  await screenshot('envelope-address');
  await drag('stamp');
  await outbound('post',1850,()=>drag('post'));
  await assertNoConventionalNavigation();

  // Hovering Explore inside holds the countdown so the visitor can discover it.
  await page.locator('.explore-inside').hover();
  const heldAt=await page.locator('[data-auto-count]').innerText();
  await page.waitForTimeout(2600);
  assert.equal(await page.locator('[data-auto-count]').innerText(),heldAt);
  assert.equal(await page.locator('[data-auto][data-held]').count(),1);
  await page.mouse.move(5,5);
  // Automatic progression: no key is held. Pause stops the countdown; Continue resumes the journey.
  assert.equal(await page.locator('#hold-instruction, [data-hold]').count(),0);
  await page.locator('[data-auto] [data-action="auto-pause"]').click();
  await page.waitForTimeout(1200);
  await title(1850);
  await page.locator('[data-auto].paused [data-action="advance"]').waitFor();
  await galleryCheck(1850);
  await page.locator('.exhibit-menu-trigger').click();
  await page.locator('#exhibit-menu').waitFor();
  await click('close-menu');
  await click('mode','inside');
  await click('mode','use');
  await page.locator('[data-auto].paused [data-action="advance"]').click();
  await overlay.waitFor();
  assert.equal(await page.locator('.travel-wordmark').innerText(),'REACH.');
  await title(1870);
  assert.equal(await overlay.isVisible(),false);
  await music(1);
  assert.equal(await page.locator('button[data-year-marker], a[data-year-marker]').count(),0);
  assert.equal(await page.locator('.signal-line [data-action="jump"]').count(),8);
  assert.equal(await page.locator('.signal-line [aria-current="step"]').getAttribute('data-value'),'1');
  await title(1870);
  await enterExhibit();
  await screenshot('1870-binding');
  await drag('binding');
  assert.equal(await page.locator('.telegraph-work [data-morse-key]').count(),0);
  const key=page.locator('.key-specimen [data-morse-key]');
  await key.scrollIntoViewIfNeeded();
  await screenshot('telegraph-ready');
  const box=await key.boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await page.mouse.down();
  await page.waitForTimeout(340);
  assert.notEqual(await page.locator('.lever-photograph').evaluate(el=>getComputedStyle(el).transform),'none');
  await screenshot('1870-key-depressed');
  await page.mouse.up();
  assert.equal(await page.locator('.morse-guide .entered').count(),1);
  await key.press('Enter',{delay:45});
  assert.match(await page.locator('.morse-prompt').innerText(),/again/);
  assert.equal(await page.locator('.morse-guide .entered').count(),1);
  for(const symbol of ['-','.','.','-']) {
    await key.press('Enter',{delay:symbol==='-'?350:50});
  }
  await page.locator('.tape-send').waitFor();
  await screenshot('1870-ready-tape');
  await outbound('telegram',1870);

  await next(1985);
  await screenshot('1985-line');
  await drag('line');
  await screenshot('1985-handset');
  await drag('handset',{duringMove:()=>screenshot('1985-handset-lifting')});
  await click('book');
  assert.ok((await page.locator('.address').innerText()).includes(recipient));
  // Over a network the telephone photograph can still be loading; measure the dial after layout settles.
  await page.waitForFunction(()=>[...document.querySelectorAll('.artifact img')].every(image=>image.complete),null,{timeout:20000});
  await page.waitForTimeout(300);
  const digit=page.locator('.dial-digit[data-value="5"]');
  const hole=await digit.boundingBox(), wheel=await page.locator('[data-dial]').boundingBox();
  const center={x:wheel.x+wheel.width/2,y:wheel.y+wheel.height/2};
  const x=hole.x+hole.width/2,y=hole.y+hole.height/2;
  const radians=Math.atan2(y-center.y,x-center.x),radius=Math.hypot(x-center.x,y-center.y);
  await page.mouse.move(x,y);
  await page.mouse.down();
  for(let step=1;step<=24;step++){
    const angle=radians+step/24*dialLimit(5)*Math.PI/180;
    await page.mouse.move(center.x+Math.cos(angle)*radius,center.y+Math.sin(angle)*radius);
  }
  await screenshot('1985-dial-rotating');
  await page.mouse.up();
  assert.equal(await page.locator('.dial-record output').innerText(),'5');
  await page.keyboard.type('550135');
  assert.equal(await page.locator('.dial-record output').innerText(),'5550135');
  await outbound('call',1985);

  await next(2000);
  const explore=page.getByRole('button',{name:'Explore inside'});
  assert.equal(await explore.evaluate(el=>getComputedStyle(el).transform),'none');
  await screenshot('nokia');
  await explore.click();
  await page.locator('.viewer3d').waitFor();
  await click('study','photo');
  await screenshot('2000-assembled');
  const range=page.locator('[data-explode-range]');
  let remainder=await page.locator('[data-component-layer]').evaluateAll(nodes=>nodes.map(n=>n.style.transform));
  for(const percent of [25,50,75,100]) {
    await range.fill(String(percent));
    const positions=await page.locator('[data-component-layer]').evaluateAll(nodes=>nodes.map(n=>n.style.transform));
    assert.equal(positions.length,7);
    assert.notDeepEqual(positions,remainder);
    remainder=positions;
    await screenshot('2000-anatomy-'+percent);
  }
  await page.locator('.hotspot[data-value="2"]').click();
  await click('zoom');
  await screenshot('2000-component');
  await click('explode','0');
  await page.waitForFunction(()=>document.querySelector('.layer-stage').dataset.exploded==='0');
  await screenshot('2000-reassembled');
  await click('mode','use');
  const prep=async (order,instruction,asset)=>{
    assert.match(await page.locator('[data-prep]').innerText(),new RegExp(`0${order} / 06`));
    assert.equal(await page.locator('#work-instruction').innerText(),instruction);
    await screenshot(asset);
  };
  await prep(1,'Drag the rear cover upward to slide it off','nokia-initial');
  await page.locator('.work-stage-hint').waitFor({state:'visible'});
  await drag('rear-cover',{wrong:[484,360]});
  assert.match(await page.locator('[data-work-status]').innerText(),/Follow the marked destination/);
  await drag('rear-cover',{duringMove:()=>screenshot('nokia-cover-sliding')});
  await prep(2,'Drag the SIM card into the marked metal slot','nokia-cover-removed');
  await drag('sim',{wrong:[719,140]});
  const simBounds=await grip('sim').boundingBox();
  await page.mouse.move(simBounds.x+simBounds.width/2,simBounds.y+simBounds.height/2);
  await page.mouse.down();
  await page.mouse.move(simBounds.x-60,simBounds.y-30,{steps:5});
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await page.mouse.up();
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  assert.equal(await workbench.getAttribute('data-step'),'sim');
  assert.equal(await page.locator('[data-grab]').count(),0);
  await click('mode','inside');
  await click('mode','use');
  await prep(2,'Drag the SIM card into the marked metal slot','nokia-sim-recovered');
  await drag('sim',{afterMove:()=>screenshot('nokia-sim-install')});
  await prep(3,'Drag the battery into the marked compartment','nokia-sim-seated');
  await drag('battery',{afterMove:()=>screenshot('nokia-battery-install')});
  await prep(4,'Drag the cover back over the handset','nokia-battery-seated');
  await drag('close-cover',{afterMove:()=>screenshot('nokia-cover-replacing')});
  await prep(5,'Drag the phone right to reveal the keypad','nokia-cover-replaced');
  await drag('inspect');
  await prep(6,'Hold the small power button at the top until the phone starts','nokia-front');
  await press('power',760);
  await screenshot('nokia-startup');
  for(const value of [2,3,4])await page.locator('.menu-key[data-value="'+value+'"]').click();
  // The phone's own keypad is invited until it is used; computer-keyboard letters point back to it.
  assert.equal(await page.locator('.phone-keys[data-invite]').count(),1);
  await screenshot('2000-keypad-invite',false);
  await page.locator('.nokia-hardware').click({position:{x:5,y:5}}).catch(()=>{});
  await page.keyboard.press('h');
  assert.equal(await page.locator('[data-keypad-hint][data-nudge]').count(),1);
  for(const value of ['6','3','3'])await page.locator('.hardware-key[data-value="'+value+'"]').click();
  assert.equal(await page.locator('.phone-keys[data-invite]').count(),0);
  assert.equal(await page.locator('.lcd output').innerText(),letter+'ME');
  await page.locator('.alternative summary').click();
  await draft.fill('Meet sometime?');
  await screenshot('2000-sms');
  await outbound('sms',2000);
  await click('mode','inside');
  await click('mode','use');

  await next(2005);
  const cable=workbench.locator('[data-live-wire]').first();
  const resting=await cable.getAttribute('d');
  await drag('iec',{wrong:desktopHardware.ports.ethernet,afterMove:async()=>assert.notEqual(await cable.getAttribute('d'),resting)});
  assert.equal(await cable.getAttribute('d'),resting);
  await drag('iec',{afterMove:()=>screenshot('2005-power')});
  await drag('ethernet',{afterMove:()=>screenshot('2005-ethernet')});
  await screenshot('2005-boot-switch');
  await press('desktop-power');
  await stages(2,3,4);
  await click('fill');
  await screenshot('2005-messenger');
  await outbound('im',2005);
  await click('previous');
  await title(2000);
  await delivered.waitFor();
  await next(2005);
  await delivered.waitFor();

  await next(2026);
  await screenshot('2026-disconnected');
  await drag('magsafe',{duringMove:()=>screenshot('2026-dragging'),afterMove:async()=>{
    assert.equal(await workbench.getAttribute('data-aligned'),'true');
    await screenshot('2026-aligned');
  }});
  await screenshot('2026-charging');
  await drag('authenticate');
  await click('method','text');
  await click('fill');
  await screenshot('2026-phone');
  await outbound('text',2026);
  await next(2040);
  await screenshot('2040-docked');
  await drag('undock-ar',{duringMove:()=>screenshot('2040-lifting')});
  assert.equal(await page.locator('.ar-wearer').isVisible(),true);
  await drag('view-ar',{wrong:[520,380]});
  assert.match(await page.locator('[data-work-status]').innerText(),/between the wearer’s eyes/);
  await drag('view-ar',{afterMove:async()=>{
    assert.equal(await workbench.getAttribute('data-aligned'),'true');
    await screenshot('2040-aligned');
  }});
  assert.equal(await page.locator('.ar-fitted').isVisible(),true);
  assert.match(await page.locator('#work-instruction').innerText(),/Frame fitted/);
  await screenshot('2040-field-calibration');
  await press('calibrate-ar',820);
  await page.locator('.wearer-view img[src$="glasses-reading-room-occupied.jpg"]').waitFor();
  await screenshot('2040-activated');
  await stages(2,3);
  await click('assist');
  await screenshot('2040-spatial');
  await outbound('assisted',2040);

  await next(2100);
  assert.equal(await page.locator('[data-action="advance"]').count(),0);
  await screenshot('2100-cased');
  await drag('case-tacit',{duringMove:()=>screenshot('2100-lifting')});
  await drag('position-tacit',{afterMove:async()=>{
    assert.equal(await workbench.getAttribute('data-aligned'),'true');
    await screenshot('2100-aligned');
  }});
  await screenshot('2100-alignment-calibration');
  await press('calibrate-tacit',770);
  await screenshot('2100-activated');
  for(const id of ['person','act','tone'])await page.locator('#intent-'+id).selectOption('0');
  await click('intent-preview');
  assert.equal(await draft.inputValue(),'Meet sometime?');
  await click('intent-cancel');
  assert.equal(await page.locator('.tick.completed').count(),7);
  await click('intent-preview');
  await screenshot('2100-intention');
  await outbound('intent',2100);
  await galleryCheck(2100);
  // The last era continues to the comparison on its own.
  await page.locator('[data-auto]').waitFor();
  await page.locator('.ending-page').waitFor({timeout:15000});
  await music('ending');
  assert.match((await page.locator('.ending-heading h1').innerText()).toUpperCase(),/^ONE MESSAGE\.\s+EIGHT ERAS\.\s+250 YEARS\.$/);
  assert.equal((await page.locator('.closing-tagline').innerText()).replace(/\s+/g,' '),enTagline);
  assert.equal(await page.locator('.closing-signature strong').innerText(),'REACH.');
  assert.deepEqual(await page.locator('.ending-heading .person-name').allTextContents(),[sender,recipient]);
  assert.equal(await page.locator('.ending-page [data-comparison-year] img').count(),8);
  assert.equal(await page.locator('.ending-page [data-completed="true"]').count(),8);
  for (const era of eras) assert.equal(await page.locator(`[data-comparison-year="${era.year}"] .time-total b`).innerText(),formatDuration(scenarioFor(era.year).seconds,'en',true));
  assert.equal(await page.locator('.ending-message blockquote').innerText(),letter);
  assert.equal(await page.locator('.ending-page [data-action="replay"]').count(),8);
  // Replay one era, leave early, and confirm the completed result is restored.
  await page.locator('[data-comparison-year="1870"] [data-action="replay"]').click();
  await title(1870);
  await page.locator('.era-opening').waitFor();
  await enterExhibit();
  assert.match(await page.locator('.replay-note').innerText(),/Replaying 1870/);
  await music(1);
  await click('replay-back');
  await page.locator('.ending-page').waitFor();
  await music('ending');
  assert.equal(await page.locator('.ending-page [data-completed="true"]').count(),8);
  await page.waitForTimeout(1900);
  await screenshot('ending');
  await assertNoConventionalNavigation();
  await click('language');
  await music('ending');
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.locator('.closing-tagline').innerText(),koTagline);
  assert.equal(await page.title(),koTitle);
  assert.equal(await page.locator('meta[property="og:title"]').getAttribute('content'),koTitle);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
  await page.waitForTimeout(1900);
  await screenshot('ending-korean-mobile');
  await click('language');
  await page.setViewportSize({width:vw,height:vh});
  await page.locator('.ending-page [data-action="home"]').click();
  await click('reset-open');
  await click('reset');
  assert.equal(await page.locator('.tick.unexplored').count(),8);
  await music('landing');

  namePattern=false;
  await page.setViewportSize({width:390,height:844});
  await click('language');
  assert.equal(await page.locator('html').getAttribute('lang'),'ko');
  assert.equal(await page.locator('h1').innerText(),'REACH.');
  assert.equal(await page.locator('.opening-copy [data-action="start"]').innerText(),'1850년에서 시작');
  await screenshot('korean-mobile-cover');
  await click('start');
  await page.locator('[data-profile="sender"]').fill('긴 작성자 이름'.repeat(4));
  await page.locator('[data-profile="recipient"]').fill('아주긴한국어이름'.repeat(5));
  await submit.click();
  await screenshot('korean-mobile-names');
  await click('depart');
  await assist('pen');
  await draft.fill('언젠가 꼭 만나고 싶어요.');
  await screenshot('korean-mobile-letter');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
  await click('sound');
  assert.equal(await action('sound').getAttribute('aria-pressed'),'false');
  await click('sound');
  assert.equal(await action('sound').getAttribute('aria-pressed'),'true');
  const cues=await page.evaluate(()=>window.arrivalAudio);
  assert.ok(cues.some(cue=>cue.kind==='sms' && cue.phase==='2'));
  assert.ok(cues.some(cue=>cue.kind==='rotary' && cue.pitch===440));
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  if (process.env.VIEWPORT_AUDIT) console.log(`Viewport ${vw}x${vh}: ${viewportIssues.length} steps with content off screen`+viewportIssues.map(i=>'\n  '+i).join(''));
  console.log('Chrome passed all eight eras, outbound delivery, actual device manipulation, the ending, final comparison and localization.');
} finally {
  await browser.close();
}
