import test from 'node:test';
import assert from 'node:assert/strict';
import { partProgress, springStep, settled, mixTransform } from '../src/viewer3d/motion.mjs';

test('partProgress is 0 before its delay and 1 at 100', () => {
  assert.equal(partProgress(20,.3),0);
  assert.equal(partProgress(100,.3),1);
});
test('partProgress staggers', () => assert.ok(partProgress(60,0) > partProgress(60,.4)));
test('springStep converges', () => {
  let state={value:0,velocity:0};
  for (let i=0;i<120;i++) state=springStep(state,100,1/60);
  assert.ok(settled(state,100));
});
test('springStep jumps under reduced motion', () =>
  assert.deepEqual(springStep({value:0,velocity:0},100,1/60,true),{value:100,velocity:0}));
test('springStep tolerates a long frame', () => {
  const {value}=springStep({value:0,velocity:0},100,5);
  assert.ok(Number.isFinite(value) && value<=140);
});
test('mixTransform midpoint', () =>
  assert.deepEqual(mixTransform({position:[0,0,0],rotation:[0,0,0]},{position:[0,2,0],rotation:[0,0,0]},.5).position,[0,1,0]));

import * as THREE from 'three';
import { modelYears, loadModel } from '../src/viewer3d/models/index.mjs';
import { createMaterials } from '../src/viewer3d/materials.mjs';
import { validateModel } from '../src/viewer3d/contract.mjs';
import { eras } from '../src/archive.mjs';

test('every registered model satisfies the contract', async () => {
  for (const year of modelYears) {
    const { default: build } = await loadModel(year);
    const era = eras.find(e => e.year === year);
    assert.deepEqual(validateModel(build(THREE, createMaterials(THREE)), era.components.length), [], String(year));
  }
});

test('validateModel reports a missing component', () => {
  const part = id => ({ id, component: 0, object: new THREE.Object3D(),
    assembled: { position: [0,0,0], rotation: [0,0,0] }, separated: { position: [0,1,0], rotation: [0,0,0] }, delay: 0 });
  const view = { position: [0,0,5], target: [0,0,0] };
  const model = { parts: [part('a')], pins: [{ component: 0, part: 'a', offset: [0,0,0] }],
    cameras: { hero: view, front: view, side: view, top: view }, radius: 1 };
  assert.ok(validateModel(model, 2).length >= 1);
  assert.deepEqual(validateModel(model, 1), []);
});
