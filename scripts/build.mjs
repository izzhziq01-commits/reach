import { cp, mkdir, copyFile, readFile, rm, writeFile } from 'node:fs/promises';

// Source photographs and earlier studies kept in public/ for their credits and edits. The site never requests them.
export const unshipped = new Set([
  'cord.jpg', 'desktop.jpg', 'iphone-front.jpg', 'iphone-layout.jpg', 'minji.jpg', 'modern.jpg', 'nokia-front.jpg',
  'nokia-layout.jpg', 'nokia-portrait.jpg', 'relay.jpg', 'rotary-reference.jpg', 'rotary-v2.jpg', 'scene-reveal.jpg',
  'sms.jpg', 'spatial-anatomy.jpg', 'spatial.jpg', 'tacit-anatomy.jpg', 'tacit.jpg', 'touch.jpg', 'objects/rotary-bed.webp'
].map(file => 'public/media/' + file));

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

await rm('dist', { recursive: true, force: true }); // removed features must not linger in the build
await mkdir('dist', { recursive: true });
await Promise.all([
  cp('src', 'dist/src', { recursive: true }),
  cp('public/media', 'dist/media', { recursive: true, filter: source => !unshipped.has(source) }),
  buildIndex()
]);
process.stdout.write('Production files in dist/\n');
