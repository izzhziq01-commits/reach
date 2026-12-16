// The phone, the contact points, the language of suggested wording, and the size of the quiet controls.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { eras } from '../src/archive.mjs';
import { artifactDriver } from './artifact-driver.mjs';

const shots=process.argv[2];
if (shots) await mkdir(shots,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.EXHIBITION_CHROME||undefined});
async function open(viewport,language,extra={}) {
  const page=await browser.newPage({viewport,...extra});
  page.setDefaultTimeout(15000);
  page.on('pageerror',error=>{ throw error; });
  await page.goto(process.env.EXHIBITION_URL||'http://127.0.0.1:5173/');
  await page.evaluate(l=>{localStorage.setItem('disconnected-language',l);localStorage.setItem('disconnected-sound','off');},language);
  await page.reload();
  const act=(id,value)=>page.locator(`[data-action="${id}"]${value===undefined?'':`[data-value="${value}"]`}:visible`).first();
  const click=(id,value)=>act(id,value).click();
  const jump=async year=>{
    await click('jump',String(eras.findIndex(era=>era.year===year)));
    await page.locator(`main[data-year="${year}"]`).waitFor();
    if (await act('enter-era').count()) await click('enter-era');
  };
  const shot=name=>shots?page.waitForTimeout(400).then(()=>page.screenshot({path:`${shots}/${name}.png`})):undefined;
  await click('start');
  await page.locator('[data-profile="sender"]').fill('Ren'); await page.locator('[data-profile="recipient"]').fill('Sol');
  await page.locator('[data-onboarding] button[type="submit"]').click();
  await click('enter-era');
  return {page,act,click,jump,shot,...artifactDriver(page)};
}
const targets=async page=>page.locator('.step-tool:visible,.chapter-nav .button:visible').evaluateAll(list=>list.map(node=>{
  const {width,height}=node.getBoundingClientRect(); return {text:node.textContent.trim(),width,height,size:parseFloat(getComputedStyle(node).fontSize)};
}));

try {
  // Contact points: while the part is held over the target, the ring confirms and the touching end is inside it.
  for (const viewport of [{width:1440,height:900},{width:1366,height:768}]) {
    const {page,click,jump,drag,press,shot}=await open(viewport,'en');
    const aligned=id=>({afterMove:async()=>{
      assert.equal(await page.locator('[data-workbench]').getAttribute('data-aligned'),'true',id+' is aligned at the ring');
      await shot(`${viewport.width}-aligned-${id}`);
    }});
    await drag('pen',{afterMove:async()=>{
      const gap=await page.evaluate(()=>{
        const pen=document.querySelector('[data-grip="pen"] img').getBoundingClientRect(), well=document.querySelector('.ink-well').getBoundingClientRect();
        // The ink's centre in the photograph, and the nib at the left end of the pen's.
        return {x:pen.left-(well.left+well.width*.49),y:pen.top+pen.height*.58-(well.top+well.height*.3),r:well.width*.27};
      });
      assert.ok(Math.hypot(gap.x,gap.y)<gap.r,'the nib is over the ink: '+JSON.stringify(gap));
      await aligned('pen').afterMove();
    }});
    for (const item of await targets(page)) { assert.ok(item.height>=44,item.text+' '+item.height); assert.ok(item.size>=16,item.text+' '+item.size); }
    await click('fill');
    for (const id of ['fold','letter','seal']) await drag(id,aligned(id));
    await press('turn-envelope',0);
    await drag('stamp',aligned('stamp'));
    await jump(1870); await drag('binding',aligned('binding'));
    await jump(1985); await drag('line',aligned('line'));
    await jump(2005); await drag('iec',aligned('iec')); await drag('ethernet',aligned('ethernet'));
    await page.close();
  }

  // Every way of reaching someone lives on the phone, and what was sent stays there.
  for (const method of ['text','voice','video','group','location']) {
    const {page,act,click,jump,drag,shot}=await open({width:1440,height:900},method==='voice'?'ko':'en');
    await jump(2026); await drag('magsafe'); await drag('authenticate');
    assert.equal(await page.locator('.chapter img[src*="phone-charging"]').count(),0,'no charging screen after unlocking');
    assert.equal(await page.locator('.smartphone [data-action="method"]').count(),5);
    await click('method',method);
    if (method==='text'||method==='group') { assert.equal(await act('transmit').isDisabled(),true); await page.locator('#draft').fill('See you at the library'); }
    if (method==='voice') await click('voice');
    assert.ok(await page.locator('.smartphone [data-action="transmit"]').isVisible());
    assert.equal(await page.locator('.phone-screen').evaluate(node=>node.scrollHeight>node.clientHeight+1||node.scrollWidth>node.clientWidth+1),false,method+' fits the screen');
    await shot('phone-'+method);
    await click('transmit'); await click('skip-dispatch'); await page.locator('[data-delivered]').waitFor();
    assert.ok(await page.locator('.smartphone .phone-sent').isVisible());
    await shot('phone-'+method+'-sent');
    await page.close();
  }

  // Suggested wording follows the language; the visitor's own words never change.
  for (const own of [false,true]) {
    const {page,click,jump,drag,press,shot}=await open({width:1440,height:900},'ko');
    const draft=page.locator('#draft');
    const language=async()=>{ await page.locator('.exhibit-menu-trigger').click(); await click('language'); await page.keyboard.press('Escape'); };
    await drag('pen'); await click('fill');
    assert.equal(await draft.inputValue(),'언젠가 꼭 만나고 싶어요.');
    if (own) await draft.fill('Mine, 그대로');
    await language(); assert.equal(await draft.inputValue(),own?'Mine, 그대로':'Let’s meet someday.');
    await language(); assert.equal(await draft.inputValue(),own?'Mine, 그대로':'언젠가 꼭 만나고 싶어요.');
    await jump(2100); await drag('case-tacit'); await drag('position-tacit'); await press('calibrate-tacit',850);
    const picture=()=>page.locator('[data-intention-wave]').evaluate(node=>node.toDataURL());
    const before=await picture();
    await click('intent','act:1'); await page.waitForTimeout(1000); const one=await picture();
    await click('intent','tone:2'); await page.waitForTimeout(1000); const two=await picture();
    assert.ok(before!==one && one!==two,'each choice changes the wave');
    assert.equal(two,await (await page.waitForTimeout(300),picture()),'and then it rests');
    await shot('2100-together-gentle'); await click('intent-preview');
    assert.equal(await draft.inputValue(),'괜찮으시면 같이 시간을 보내면 좋겠어요.');
    assert.equal(await page.locator('[data-delivered],[data-transmission]:visible').count(),0,'nothing is sent before approval');
    await language(); assert.equal(await draft.inputValue(),'If you’d like, we can spend some time together.');
    await page.close();
  }

  // On a telephone-sized screen the phone keeps its controls reachable and nothing spills sideways.
  for (const width of [320,390]) {
    const {page,click,jump,assist,press,shot}=await open({width,height:844},'ko',{reducedMotion:'reduce'});
    await jump(2026); await assist('magsafe'); await assist('authenticate'); await shot(`m${width}-2026`);
    for (const method of ['text','location']) {
      await click('method',method); await shot(`m${width}-2026-${method}`);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,width+' overflow');
    }
    for (const item of await targets(page)) assert.ok(item.height>=44,item.text);
    const note=await page.locator('.gallery-note').boundingBox();
    assert.ok(note.width>width*.75,'the gallery introduction has the full width: '+Math.round(note.width));
    await page.locator('.gallery').scrollIntoViewIfNeeded(); await shot(`m${width}-gallery`);
    await jump(2100); await assist('case-tacit'); await assist('position-tacit'); await press('calibrate-tacit',850);
    await click('intent','act:0'); await click('intent','tone:1'); await shot(`m${width}-2100`);
    await page.close();
  }
  console.log('Final polish checks passed');
} finally { await browser.close(); }
