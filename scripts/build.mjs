import { cp, mkdir, copyFile, readFile, writeFile } from 'node:fs/promises';
import { dirname, posix } from 'node:path';

// Addons the viewer imports. Their own relative imports are followed and copied too.
const addonEntries = [
  'controls/OrbitControls.js', 'geometries/RoundedBoxGeometry.js', 'environments/RoomEnvironment.js',
  'postprocessing/EffectComposer.js', 'postprocessing/RenderPass.js', 'postprocessing/GTAOPass.js', 'postprocessing/OutputPass.js'
];
async function addonClosure(entries) {
  const found = new Set();
  const visit = async file => {
    if (found.has(file)) return;
    found.add(file);
    const source = await readFile('node_modules/three/examples/jsm/' + file, 'utf8');
    for (const [, target] of source.matchAll(/from\s+'(\.{1,2}\/[^']+)'/g)) await visit(posix.normalize(posix.join(posix.dirname(file), target)));
  };
  for (const entry of entries) await visit(entry);
  return [...found].map(file => 'examples/jsm/' + file);
}
const vendorFiles = ['build/three.module.js', 'build/three.core.js', 'LICENSE', ...await addonClosure(addonEntries)];

async function buildIndex() {
  if (!process.env.REACH_PUBLIC_URL) return copyFile('index.html','dist/index.html');
  const url=new URL(process.env.REACH_PUBLIC_URL);
  if (url.protocol!=='https:' && url.protocol!=='http:') throw new Error('REACH_PUBLIC_URL must be an HTTP(S) address');
  if (url.username || url.password) throw new Error('REACH_PUBLIC_URL must not include credentials');
  url.pathname=url.pathname.replace(/\/*$/, '/');
  url.search=url.hash='';
  const html=await readFile('index.html','utf8');
  const image=new URL('media/cover-1850-2100.jpg',url).href;
  await writeFile('dist/index.html',html
    .replace(/((?:og|twitter):image" content=")[^"]+/g, (_, prefix) => prefix+image)
    .replace('  <meta property="og:type"',`  <meta property="og:url" content="${url.href}">\n  <meta property="og:type"`));
}

await mkdir('dist', { recursive: true });
await Promise.all([
  cp('src', 'dist/src', { recursive: true }),
  cp('public/media', 'dist/media', { recursive: true }),
  buildIndex(),
  ...vendorFiles.map(async file => {
    await mkdir(dirname('dist/vendor/three/' + file), { recursive: true });
    await copyFile('node_modules/three/' + file, 'dist/vendor/three/' + file);
  })
]);
process.stdout.write('Production files in dist/\n');
