// A generic contemporary handset (about 148 × 72 × 8 mm) with no maker's mark.
// Y is up, the display faces +Z, units are centimetres. Layers separate front-to-back.
import { createKit, still, lift } from './kit.mjs';

export default function build(THREE, m) {
  const k = createKit(THREE, m);
  const Y = 8.6;
  const aluminium = m.steel.clone(); aluminium.color.set(0xb7bcc2); aluminium.roughness = .28;
  const backGlass = m.glass.clone(); backGlass.color.set(0x7fa3ad); backGlass.opacity = .92; backGlass.transmission = .2; backGlass.roughness = .35;

  // 0 · Display assembly: cover glass over an OLED panel showing a conversation.
  const screen = k.painted(m.blackPlastic, 360, 740, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#1d2230'); sky.addColorStop(1, '#0d0f15');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2e9d7'; g.font = '600 26px Helvetica, Arial, sans-serif'; g.textAlign = 'center';
    g.fillText('15:00', w / 2, 84);
    g.fillStyle = '#000'; g.beginPath(); g.roundRect(w / 2 - 46, 14, 92, 26, 13); g.fill();
    const bubble = (x, y, width, colour) => { g.fillStyle = colour; g.beginPath(); g.roundRect(x, y, width, 46, 22); g.fill(); };
    bubble(170, 160, 160, '#e85a32'); bubble(150, 220, 180, '#e85a32');
    bubble(30, 300, 150, '#3a3f4c'); bubble(170, 380, 160, '#e85a32');
    g.fillStyle = '#9aa0ad'; g.font = '18px Helvetica, Arial, sans-serif'; g.textAlign = 'right'; g.fillText('Read 14:42', 330, 450);
    g.fillStyle = '#2a2e38'; g.beginPath(); g.roundRect(20, h - 90, w - 40, 50, 25); g.fill();
  });
  const panel = k.mesh(new THREE.PlaneGeometry(6.8, 14.4), screen, 0, Y, .36);
  const cover = k.box(7.1, 14.7, .1, m.glass, 0, Y, .4, .9);
  cover.material = m.glass.clone(); cover.material.opacity = .18;
  const display = k.group(k.box(6.9, 14.5, .1, m.blackPlastic, 0, Y, .3, .85), panel, cover);

  // 4 · Activity signal: a status layer floating just above the display.
  const status = k.painted(m.glass, 512, 160, (g, w, h) => {
    g.fillStyle = 'rgba(242,233,215,.92)'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 40); g.fill();
    g.fillStyle = '#3cb371'; g.beginPath(); g.arc(70, h / 2, 22, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#231d28'; g.font = '600 44px Helvetica, Arial, sans-serif'; g.fillText('Active 2m ago', 120, h / 2 + 15);
  });
  status.transparent = true; status.opacity = 1; status.transmission = 0;
  const signal = k.group(k.mesh(new THREE.PlaneGeometry(5.2, 1.62), status, 0, Y + 4.6, .5));

  // Frame: the aluminium band that holds every layer.
  const frame = k.group(k.box(7.16, 14.76, .62, aluminium, 0, Y, 0, .95),
    k.box(.08, 1.6, .2, aluminium, 3.62, Y + 2.6, 0, .04), k.box(.08, 1, .2, aluminium, -3.62, Y + 3.6, 0, .04));

  // 2 · Logic board, stacked in the upper half.
  const board = k.group(k.box(6, 4.4, .12, m.pcb, .2, Y + 4.4, .08, .3),
    k.box(1.4, 1.4, .16, m.steel, .6, Y + 4.6, .2, .08), k.box(1.1, .8, .14, m.blackPlastic, 2.1, Y + 3.4, .19, .04),
    k.box(.9, .9, .14, m.blackPlastic, -1, Y + 3.4, .19, .04));
  for (let i = 0; i < 6; i++) board.add(k.box(.32, .18, .06, m.copper, -2.2 + i * .6, Y + 2.4, .15, .03));

  // 3 · Battery pack in the lower half.
  const foil = k.painted(m.blackPlastic, 300, 400, (g, w, h) => {
    g.fillStyle = '#202227'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c9ccd2'; g.font = '600 30px Helvetica, Arial, sans-serif'; g.textAlign = 'center';
    g.fillText('Li-ion', w / 2, h / 2 - 10); g.font = '20px Helvetica, Arial, sans-serif'; g.fillText('3.87 V', w / 2, h / 2 + 26);
  });
  const batteryFace = k.mesh(new THREE.PlaneGeometry(5.4, 7.6), foil, 0, Y - 2.6, .26);
  const battery = k.group(k.box(5.8, 8, .4, m.blackPlastic, 0, Y - 2.6, .05, .25), batteryFace);

  // 1 · Camera module: two stacked lenses behind the rear glass.
  const lens = y => k.group(k.cylinder(.62, .62, .45, m.blackPlastic, -2.1, y, -.42, 40), k.cylinder(.42, .42, .5, m.glass, -2.1, y, -.44, 40));
  const lensA = lens(Y + 5.7), lensB = lens(Y + 4.2);
  lensA.children.forEach(item => item.rotation.x = Math.PI / 2);
  lensB.children.forEach(item => item.rotation.x = Math.PI / 2);
  const camera = k.group(lensA, lensB, k.box(1.9, 3.4, .2, aluminium, -2.1, Y + 4.95, -.25, .6));

  // Rear glass with its raised camera plateau.
  const rear = k.group(k.box(7.1, 14.7, .1, backGlass, 0, Y, -.36, .9), k.box(2.2, 3.7, .12, backGlass, -2.1, Y + 4.95, -.46, .7));

  return {
    parts: [
      k.part('display', 0, display, lift(0, 0, 4.2), .3),
      k.part('activity-signal', 4, signal, lift(0, .8, 7), .5),
      k.part('frame', 2, frame, still, 0),
      k.part('logic-board', 2, board, lift(0, .4, 1.8), .55),
      k.part('battery', 3, battery, lift(0, -.4, -1.8), .45),
      k.part('camera', 1, camera, lift(-.6, .5, -4.2), .35),
      k.part('rear-glass', 1, rear, lift(0, 0, -6.4), .15)
    ],
    pins: [
      { component: 0, part: 'display', offset: [2.2, Y - 3.5, .42] },
      { component: 1, part: 'camera', offset: [-2.1, Y + 5.7, -.7] },
      { component: 2, part: 'logic-board', offset: [.6, Y + 4.6, .3] },
      { component: 3, part: 'battery', offset: [0, Y - 2.6, .28] },
      { component: 4, part: 'activity-signal', offset: [2.2, Y + 4.6, .52] }
    ],
    cameras: {
      hero: { position: [18, 14, 33], target: [0, Y, 0] },
      front: { position: [0, Y + 1.2, 38], target: [0, Y, 0] },
      side: { position: [36, Y + 3, 5], target: [0, Y, 0] },
      top: { position: [0, 44, 3], target: [0, Y, 0] }
    },
    radius: 12
  };
}
