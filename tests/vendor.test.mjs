import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

test('build copies three and its addons', () => {
  execFileSync(process.execPath, ['scripts/build.mjs']);
  for (const file of [
    'build/three.module.js', 'build/three.core.js',
    'examples/jsm/controls/OrbitControls.js',
    'examples/jsm/geometries/RoundedBoxGeometry.js',
    'examples/jsm/environments/RoomEnvironment.js',
    'examples/jsm/postprocessing/GTAOPass.js',
    'examples/jsm/postprocessing/EffectComposer.js',
    'examples/jsm/postprocessing/RenderPass.js',
    'examples/jsm/postprocessing/OutputPass.js',
    'examples/jsm/postprocessing/Pass.js',
    'examples/jsm/shaders/GTAOShader.js',
    'examples/jsm/shaders/PoissonDenoiseShader.js',
    'examples/jsm/math/SimplexNoise.js',
    'LICENSE'
  ]) assert.ok(existsSync('dist/vendor/three/' + file), file);
  assert.match(readFileSync('dist/index.html', 'utf8'), /"three":"\.\/vendor\/three\/build\/three\.module\.js"/);
});
