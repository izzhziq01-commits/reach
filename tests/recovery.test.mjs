import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../src/session.mjs';
import { eras } from '../src/archive.mjs';
import { setups } from '../src/physical-scenes.mjs';
import { canStepBack, refusal, restartChapter, stageOrder, stepBack } from '../src/recovery.mjs';

const chapter=values=>Object.assign(createSession().chapters[0],values);

test('a setup step back keeps the letter and every earlier step',()=>{
  const c=chapter({physical:4,draft:'Meet me'});
  assert.equal(stepBack(1850,c),true);
  assert.equal(c.physical,3); assert.equal(c.draft,'Meet me');
  assert.equal(canStepBack(1850,chapter({physical:0})),false);
  assert.equal(canStepBack(1850,chapter({physical:7,completed:true})),false);
});
test('stepping back never strands a visitor: every opened era walks back to its first step',()=>{
  for (const {year} of eras) {
    const c=chapter({physical:setups[year].length,opened:true,stage:stageOrder[year]?.at(-1)??1,book:true,digits:'555',morse:['--','.'],marks:'',choice:'text',draft:'Hi'});
    let steps=0;
    while (stepBack(year,c)) assert.ok(++steps<30,`${year} loops`);
    assert.equal(c.physical,0); assert.equal(c.opened,false); assert.equal(c.draft,'Hi');
  }
});
test('telegraph steps back one signal at a time, across letters',()=>{
  const c=chapter({physical:1,opened:true,morse:['--','.'],marks:''});
  stepBack(1870,c); assert.deepEqual([c.morse,c.marks],[['--'],'']);
  stepBack(1870,c); assert.deepEqual([c.morse,c.marks],[[],'-']);
});
test('restart clears the device but keeps the words',()=>{
  const c=restartChapter(createSession().chapters[0],chapter({physical:5,completed:true,delivery:{},draft:'Hello'}));
  assert.deepEqual([c.physical,c.completed,c.delivery,c.draft],[0,false,null,'Hello']);
});
test('every step explains each mistake a visitor can make, in both languages',()=>{
  for (const {year} of eras) for (const step of setups[year]) {
    assert.ok(step.hint?.length===2 && step.label.length===2,step.id);
    const reasons=step.hold?['early']:step.to?['tap','wrong','far']:['off'];
    for (const reason of reasons) { const [en,ko]=refusal(step,reason); assert.ok(en && ko); assert.match(ko,/[가-힣]/); }
  }
});
