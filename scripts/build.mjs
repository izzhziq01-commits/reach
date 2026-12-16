import { cp, mkdir, copyFile, readFile, rm, writeFile } from 'node:fs/promises';

// Source photographs and earlier studies kept in public/ for their credits and edits. The site never requests them.
export const unshipped = new Set([
  'cord.jpg', 'desktop.jpg', 'iphone-front.jpg', 'iphone-layout.jpg', 'minji.jpg', 'modern.jpg', 'nokia-front.jpg',
  'nokia-layout.jpg', 'nokia-portrait.jpg', 'relay.jpg', 'rotary-reference.jpg', 'rotary-v2.jpg', 'scene-reveal.jpg',
  'sms.jpg', 'spatial-anatomy.jpg', 'spatial.jpg', 'tacit-anatomy.jpg', 'tacit.jpg', 'touch.jpg', 'objects/rotary-bed.webp'
].map(file => 'public/media/' + file));

// Pictures of devices and eras the exhibition no longer shows. One of them is licensed for non-commercial use only.
for (const file of ['modern-phone.jpg','iphone-6.jpg','optical-frame.jpg','rotary-rest.jpg','aperture.jpg','cuff.jpg','ethernet.jpg','iec.jpg','battery.jpg',
  'handset.jpg','nokia-front.jpg','nokia-inner.jpg','nokia-rear.jpg','rotary-receiver.jpg','rotary-wheel.jpg']) unshipped.add('public/media/physical/'+file);

// index.html names the public address; REACH_PUBLIC_URL moves the canonical, social and structured addresses to another one.
const home='https://izzhziq01-commits.github.io/reach/';
async function buildIndex() {
  const html=await readFile('index.html','utf8');
  if (!process.env.REACH_PUBLIC_URL) return writeFile('dist/index.html',html);
  const url=new URL(process.env.REACH_PUBLIC_URL);
  if (url.protocol!=='https:' && url.protocol!=='http:') throw new Error('REACH_PUBLIC_URL must be an HTTP(S) address');
  if (url.username || url.password) throw new Error('REACH_PUBLIC_URL must not include credentials');
  url.pathname=url.pathname.replace(/\/*$/, '/');
  url.search=url.hash='';
  await writeFile('dist/index.html',html.replaceAll(home,url.href));
}

await rm('dist', { recursive: true, force: true }); // removed features must not linger in the build
await mkdir('dist', { recursive: true });
await Promise.all([
  cp('src', 'dist/src', { recursive: true }),
  cp('public/media', 'dist/media', { recursive: true, filter: source => !unshipped.has(source) }),
  // The submission thumbnails and the credits sit beside index.html.
  ...['thumbnail.jpg','thumbnail.mp4'].map(file => copyFile('public/'+file,'dist/'+file)),
  copyFile('CREDITS.md','dist/CREDITS.md'),
  buildIndex()
]);
process.stdout.write('Production files in dist/\n');
