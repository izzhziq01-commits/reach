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
test('the thumbnails and credits sit beside index.html within the submission limits', () => {
  const image = readFileSync('dist/thumbnail.jpg'), film = readFileSync('dist/thumbnail.mp4');
  let at = 2;
  while (![0xc0, 0xc1, 0xc2].includes(image[at + 1])) at += 2 + image.readUInt16BE(at + 2);
  assert.deepEqual([image.readUInt16BE(at + 7), image.readUInt16BE(at + 5)], [720, 480]);
  assert.ok(image.length <= 500_000);
  assert.equal(film.toString('latin1', 4, 8), 'ftyp');
  assert.ok(film.length <= 4_000_000);
  assert.ok(existsSync('dist/CREDITS.md') && existsSync('dist/media/gallery/CREDITS.md'));
});
test('the page names one public address for search and sharing', () => {
  const html = readFileSync('dist/index.html', 'utf8');
  const home = 'https://izzhziq01-commits.github.io/reach/';
  for (const text of [`rel="canonical" href="${home}"`, `property="og:url" content="${home}"`, `property="og:image" content="${home}media/social-preview.jpg"`])
    assert.ok(html.includes(text), text);
  assert.ok(existsSync('dist/media/social-preview.jpg'));
  JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
});
