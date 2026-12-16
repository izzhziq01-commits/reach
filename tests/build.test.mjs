import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

execFileSync(process.execPath, ['scripts/build.mjs']);
const shipped = readdirSync('dist', { recursive: true }).map(String);

test('the production build carries nothing from the retired device anatomy', () => {
  assert.equal(existsSync('dist/vendor'), false);
  assert.deepEqual(shipped.filter(file => /viewer3d|anatomy|nokia-part|-inside\./.test(file)), []);
  for (const file of shipped.filter(file => /\.(mjs|html)$/.test(file)))
    assert.doesNotMatch(readFileSync('dist/' + file, 'utf8'), /from 'three|importmap|Explore inside|기기 내부 살펴보기|Compare delivery times/, file);
});
test('every picture and font named in the source is in the build', () => {
  const sources = shipped.filter(file => /\.(mjs|css|html)$/.test(file)).map(file => readFileSync('dist/' + file, 'utf8')).join('\n');
  const named = new Set([...sources.matchAll(/media\/((?:[\w-]+\/)*[\w-]+\.(?:jpg|png|webp|woff2))/g)].map(match => match[1]));
  assert.ok(named.size > 10);
  for (const file of named) if (!/^gallery\//.test(file)) assert.ok(existsSync('dist/media/' + file), file);
});
