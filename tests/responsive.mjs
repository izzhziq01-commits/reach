import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { artifactDriver } from './artifact-driver.mjs';
import { eras } from '../src/archive.mjs';
import { setups } from '../src/physical-scenes.mjs';

const url=process.env.EXHIBITION_URL || 'http://127.0.0.1:5173/';
const browser=await chromium.launch({headless:true,executablePath:process.env.EXHIBITION_CHROME || undefined});
const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
const page=await context.newPage();
const capture=process.argv.includes('--screenshots');
const output=process.env.EXHIBITION_SCREENSHOTS || 'screenshots/refinement';
if(capture)await mkdir(output,{recursive:true});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
const clickTarget=(action,value)=>page.locator('[data-action="'+action+'"]'+(value?'[data-value="'+value+'"]':'')).first().click();
const click=async (action,value)=>{
    if (['language','sound','reset-open'].includes(action)) await page.locator('.exhibit-menu-trigger').click();
    return clickTarget(action,value);
  };
const {assist,grip,workbench}=artifactDriver(page);
async function shot(name) {
  if (!capture) return;
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:output+'/'+name+'.jpg',quality:85,type:'jpeg',fullPage:true});
}
async function fits(width,year){
  await page.evaluate(()=>document.fonts.ready);
  const actual=await page.evaluate(()=>document.documentElement.scrollWidth);
  assert.ok(actual<=width,year+' document overflow '+actual+' > '+width);
  const overlap=await page.evaluate(()=>{
    const first=document.querySelector('.chapter-copy h1')?.getBoundingClientRect();
    const second=document.querySelector('.artifact,.workshop')?.getBoundingClientRect();
    if(!first||!second)return false;
    return Math.min(first.right,second.right)-Math.max(first.left,second.left)>2 &&
      Math.min(first.bottom,second.bottom)-Math.max(first.top,second.top)>2;
  });
  assert.equal(overlap,false,year+' heading overlaps artifact');
  const ratio=await page.evaluate(()=>{
    const node=document.querySelector('.chapter');
    if(!node)return 21;
    const colors=getComputedStyle(node);
    function light(value){
      const bytes=value.trim().slice(1).match(/../g).map(x=>parseInt(x,16)/255);
      const raw=bytes.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
      return raw[0]*.2126+raw[1]*.7152+raw[2]*.0722;
    }
    const pair=[light(colors.getPropertyValue('--scene')),light(colors.getPropertyValue('--ink'))].sort((a,b)=>a-b);
    return (pair[1]+.05)/(pair[0]+.05);
  });
  assert.ok(ratio>=4.5,year+' contrast '+ratio);

}
async function touchDrag(id){
  const handle=grip(id);
  await handle.scrollIntoViewIfNeeded();
  const to=async element=>{
    const b=await element.boundingBox();
    return {x:b.x+b.width/2,y:b.y+b.height/2};
  };
  const cdp=await context.newCDPSession(page);
  for(const [type,points] of [
    ['touchStart',[await to(handle)]],['touchMove',[await to(workbench.locator('[data-drop]'))]],['touchEnd',[]]
  ]) await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  await handle.waitFor({state:'detached'});
}
try{
  await page.goto(url);
  await click('language');await click('start');
  await page.locator('[data-profile="sender"]').fill('김하늘 · 오래된 친구 (리버풀)'.repeat(3));
  await page.locator('[data-profile="recipient"]').fill('박별이 · 아주 긴 이름 (보스턴)'.repeat(3));
  await shot('mobile-ko-onboarding');
  await page.locator('[data-onboarding] [type="submit"]').click();
  await click('enter-era');
  await shot('mobile-ko-1850-start');
  await touchDrag('pen');
  await page.locator('#draft').fill('언젠가 만나고 싶어요.');
  await fits(390,1850);
  await shot('mobile-ko-1850-paper');
  for(const id of ['fold','letter','seal','turn-envelope','stamp','post'])await assist(id);
  assert.match(await page.locator('[data-dispatch-route]').innerText(),/리버풀 → 보스턴.*핼리팩스/);
  await click('skip-dispatch');
  assert.match(await page.locator('[data-delivered]').innerText(),/14일/);
  for(const era of eras.slice(1)){
    await click('jump',String(eras.indexOf(era)));
    await page.locator('main[data-year="'+era.year+'"]').waitFor();
    await click('enter-era');
    for(const width of [320,390,768,1440]){
      await page.setViewportSize({width,height:844});
      await fits(width,era.year);
    }
    await page.setViewportSize({width:390,height:844});
    if(era.year===1870){
      await touchDrag('binding');
      await fits(390,era.year);
      await shot('mobile-ko-1870-key');
      const bounds=await page.locator('[data-morse-key]').boundingBox();
      const cdp=await context.newCDPSession(page);
      const touchPoints=[{x:bounds.x+bounds.width/2,y:bounds.y+bounds.height/2}];
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints});
      await page.waitForTimeout(350);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      assert.equal(await page.locator('.morse-guide .entered').count(),1);
      await page.setViewportSize({width:320,height:844});
      await fits(320,era.year);
      await shot('mobile-ko-1870-signal');
      await page.setViewportSize({width:390,height:844});
    }
    if(era.year===1985){await assist('line');await assist('handset');await fits(390,era.year);await shot('mobile-ko-1985-dial');}
    if(era.year===2000){
      for(const id of ['rear-cover','sim','battery','close-cover','inspect','power']){
        assert.equal(await workbench.getAttribute('data-step'),id);
        if(id==='power')await shot('mobile-ko-nokia-front');
        if(id==='rear-cover') await touchDrag(id);
        else await assist(id);
      }
      for(const stage of ['2','4'])await click('stage',stage);
      await click('transmit','sms');
      await click('skip-dispatch');
      assert.match(await page.locator('[data-delivered]').innerText(),/10초/);
    }
  }
  // On a phone the controls always start below the device picture, and gesture labels stay inside the bench.
  const clear=async label=>assert.deepEqual(await page.evaluate(()=>{
    const problems=[],grid=document.querySelector('.chapter-grid');
    const panel=grid.querySelector('.device-panel,[data-delivered]')?.getBoundingClientRect();
    if(panel&&!grid.matches('.wearer-view'))for(const part of grid.querySelectorAll('.artifact img')){
      const box=(part.closest('.rotary-specimen')||part).getBoundingClientRect(); // the dial photograph is cropped by its frame
      if(box.height&&Math.min(box.bottom,panel.bottom)-Math.max(box.top,panel.top)>4)problems.push((part.className||'picture')+' covers the panel by '+Math.round(box.bottom-panel.top));
    }
    const bench=grid.querySelector('.workbench')?.getBoundingClientRect();
    if(bench)for(const tag of grid.querySelectorAll('.cue-hand b,.work-target b')){
      const box=tag.getBoundingClientRect();
      if(box.width&&(box.left<bench.left-1||box.right>bench.right+1||box.top<bench.top-1||box.bottom>bench.bottom+1))problems.push(tag.textContent+' is cut off');
    }
    return problems;
  }),[],label);
  for(const language of ['ko','en'])for(const width of [390,320]){
    await page.evaluate(value=>localStorage.setItem('disconnected-language',value),language);
    await page.setViewportSize({width,height:844});
    await page.goto(url); await page.reload();
    await click('start');
    await page.locator('[data-profile="sender"]').fill('Ren');await page.locator('[data-profile="recipient"]').fill('Sol');
    await page.locator('[data-onboarding] [type="submit"]').click();
    for(const [index,era] of eras.entries()){
      if(index)await click('jump',String(index));
      await page.locator('main[data-year="'+era.year+'"]').waitFor();
      await click('enter-era');
      for(const step of setups[era.year]){
        if(era.year===1850&&step.id==='fold')await page.locator('#draft').fill('Hi');
        await clear([language,width,era.year,step.id].join(' '));
        await assist(step.id);
      }
      if(era.year===1850)await click('skip-dispatch');
      else await clear([language,width,era.year,'device'].join(' '));
    }
  }
  assert.deepEqual(errors,[]);
  console.log('Korean responsive audit passed at 320, 390, 768 and 1440 px with long names and a touch-operated Morse key.');
}finally{await browser.close();}
