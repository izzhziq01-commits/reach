import assert from 'node:assert/strict';
import { test } from 'node:test';
import { eras, archivedEras, eraIndex, facts, signals } from '../src/archive.mjs';
import { formatDuration, scenarioFor } from '../src/journey.mjs';
import { dialLimit } from '../src/hardware-view.mjs';
import { observedSignals } from '../src/devices.mjs';
import { calendarAt, chargeDuration, createTraveler, crossingDuration } from '../src/travel.mjs';
import { cablePath, fits } from '../src/manipulation.mjs';
import { setups } from '../src/physical-scenes.mjs';
import { nokiaLayout } from '../src/anatomy.mjs';
import { transmissionFor } from '../src/transmission.mjs';
import { pulseSymbol, morseWord } from '../src/early-devices.mjs';
import { createSession, measureAction, progress, tap, backspace, fictionalNumber } from '../src/session.mjs';

test('multi-tap cycles letters, commits with time or key change, and supports punctuation and numbers', () => {
  const state = createSession().chapters[1];
  tap(state,'6',0);
  tap(state,'3',50);
  tap(state,'3',100);
  tap(state,'3',1000);
  assert.equal(state.draft,'MED');
  tap(state,'3',1100);
  tap(state,'8',1200);
  tap(state,'0',1300);
  tap(state,'3',1400);
  tap(state,'3',1500);
  tap(state,'3',1600);
  tap(state,'3',1700);
  for (let i=0;i<3;i+=1) tap(state,'1',1800 + i*100);
  assert.equal(state.draft,'MEET 3?');
  backspace(state);
  assert.equal(state.draft,'MEET 3');
  assert.equal(state.pending,null);
});

test('the SMS cap applies to new characters while allowing the current character to cycle', () => {
  const state = createSession().chapters[1];
  state.draft = 'A'.repeat(159);
  tap(state,'2',0);
  tap(state,'2',100);
  tap(state,'1',200);
  assert.equal(state.draft,'A'.repeat(159)+'B');
});

test('elapsed time excludes idle gaps, and reset creates independent state', () => {
  const session = createSession();
  const chapter = session.chapters[0];
  measureAction(chapter,0,null);
  measureAction(chapter,4999,0);
  measureAction(chapter,10000,4999);
  assert.equal(chapter.actions,3);
  assert.equal(chapter.active,4999);
  assert.equal(chapter.delivery,null);
  chapter.visited = true;
  chapter.reflection = 0;
  chapter.discoveries.push(0);
  assert.equal(progress(chapter),'visited');
  chapter.completed = true;
  assert.equal(progress(chapter),'completed');
  assert.equal(progress(session.chapters[1]),'unexplored');
  assert.deepEqual(createSession().chapters[0].discoveries,[]);
  assert.equal(createSession().profile.sender,'');
  assert.equal(fictionalNumber,'5550135');
});

test('the eight primary chapters and four archive chapters remain separate', () => {
  assert.deepEqual(eras.map(e=>e.year),[1850,1870,1985,2000,2005,2026,2040,2100]);
  assert.deepEqual(archivedEras.map(e=>e.year),[1920,1995,2015,2070]);
  assert.deepEqual(eras.filter(e=>e.future).map(e=>e.year),[2040,2100]);
  for(const era of eras) {
    assert.ok(era.components.length>=3);
    assert.ok(era.signals.every(i=>i<signals.length && ![9,10].includes(i)));
    assert.ok(era.source.every(id=>facts[id]));
  }
  assert.deepEqual(observedSignals(eras[eraIndex(2026)],{method:'video'}),[0,5]);
  assert.deepEqual(observedSignals(archivedEras.at(-1),{method:'direct'}),[1]);
});

test('travel reverses under the threshold and waits for release after one adjacent crossing', () => {
  let now=0, requested, lastPaint;
  const landed=[];
  const traveler=createTraveler({
    paint:(_,phase,amount)=>{lastPaint={phase,amount};},
    land:trip=>landed.push(trip), clear:()=>{}
  }, {now:()=>now, request:fn=>{requested=fn;return 1;}, cancel:()=>{requested=undefined;}});
  const tick=elapsed=>{now+=elapsed;requested?.(now);};
  assert.equal(traveler.press(1),true);
  tick(300);
  traveler.release();
  tick(12);
  assert.equal(lastPaint.phase,'reversing');
  assert.equal(traveler.press(1),false);
  tick(310);
  assert.equal(traveler.state(),'idle');
  assert.deepEqual(landed,[]);
  assert.equal(traveler.press(1),true);
  tick(chargeDuration);
  assert.equal(traveler.state(),'transitioning');
  tick(crossingDuration);
  assert.equal(traveler.state(),'waiting-for-release');
  assert.equal(traveler.press(2),false);
  assert.deepEqual(landed,[1]);
  traveler.release();
  assert.equal(traveler.press(2),true);
  tick(chargeDuration);
  traveler.interrupt();
  assert.deepEqual(landed,[1,2]);
  assert.equal(traveler.state(),'idle');
  assert.equal(calendarAt(eras,0.5),1860);
});

test('photographic anatomy separates distinct verified components and reassembles in reverse', () => {
  assert.equal(new Set(nokiaLayout(100).map(part=>part.x)).size,7);
  assert.ok(nokiaLayout(25)[0].x < nokiaLayout(0)[0].x);
  for (const percent of [25,50,75,100]) assert.notDeepEqual(nokiaLayout(percent),nokiaLayout(percent-25));
  assert.ok(nokiaLayout(0).every(part=>part.x===50));
});

test('transmissions have localized departure, relay and arrival phases for every scenario', () => {
  const methods = ['post','telegram','call','sms','im','text','assisted','intent'];
  const specs=eras.map(({year},index)=>transmissionFor(year,methods[index]));
  assert.equal(new Set(specs.map(spec=>spec.kind)).size,eras.length);
  for (const spec of [...specs,...['voice','video','group','location'].map(method=>transmissionFor(2026,method)),transmissionFor(2070,'direct')]) {
    assert.ok(spec.duration>=2000 && spec.duration<=5000);
    assert.ok(spec.phases.every(label=>label.length===2));
  }
});

test('duration distinguishes a dot from a dash', ()=>{
  assert.equal(pulseSymbol(80),'.');
  assert.equal(pulseSymbol(320),'-');
  assert.deepEqual(morseWord,['--','.','.','-']);
});


test('typed connectors recover from mismatches and guided assembly follows the physical order', ()=>{
  const [power,ethernet,desktopSwitch]=setups[2005];
  assert.equal(fits(power,ethernet.to,true),false);
  assert.equal(fits(ethernet,power.to,true),false);
  assert.equal(fits(power,power.to,true),true);
  assert.notEqual(cablePath(power.cable,power.from,power.id),cablePath(power.cable,power.to,power.id));
  assert.ok(desktopSwitch.boot);
  const phone=setups[2000];
  const [cover,sim]=phone;
  assert.equal(fits(cover,[484,190],true),false);
  assert.equal(fits(cover,[484,170],false),true);
  assert.equal(fits(cover,[484,330],true),false);
  assert.equal(fits(sim,sim.to,false),true);
  assert.deepEqual(phone.map(step=>step.id),['rear-cover','sim','battery','close-cover','inspect','power']);
  assert.ok(phone.at(-1).hold>0);
  assert.ok(eras.every(era=>setups[era.year]?.length));
});


test('delivery scenarios use one outbound duration with distinct connection times', ()=>{
  assert.deepEqual(eras.map(era=>scenarioFor(era.year).seconds),[1209600,1200,12,10,3,2,1,0]);
  assert.ok(scenarioFor(1985).live);
  assert.equal(scenarioFor(2026,'video').seconds,8);
  assert.ok(scenarioFor(2026,'video').live);
  assert.ok(scenarioFor(2100).fiction);
  assert.equal(formatDuration(scenarioFor(1850).seconds),'14d');
  assert.equal(formatDuration(scenarioFor(2100).seconds,'ko'),'즉시');
});

test('each photographed rotary position has a distinct clockwise run and zero takes the longest',()=>{
  const stops=[...'1234567890'].map(dialLimit);
  assert.ok(stops.every((stop,i)=>i===0 || stop>stops[i-1]));
  assert.ok(stops.at(-1)<360);
});
