// Captures the unscrolled viewport at every step, as a visitor meets it. Usage: node tests/step-shots.mjs <dir> [WxH] [en|ko]
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const [dir='screenshots/steps',size='1366x768',lang='en']=process.argv.slice(2);
const [width,height]=size.split('x').map(Number);
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.EXHIBITION_CHROME||undefined});
const page=await browser.newPage({viewport:{width,height}});
page.setDefaultTimeout(15000);
page.on('pageerror',e=>console.log('PAGEERROR',e.message));
let n=0;
const shot=async name=>{ await page.waitForTimeout(450); await page.screenshot({path:`${dir}/${String(++n).padStart(2,'0')}-${name}.jpg`,type:'jpeg',quality:80}); };
const act=(id,value)=>page.locator(`[data-action="${id}"]${value===undefined?'':`[data-value="${value}"]`}:visible`).first();
const click=async(id,value)=>act(id,value).click();
const step=async id=>{ const g=page.locator(`[data-grip="${id}"]`); await g.waitFor(); await shot(id); await g.press('Enter'); await g.waitFor({state:'detached'}); };
const sent=async (name,method)=>{ await click('transmit',method); await page.waitForTimeout(700); await shot(name+'-sending'); await click('skip-dispatch'); await page.locator('[data-delivered]').waitFor(); if(await act('auto-pause').count()) await click('auto-pause'); await page.evaluate(()=>scrollTo(0,0)); await shot(name+'-result'); };
const enter=async year=>{ await page.locator(`main[data-year="${year}"]`).waitFor(); await shot(year+'-intro'); await click('enter-era'); };
const next=async()=>{ await act('advance').click(); await page.waitForTimeout(400); };
try{
  await page.goto(process.env.EXHIBITION_URL||'http://127.0.0.1:5173/');
  await page.evaluate(l=>{localStorage.setItem('disconnected-language',l);localStorage.setItem('disconnected-sound','off');},lang); await page.reload();
  await shot('landing'); await click('start'); await shot('names');
  await page.locator('[data-profile="sender"]').fill('Ren'); await page.locator('[data-profile="recipient"]').fill('Sol');
  await page.locator('[data-onboarding] [type="submit"]').click();
  await page.waitForTimeout(300);
  if (await act('depart').count()) { await shot('departure'); await click('depart'); }
  await enter(1850); await step('pen'); await shot('1850-write'); await page.locator('#draft').fill('I’d love to meet you someday.');
  for(const id of ['fold','letter','seal','turn-envelope','stamp']) await step(id);
  await page.locator('[data-grip="post"]').waitFor(); await shot('post'); await page.locator('[data-grip="post"]').press('Enter');
  await act('skip-dispatch').waitFor(); await shot('1850-sending'); await click('skip-dispatch'); await page.locator('[data-delivered]').waitFor(); await shot('1850-result'); await page.locator('.gallery').scrollIntoViewIfNeeded(); await page.evaluate(()=>scrollTo(0,0)); await next();
  await enter(1870); await step('binding'); await shot('1870-key');
  const key=page.locator('[data-morse-key]');
  for(const m of ['-','-','.','.','-']){ await key.focus(); await page.keyboard.down('Enter'); await page.waitForTimeout(m==='-'?430:60); await page.keyboard.up('Enter'); await page.waitForTimeout(80);} await shot('1870-ready'); await sent('1870','telegram'); await next();
  await enter(1985); await step('line'); await step('handset'); await shot('1985-lifted'); await click('book'); await shot('1985-book'); await page.locator('main').focus(); await page.keyboard.type('555',{delay:120}); await shot('1985-dialling'); await page.keyboard.type('9',{delay:90}); await shot('1985-wrong-digit'); await page.locator('main').focus(); await page.keyboard.type('0135',{delay:120}); await shot('1985-ready'); await sent('1985','call'); await next();
  await enter(2000); for(const id of ['rear-cover','sim','battery','close-cover','inspect','power']) await step(id);
  await act('stage',2).waitFor(); await shot('2000-menu'); for(const v of [2,4]) { await click('stage',v); await shot('2000-stage'+v); } await sent('2000','sms'); await next();
  await enter(2005); for(const id of ['iec','ethernet','desktop-power']) await step(id); await act('stage',3).waitFor(); for(const v of [3,4]){ await shot('2005-before'+v); if(await act('stage',v).count()) await click('stage',v); } await shot('2005-chat'); await sent('2005','im'); await next();
  await enter(2026); for(const id of ['magsafe','authenticate']) await step(id); await shot('2026-methods'); if(await act('method','text').count()) await click('method','text'); await shot('2026-text'); await sent('2026','text'); await next();
  await enter(2040); for(const id of ['undock-ar','view-ar','calibrate-ar']) await step(id); await act('stage',3).waitFor(); for(const v of [3]){ await shot('2040-before'+v); if(await act('stage',v).count()) await click('stage',v); } await shot('2040-review'); await sent('2040'); await next();
  await enter(2100); for(const id of ['case-tacit','position-tacit','calibrate-tacit']) await step(id); await shot('2100-select');
  await click('intent','act:0'); await click('intent','tone:0'); await shot('2100-chosen'); await click('intent-preview'); await shot('2100-review'); await sent('2100','intent'); await next();
  await page.locator('.ending-page').waitFor(); await page.waitForTimeout(1500); await shot('ending');
}catch(e){ console.log('STOPPED after',n,e.message.split('\n')[0]); await page.screenshot({path:dir+'/stopped.jpg',type:'jpeg'}); }
finally{ await browser.close(); console.log(n,'shots'); }
