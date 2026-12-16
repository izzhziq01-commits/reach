// The comparison rows replay all eight eras in both languages, and a picture that fails to load is fetched again.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { eras } from '../src/archive.mjs';
import { artifactDriver } from './artifact-driver.mjs';
const browser=await chromium.launch({headless:true,executablePath:process.env.EXHIBITION_CHROME||undefined});
const shots=process.argv.find(arg=>arg.startsWith('--shots='))?.slice(8);
const url=process.env.EXHIBITION_URL||'http://127.0.0.1:5173/';
try{
  for(const language of ['en','ko']){
    const ko=language==='ko';
    const page=await browser.newPage({viewport:{width:1440,height:900}});
    page.setDefaultTimeout(12000);
    const errors=[]; page.on('pageerror',e=>errors.push(e.message));
    const {assist,press}=artifactDriver(page);
    const click=(id,value)=>page.locator(`[data-action="${id}"]${value===undefined?'':`[data-value="${value}"]`}`).first().click();
    const jump=async index=>{await click('jump',index);await page.locator(`main[data-year="${eras[index].year}"]`).waitFor();};
    await page.goto(url);
    await page.evaluate(l=>{localStorage.setItem('disconnected-language',l);localStorage.setItem('disconnected-sound','off');},language); await page.reload();
    await click('start');
    await page.locator('[data-profile="sender"]').fill('Ren'); await page.locator('[data-profile="recipient"]').fill('Sol');
    await page.locator('[data-onboarding] [type="submit"]').click();
    await page.locator('main[data-year="1850"]').waitFor();

    // 2005: the internet plug fails twice, as it did for a visitor on an unsteady connection.
    let failures=0;
    await page.route('**/desktop-plug-ethernet.webp*',route=>failures<2?(failures++,route.abort('connectionreset')):route.continue());
    await jump(4); await click('enter-era'); await assist('iec');
    const plug=page.locator('img[src*="desktop-plug-ethernet"]').first();
    await plug.waitFor({state:'attached'});
    await page.waitForFunction(()=>document.querySelector('img[src*="desktop-plug-ethernet"]')?.naturalWidth>0,null,{timeout:8000});
    assert.equal(failures,2); assert.equal(await plug.evaluate(img=>getComputedStyle(img).opacity),'1');

    await jump(7); await click('enter-era');
    await assist('case-tacit'); await assist('position-tacit'); await press('calibrate-tacit',800);
    await click('intent','act:0'); await click('intent','tone:0'); await click('intent-preview'); await click('transmit','intent'); await click('skip-dispatch');
    const ending=page.locator('.ending-page'); await ending.waitFor({timeout:20000});
    await page.waitForTimeout(1900);
    assert.equal(await page.locator('.replay-invite').innerText(),ko?'다시 체험할 시대를 고르세요.':'Select any era to experience it again.');
    const rows=page.locator('.time-row');
    assert.equal(await rows.count(),8);
    assert.doesNotMatch(await page.locator('.ending-comparison ol').innerText(),/Experience again|다시 체험/);
    assert.equal(await page.locator('.replay-era svg[aria-hidden="true"]').count(),8);
    if(shots){
      await page.screenshot({path:`${shots}/ending-${language}.png`});
      await rows.nth(2).hover(); await page.waitForTimeout(300); await page.screenshot({path:`${shots}/ending-${language}-hover.png`});
      await page.mouse.move(2,2); await rows.nth(3).locator('button').focus(); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab'); await page.waitForTimeout(300);
      await page.screenshot({path:`${shots}/ending-${language}-focus.png`});
      for(const width of [1024,390]){ await page.setViewportSize({width,height:844}); await page.waitForTimeout(200); await page.screenshot({path:`${shots}/ending-${language}-${width}.png`,fullPage:true}); }
      await page.setViewportSize({width:1440,height:900});
    }
    for(const width of [1440,1024,390]){
      await page.setViewportSize({width,height:844});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`no sideways scroll at ${width}`);
      // Every part of the row belongs to its replay button, and the arrow never touches the delivery time.
      for(let i=0;i<8;i++){
        const result=await rows.nth(i).evaluate(row=>{
          row.scrollIntoView({block:'center'});
          const r=row.getBoundingClientRect(), button=row.querySelector('.replay-era');
          const points=[.02,.3,.6,.98].map(x=>document.elementFromPoint(r.left+r.width*x,r.top+r.height/2)?.closest('.replay-era')===button);
          const total=row.querySelector('.time-total b').getBoundingClientRect(), arrow=row.querySelector('.replay-era svg').getBoundingClientRect();
          return {points,gap:arrow.left-total.right,inside:arrow.right<=r.right+1};
        });
        assert.deepEqual(result.points,[true,true,true,true],`row ${i} at ${width}`);
        assert.ok(result.gap>=4&&result.inside,`arrow clear of the time at ${width}: ${JSON.stringify(result)}`);
      }
    }
    await page.setViewportSize({width:1440,height:900});
    for(const [i,era] of eras.entries()){
      const button=rows.nth(i).locator('.replay-era');
      assert.match(await button.getAttribute('aria-label'),new RegExp(ko?`^${era.year} 다시 체험하기`:`^Experience ${era.year} again`));
      // Alternate the ways in: a click on the picture side of the row, or the keyboard.
      if(i%2){ await button.focus(); await page.keyboard.press('Enter'); }
      else { const box=await rows.nth(i).boundingBox(); await rows.nth(i).click({position:{x:40,y:box.height/2}}); }
      await page.locator(`main[data-year="${era.year}"]`).waitFor();
      await click('enter-era');
      assert.match(await page.locator('.replay-note').innerText(),new RegExp(ko?`${era.year} 다시 체험 중`:`Replaying ${era.year}`));
      await page.locator('.chapter-nav [data-action="replay-back"]').click();
      await ending.waitFor();
      assert.equal(await page.locator('[data-comparison-year="2100"]').getAttribute('data-completed'),'true');
      await page.waitForTimeout(1500);
    }
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(`${language}: eight replays and picture recovery passed.`);
  }
}finally{await browser.close();}
