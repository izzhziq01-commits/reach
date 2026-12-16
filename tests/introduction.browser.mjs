import assert from 'node:assert/strict';
import * as playwright from 'playwright';
import { eras } from '../src/archive.mjs';

// Every introduction is one locked screen: nothing scrolls, nothing sits underneath, everything fits,
// and only the entry button (or Skip introductions) opens the exhibit. ENGINE=webkit runs the Safari engine.
const engine=process.env.ENGINE||'chromium';
const browser=await playwright[engine].launch({executablePath:engine==='chromium'?process.env.EXHIBITION_CHROME||undefined:undefined});
const url=process.env.EXHIBITION_URL||'http://127.0.0.1:5173/';
const sizes=[[1920,1080],[1440,900],[1366,768],[1280,800],[1280,600],[1024,768],[768,1024],[683,384],[390,844],[320,568],[844,390],[667,375],[568,320]];
const errors=[];
async function open(lang,options={}) {
  const context=await browser.newContext({viewport:{width:1366,height:768},...options});
  const page=await context.newPage(); page.setDefaultTimeout(8000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await page.evaluate(l=>{localStorage.setItem('disconnected-language',l);localStorage.setItem('disconnected-sound','off');},lang);
  await page.reload();
  await page.locator('[data-action="start"]').click();
  await page.locator('[data-profile="sender"]').fill('Ren'); await page.locator('[data-profile="recipient"]').fill('Sol');
  await page.locator('[data-onboarding] [type="submit"]').click();
  return page;
}
const act=(page,name,value)=>page.locator(`[data-action="${name}"]${value===undefined?'':`[data-value="${value}"]`}`).first();
const jump=async(page,index)=>{ await act(page,'jump',index).click(); await page.locator(`main[data-year="${eras[index].year}"]`).waitFor(); };
const locked=async(page,where)=>{
  const at=await page.evaluate(()=>{
    const root=document.documentElement; window.scrollTo(200,900); document.body.scrollTop=900;
    return {x:scrollX,y:scrollY,body:document.body.scrollTop,tall:root.scrollHeight-innerHeight,wide:root.scrollWidth-innerWidth,bar:innerWidth-root.clientWidth,
      flag:root.hasAttribute('data-introduction'),intro:Boolean(document.querySelector('.era-opening')),under:document.querySelectorAll('.chapter-grid,.device-panel,.gallery,.chapter-nav').length};
  });
  assert.deepEqual(at,{x:0,y:0,body:0,tall:0,wide:0,bar:0,flag:true,intro:true,under:0},where);
};
try {
  for (const lang of ['en','ko']) {
    const page=await open(lang);
    for (const [index,era] of eras.entries()) {
      if (index) await jump(page,index);
      for (const [width,height] of sizes) {
        await page.setViewportSize({width,height});
        const where=`${lang} ${era.year} ${width}x${height}`;
        await locked(page,where);
        const bad=await page.evaluate(()=>{
          const head=Math.max(...[...document.querySelectorAll('.brand,.signal-line,.exhibit-menu-trigger')].map(e=>e.getBoundingClientRect().bottom));
          return [...document.querySelectorAll('.era-opening-copy>:not(.era-actions),.era-actions button')].map(e=>[e.className||e.tagName,e.getBoundingClientRect()])
            .filter(([,r])=>r.top<head||r.left<0||r.bottom>innerHeight||r.right>innerWidth||!r.height).map(([n,r])=>`${n} ${Math.round(r.top)}-${Math.round(r.bottom)} head ${Math.round(head)}`);
        });
        assert.deepEqual(bad,[],where+' fits');
      }
      await page.setViewportSize({width:1366,height:768});
      await page.mouse.move(900,400);
      for (const [x,y] of [[0,900],[900,0],[0,-900]]) await page.mouse.wheel(x,y);
      for (const key of ['Space','PageDown','End','ArrowDown','ArrowRight','Tab','Tab','Tab','5']) await page.keyboard.press(key);
      await page.mouse.click(1000,300);
      await page.waitForTimeout(120);
      await locked(page,`${lang} ${era.year} after wheel, keys and a click on the picture`);
      // The menu still works over the locked screen.
      await page.locator('.exhibit-menu-trigger').click();
      assert.equal(await act(page,'sources').isVisible(),true);
      await act(page,'close-menu').click();
      await act(page,'enter-era').click();
      const entered=await page.evaluate(()=>{ window.scrollTo(0,400); return {y:scrollY,flag:document.documentElement.hasAttribute('data-introduction'),intro:document.querySelectorAll('.era-opening').length}; });
      assert.equal(entered.flag,false); assert.equal(entered.intro,0);
      assert.ok(entered.y>0,`${era.year} scrolls to its photographs once entered`);
    }
    // Going on to an introduction from a scrolled page starts at the top, locked.
    await page.reload(); await page.locator('[data-action="start"]').click();
    for (const field of ['sender','recipient']) await page.locator(`[data-profile="${field}"]`).fill('Ren');
    await page.locator('[data-onboarding] [type="submit"]').click();
    await act(page,'enter-era').click();
    await page.evaluate(()=>window.scrollTo(0,9999));
    await jump(page,1); await locked(page,'next era after a scrolled page');
    await act(page,'previous').click();
    assert.equal(await page.locator('.era-opening').count(),0,'an era already entered reopens at the device');
    await jump(page,1);
    await act(page,'skip-intros').click();
    assert.equal(await page.locator('main[data-year="1870"][data-exhibit-entered] .workbench').count(),1,'Skip introductions opens this device');
    await jump(page,2);
    assert.equal(await page.locator('.era-opening').count(),0,'later introductions stay off');
    await page.context().close();
  }
  // Keyboard: Enter on the button opens the era.
  const keys=await open('en');
  await act(keys,'enter-era').focus(); await keys.keyboard.press('Enter');
  assert.equal(await keys.locator('.era-opening').count(),0);
  await keys.context().close();
  // Touch swipes, through the browser's own gesture handling (Chrome only).
  if (engine==='chromium') {
    const page=await open('en',{viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    const cdp=await page.context().newCDPSession(page);
    const swipe=async()=>{ await cdp.send('Input.synthesizeScrollGesture',{x:200,y:150,yDistance:-120,speed:800,gestureSourceType:'touch'}); await page.waitForTimeout(300); };
    for (const [index,era] of eras.entries()) {
      if (index) await jump(page,index);
      await swipe(); await locked(page,era.year+' after a swipe');
    }
    await act(page,'enter-era').click(); await swipe();
    assert.ok(await page.evaluate(()=>scrollY)>0,'touch scrolling returns inside the exhibit');
    await page.context().close();
  }
  assert.deepEqual(errors,[]);
  console.log(`${engine}: all eight introductions stay locked, fit 13 screen sizes in both languages and open only on request.`);
} finally { await browser.close(); }
