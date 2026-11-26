// A grey 3310-style GSM handset (113 × 48 × 22 mm), drawn without any maker's wordmark.
// Y is up, the screen faces +Z, units are centimetres. Layers separate front-to-back.
import { createKit, still, lift } from './kit.mjs';

export default function build(THREE, m) {
  const k = createKit(THREE, m);
  const grey = m.greyPlastic.clone(); grey.color.set(0xa4a7aa); grey.roughness = .5; grey.clearcoat = .2;
  const darkGrey = m.greyPlastic.clone(); darkGrey.color.set(0x4b4d52);
  const Y = 6.9; // centre height of the standing handset

  // Key layout shared by the keypad caps and the holes in the front housing.
  const keys = [[0, Y - .05, 2.2, .9], [-1.5, Y - .3, .9, .5], [1.5, Y - .3, .9, .5]];
  for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++)
    keys.push([(col - 1) * 1.28, Y - 1.25 - row * .95 - Math.abs(col - 1) * .12, 1.08, .66]);
  const rounded = (path, x, y, w, h, r) => {
    path.moveTo(x - w / 2 + r, y - h / 2);
    path.lineTo(x + w / 2 - r, y - h / 2); path.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y - h / 2 + r);
    path.lineTo(x + w / 2, y + h / 2 - r); path.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2 - r, y + h / 2);
    path.lineTo(x - w / 2 + r, y + h / 2); path.quadraticCurveTo(x - w / 2, y + h / 2, x - w / 2, y + h / 2 - r);
    path.lineTo(x - w / 2, y - h / 2 + r); path.quadraticCurveTo(x - w / 2, y - h / 2, x - w / 2 + r, y - h / 2);
    return path;
  };

  // 0 · Front housing: a shell with a display window and a hole for every key.
  const outline = rounded(new THREE.Shape(), 0, Y, 4.6, 11.1, 1);
  outline.holes.push(rounded(new THREE.Path(), 0, Y + 2.05, 3.3, 2.6, .3));
  for (const [x, y, w, h] of keys) outline.holes.push(rounded(new THREE.Path(), x, y, w + .12, h + .12, Math.min(w, h) / 2.2));
  const shellGeometry = new THREE.ExtrudeGeometry(outline, { depth: .45, bevelEnabled: true, bevelSize: .12, bevelThickness: .18, bevelSegments: 4, curveSegments: 10 });
  const front = k.group(
    k.mesh(shellGeometry, grey, 0, 0, .45),
    k.box(1.2, .14, .08, m.blackPlastic, 0, Y + 4.4, 1.08, .06)
  );
  // 1 · Monochrome LCD with a few pixels of interface.
  const screen = k.painted(m.greyPlastic, 256, 192, (g, w, h) => {
    g.fillStyle = '#a7b694'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#26301f'; g.font = 'bold 54px monospace'; g.textAlign = 'center';
    g.fillText('15:00', w / 2, h / 2 + 22);
    for (let i = 0; i < 4; i++) g.fillRect(14, 150 - i * 22, 10 + i * 5, 12);
    g.fillRect(w - 26, 40, 14, 120);
  });
  const lcdFace = k.mesh(new THREE.PlaneGeometry(3.1, 2.3), screen, 0, Y + 2.05, .33);
  const lcd = k.group(k.box(3.4, 2.6, .25, darkGrey, 0, Y + 2.05, .2, .05), lcdFace);

  // 6 · Keypad membrane: a rubber mat whose key caps pass through the front housing.
  const keypad = k.group(k.box(4.1, 5.8, .12, m.rubber, 0, Y - 2.4, .32, .05));
  keys.forEach(([x, y, w, h], i) => keypad.add(k.box(w, h, .7, i ? grey : darkGrey, x, y, .72, Math.min(w, h) / 2.4)));

  // 2 · Main board with processor, memory and a shield can.
  const board = k.group(k.box(4.3, 10.6, .12, m.pcb, 0, Y, -.05, .05),
    k.box(1.4, 1.4, .18, m.blackPlastic, -.7, Y + .6, .07, .03), k.box(1.1, .8, .16, m.blackPlastic, .9, Y - 1, .07, .03),
    k.box(2.9, 2.2, .3, m.steel, 0, Y + 3.2, .13, .05));
  for (let i = 0; i < 8; i++) board.add(k.box(.24, .12, .06, m.copper, -1.6 + i * .45, Y - 4.4, .04, .02));

  // 4 · Inner chassis with the internal antenna area at the top.
  const chassis = k.group(k.box(4.6, 11, .45, darkGrey, 0, Y, -.42, .35),
    k.box(3.4, 1.4, .1, m.copper, 0, Y + 4.6, -.14, .03));

  // 3 · Removable battery.
  const label = k.painted(m.greyPlastic, 256, 360, (g, w, h) => {
    g.fillStyle = '#c4c7c9'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2f3237'; g.font = 'bold 34px Helvetica, Arial, sans-serif'; g.textAlign = 'center';
    g.fillText('Li-ion', w / 2, 120); g.font = '24px Helvetica, Arial, sans-serif'; g.fillText('3.6 V · 900 mAh', w / 2, 170);
    g.fillRect(40, 280, w - 80, 4);
  });
  const batteryFace = k.mesh(new THREE.PlaneGeometry(3.7, 5.3), label, 0, Y - 1.8, -.98);
  batteryFace.rotation.y = Math.PI;
  const battery = k.group(k.box(4, 5.6, .5, m.greyPlastic, 0, Y - 1.8, -.72, .12), batteryFace,
    k.box(1.2, .2, .2, m.copper, 0, Y + 1.05, -.72, .04));

  // 5 · Rear cover with its catch.
  const rear = k.group(k.box(4.8, 11.3, .6, grey, 0, Y, -1.25, .55), k.box(1.2, .35, .2, darkGrey, 0, Y - 5.1, -1.6, .1));

  const out = z => lift(0, 0, z);
  return {
    parts: [
      k.part('front-housing', 0, front, lift(0, .6, 7.5, -.05), .2),
      k.part('lcd', 1, lcd, lift(0, .4, 4.4), .4),
      k.part('main-board', 2, board, out(1.4), .55),
      k.part('battery', 3, battery, lift(0, -.3, -4.2), .3),
      k.part('chassis', 4, chassis, still, 0),
      k.part('rear-cover', 5, rear, lift(0, .4, -7.5, .05), .1),
      k.part('keypad', 6, keypad, lift(0, -.2, 5.6), .3)
    ],
    pins: [
      { component: 0, part: 'front-housing', offset: [1.9, Y + 4.6, 1.1] },
      { component: 1, part: 'lcd', offset: [0, Y + 2.05, .34] },
      { component: 2, part: 'main-board', offset: [-.7, Y + .6, .17] },
      { component: 3, part: 'battery', offset: [0, Y - 1.8, -.98] },
      { component: 4, part: 'chassis', offset: [1.2, Y + 4.6, -.08] },
      { component: 5, part: 'rear-cover', offset: [0, Y - 5.1, -1.7] },
      { component: 6, part: 'keypad', offset: [1.28, Y - 2.2, 1.08] }
    ],
    cameras: {
      hero: { position: [13, 10.5, 21], target: [0, Y, 0] },
      front: { position: [0, Y + 1.2, 27], target: [0, Y, 0] },
      side: { position: [33, Y + 3, 3], target: [0, Y, 0] },
      top: { position: [0, 36, 3], target: [0, Y, 0] }
    },
    radius: 11
  };
}
