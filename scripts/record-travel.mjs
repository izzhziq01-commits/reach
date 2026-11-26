import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { artifactDriver } from '../tests/artifact-driver.mjs';

const temporary=await mkdtemp(join(tmpdir(),'reach-travel-'));
const flags = {'--nokia':'nokia-anatomy','--nokia-prep':'nokia-preparation','--desktop':'desktop-connection','--letter':'letter-delivery'};
const mode = flags[process.argv[2]] || 'time-travel';
const output='screenshots/refinement';
const target=join(output,mode+'.mp4');
const browser=await chromium.launch({headless:true,executablePath:process.env.EXHIBITION_CHROME || undefined});

try {
  const height=mode==='time-travel'?720:900;
  const context=await browser.newContext({viewport:{width:1280,height}});
  const page=await context.newPage();
  await page.addInitScript(()=>{
    const NativeContext=window.AudioContext;
    const nativeConnect=AudioNode.prototype.connect;
    window.AudioContext=class extends NativeContext {
      constructor() {
        super();
        this.capture=this.createMediaStreamDestination();
        window.exhibitAudio=this;
      }
    };
    AudioNode.prototype.connect=function(destination,...args) {
      if (this.context.capture && destination===this.context.destination) nativeConnect.call(this,this.context.capture);
      return nativeConnect.call(this,destination,...args);
    };
    window.beginExhibitRecording=()=>{
      const recorder=new MediaRecorder(window.exhibitAudio.capture.stream,{mimeType:'audio/webm;codecs=opus'});
      const parts=[];
      recorder.ondataavailable=event=>parts.push(event.data);
      window.endExhibitRecording=()=>new Promise(resolve=>{
        recorder.onstop=async()=>{
          const buffer=new Uint8Array(await new Blob(parts,{type:'audio/webm'}).arrayBuffer());
          resolve(Array.from(buffer));
        };
        recorder.stop();
      });
      recorder.start();
    };
  });
  await page.goto(process.env.EXHIBITION_URL || 'http://127.0.0.1:4173/');
  const click=(action,value)=>page.locator(`[data-action="${action}"]${value===undefined?'':`[data-value="${value}"]`}`).first().click();
  const year=target=>page.locator(`main[data-year="${target}"]`).waitFor();
  async function hold(target,release=true) {
    await page.locator('main').focus();
    await page.keyboard.down('Space');
    await year(target);
    if (release) await page.keyboard.up('Space');
  }
  await click('start');
  await click('fictional');
  await click('depart');
  const {drag,press,assist}=artifactDriver(page);
  if (['nokia-anatomy','nokia-preparation','desktop-connection'].includes(mode)) {
    for (const target of [1870,1985,2000]) await hold(target);
    if (mode==='nokia-anatomy') {
      await click('mode','inside');
      await page.locator('.layer-stage').scrollIntoViewIfNeeded();
    } else if (mode==='desktop-connection') await hold(2005);
  }
  await page.waitForFunction(()=>window.exhibitAudio?.state==='running');
  await page.locator('main').focus();
  const cdp=await context.newCDPSession(page);
  const frames=[];
  cdp.on('Page.screencastFrame',event=>{
    if(event.metadata.timestamp) frames.push({data:event.data,time:event.metadata.timestamp});
    void cdp.send('Page.screencastFrameAck',{sessionId:event.sessionId});
  });
  await page.evaluate(()=>window.beginExhibitRecording());
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:76,maxWidth:1280,maxHeight:height,everyNthFrame:1});
  await page.waitForTimeout(350);
  if (mode==='time-travel') {
    await page.keyboard.press('Space',{delay:535});
    await page.locator('[data-travel]').waitFor({state:'hidden'});
    await year(1850);
    await page.waitForTimeout(250);
    await hold(1870,false);
    await page.waitForTimeout(1400);
    await year(1870);
    await page.keyboard.up('Space');
    await assist('binding');
    for (const symbols of ['--','.','.','-']) {
      const key=page.locator('[data-morse-key]');
      for (const symbol of symbols) await key.press('Enter',{delay:symbol==='-'?350:90});
    }
    await click('transmit','telegram');
    await page.locator('[data-transmission]').waitFor({state:'hidden'});
    await page.locator('[data-delivered]').waitFor();
  } else if (mode==='letter-delivery') {
    await drag('pen',{pace:18});
    await page.locator('#draft').fill('Let’s meet someday.');
    for (const step of ['fold','letter','seal']) await drag(step,{pace:20});
    for (const step of ['turn-envelope','address']) await press(step);
    for (const step of ['stamp','post']) await drag(step,{pace:20});
    await page.locator('[data-transmission]').waitFor({state:'hidden'});
    await page.locator('[data-delivered]').waitFor();
  } else if (mode==='nokia-preparation') {
    for (const id of ['rear-cover','sim','battery','close-cover','inspect','power']) {
      if (id==='power') await press(id,740);
      else await drag(id,{pace:22});
      await page.waitForTimeout(110);
    }
    await page.locator('.menu-key[data-value="2"]').waitFor();
  } else if (mode==='desktop-connection') {
    await drag('iec',{wrong:[589,311],pace:20});
    await page.waitForTimeout(220);
    await drag('iec',{pace:30});
    await drag('ethernet',{pace:30});
    await press('desktop-power');
    await page.locator('.messenger').waitFor();
  } else {
    const range=page.locator('[data-explode-range]');
    const box=await range.boundingBox();
    const y=box.y+box.height/2;
    await page.mouse.move(box.x+8,y);
    await page.mouse.down();
    for (let step=1; step<=24; step+=1) {
      await page.mouse.move(box.x+8+(box.width-16)*step/24,y);
      await page.waitForTimeout(step%6===0?210:38);
    }
    await page.mouse.up();
    await range.press('End');
    await page.waitForTimeout(400);
    await click('component',2);
    await click('isolate');
    await click('zoom');
    await page.waitForTimeout(850);
    await click('zoom');
    await click('explode',0);
    await page.waitForFunction(()=>document.querySelector('.layer-stage').dataset.exploded==='0');
  }
  await page.waitForTimeout(750);
  await cdp.send('Page.stopScreencast');
  const audio=await page.evaluate(()=>window.endExhibitRecording());
  const audioFile=join(temporary,'travel.webm');
  await writeFile(audioFile,Buffer.from(audio));
  if (frames.length<20 || audio.length<1000) throw new Error('Incomplete audiovisual capture');
  const concat=[];
  for(let i=0;i<frames.length;i+=1) {
    const {data,time}=frames[i];
    const path=join(temporary,i+'.jpg');
    await writeFile(path,Buffer.from(data,'base64'));
    concat.push("file '"+path+"'",'duration '+(i===frames.length-1?.56:Math.max(.015,frames[i+1].time-time)));
  }
  concat.push("file '"+join(temporary,(frames.length-1)+'.jpg')+"'");
  const frameList=join(temporary,'frames.txt');
  await writeFile(frameList,concat.join('\n'));
  await mkdir(output,{recursive:true});
  execFileSync('ffmpeg',['-loglevel','error','-y','-f','concat','-safe','0','-i',frameList,'-i',audioFile,
    '-c:v','libx264','-crf','21','-pix_fmt','yuv420p','-r','30','-c:a','aac','-b:a','96k','-shortest','-movflags','+faststart',target]);
  console.log(JSON.stringify({frames:frames.length,audioBytes:audio.length,mode,output:target}));
} finally {
  await browser.close();
  await rm(temporary,{recursive:true,force:true});
}
