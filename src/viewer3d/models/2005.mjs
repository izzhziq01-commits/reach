// A beige desktop of the instant-messenger years: CRT monitor, keyboard and tower.
// Y is up, the screen faces +Z. One unit is about two centimetres.
import { createKit, still, lift } from './kit.mjs';

export default function build(THREE, m, labels = {}) {
  const { recipient = 'Minji' } = labels;
  const k = createKit(THREE, m);
  const beige = m.creamPlastic.clone(); beige.color.set(0xd9d1bd); beige.clearcoat = .1; beige.roughness = .6;
  const keyBeige = beige.clone(); keyBeige.color.set(0xe4ddcb);

  // 1 · Monitor: bezel and screen showing the messaging client, the tube, and the rear housing.
  const client = k.painted(m.blackPlastic, 640, 480, (g, w, h) => {
    g.fillStyle = '#3a6ea5'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ece9d8'; g.fillRect(360, 40, 240, 380);
    g.fillStyle = '#0a246a'; g.fillRect(360, 40, 240, 26);
    g.fillStyle = '#fff'; g.font = 'bold 16px Tahoma, Arial, sans-serif'; g.fillText('Messenger', 370, 59);
    g.fillStyle = '#000'; g.font = '15px Tahoma, Arial, sans-serif';
    ['Contacts', `  ● ${recipient}`, '  ● Jae', '  ○ Hana', '  ○ Ren'].forEach((line, i) => g.fillText(line, 372, 100 + i * 28));
    g.fillStyle = '#ece9d8'; g.fillRect(40, 120, 290, 260);
    g.fillStyle = '#0a246a'; g.fillRect(40, 120, 290, 26);
    g.fillStyle = '#fff'; g.fillText('Conversation', 50, 139);
    g.fillStyle = '#fff'; g.fillRect(52, 156, 266, 160); g.fillRect(52, 324, 266, 44);
    g.fillStyle = '#000'; g.fillText('Me: Saturday at three?', 60, 180);
    g.fillStyle = '#245edb'; g.fillRect(0, h - 30, w, 30);
    g.fillStyle = '#3c8d0d'; g.fillRect(0, h - 30, 80, 30);
  });
  const screen = k.mesh(new THREE.PlaneGeometry(14.6, 11), client, -3, 12, 5.2);
  const glassFront = k.box(15, 11.4, .12, m.glass, -3, 12, 5.45, .6);
  glassFront.material = m.glass.clone(); glassFront.material.opacity = .14;
  const bezel = new THREE.Shape();
  bezel.moveTo(-9.5, -8); bezel.lineTo(9.5, -8); bezel.lineTo(9.5, 8.5); bezel.lineTo(-9.5, 8.5); bezel.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-7.4, -5.6); hole.lineTo(7.4, -5.6); hole.lineTo(7.4, 5.6); hole.lineTo(-7.4, 5.6); hole.closePath();
  bezel.holes.push(hole);
  const bezelGeometry = new THREE.ExtrudeGeometry(bezel, { depth: 1.6, bevelEnabled: true, bevelSize: .6, bevelThickness: .6, bevelSegments: 4 });
  const monitorFront = k.group(k.mesh(bezelGeometry, beige, -3, 12, 4.2), screen, glassFront,
    ...[0, 1, 2, 3].map(i => k.cylinder(.35, .35, .4, beige, 1 + i * 1.2, 4.6, 6.5, 20)).map(button => (button.rotation.x = Math.PI / 2, button)));
  const tube = k.group(k.mesh(new THREE.CylinderGeometry(7.6, 2.2, 11, 48, 1, true), m.glass, -3, 12, -1.5));
  tube.children[0].rotation.x = Math.PI / 2;
  tube.add(k.cylinder(1.4, 1.4, 4, m.steel, -3, 12, -8.5, 24));
  tube.children[1].rotation.x = Math.PI / 2;
  const housing = k.group(k.box(18.4, 15.4, 9, beige, -3, 12, -.4, .8), k.box(13, 11, 7, beige, -3, 12, -8, 1.4),
    k.cylinder(5.5, 6.5, 1, beige, -3, .5, -2, 48), k.box(5, 3.4, 4, beige, -3, 2.6, -2, .5));
  for (let i = 0; i < 9; i++) housing.add(k.box(.3, 5, .2, m.blackPlastic, 4.3, 12 + (i - 4) * .3, -5 + i * .9, .05));

  // 2 · Presence: a floating status pill above the contact list.
  const pill = k.painted(m.glass, 512, 128, (g, w, h) => {
    g.fillStyle = 'rgba(242,233,215,.95)'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 50); g.fill();
    g.fillStyle = '#3cb371'; g.beginPath(); g.arc(64, h / 2, 20, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#231d28'; g.font = '600 44px Helvetica, Arial, sans-serif'; g.fillText('Online', 104, h / 2 + 15);
  });
  pill.transparent = true; pill.transmission = 0; pill.opacity = 1;
  const presence = k.group(k.mesh(new THREE.PlaneGeometry(5, 1.25), pill, 1.6, 15, 5.5));

  // 0 · Keyboard: the base plate and the keycap layer that lifts away.
  const keyboardBase = k.group(k.box(19, .9, 7, beige, -3, .45, 13, .35), k.box(17.6, .3, 5.6, m.blackPlastic, -3, .95, 12.9, .05));
  const caps = k.group();
  for (let row = 0; row < 5; row++) for (let col = 0; col < 15; col++) {
    if (row === 4 && col > 3 && col < 11) continue;
    caps.add(k.box(.95, .55, .95, keyBeige, -10 + col * 1.06, 1.35, 10.8 + row * 1.08, .12));
  }
  caps.add(k.box(6.9, .55, .95, keyBeige, -3.1, 1.35, 15.12, .12));

  // 3 · Network: tower body, removable side panel, network card and Ethernet cable.
  const tower = k.group(k.box(8, 19, 19, beige, 15, 9.5, -2, .4), k.box(4, .6, .3, m.blackPlastic, 15, 15, 7.6, .1),
    k.cylinder(.6, .6, .3, beige, 15, 4, 7.6, 24));
  tower.children[2].rotation.x = Math.PI / 2;
  const sidePanel = k.group(k.box(.3, 18.6, 18.6, beige, 19.1, 9.5, -2, .1));
  const nic = k.group(k.box(.15, 4, 9, m.pcb, 17.6, 6.5, -6, .05), k.box(.8, 1.2, .6, m.blackPlastic, 17.4, 7, -6.1, .1),
    k.box(.2, 5, .6, m.steel, 17.6, 6.5, -10.9, .05), k.box(.9, .9, 1.2, m.steel, 17.6, 6.2, -11.6, .1));
  const cable = k.group(k.tube([[17.6, 6.2, -12.2], [17.6, 5, -15], [14, .4, -19], [6, .2, -22], [-4, .15, -24]], .3, m.copper.clone()));
  cable.children[0].material.color.set(0x3b6fb6); cable.children[0].material.metalness = 0; cable.children[0].material.roughness = .6;

  return {
    parts: [
      k.part('keyboard', 0, keyboardBase, still, 0),
      k.part('keycaps', 0, caps, lift(0, 3.5, 0), .2),
      k.part('monitor-front', 1, monitorFront, lift(0, 1, 7), .3),
      k.part('tube', 1, tube, lift(0, 1, 3.5), .45),
      k.part('monitor-housing', 1, housing, still, 0),
      k.part('presence', 2, presence, lift(0, 2.5, 11), .55),
      k.part('tower', 3, tower, still, 0),
      k.part('side-panel', 3, sidePanel, lift(6, 0, 0), .15),
      k.part('nic', 3, nic, lift(3.2, 4, 0), .4),
      k.part('cable', 3, cable, lift(2, 0, -3), .5)
    ],
    pins: [
      { component: 0, part: 'keycaps', offset: [-1, 1.7, 12.9] },
      { component: 1, part: 'monitor-front', offset: [-8, 17.5, 5.6] },
      { component: 2, part: 'presence', offset: [3.4, 15, 5.6] },
      { component: 3, part: 'nic', offset: [17.6, 8.6, -6] }
    ],
    cameras: {
      hero: { position: [34, 30, 58], target: [3, 9, 0] },
      front: { position: [3, 14, 68], target: [3, 9, 0] },
      side: { position: [-62, 20, 14], target: [3, 9, 0] },
      top: { position: [3, 76, 4], target: [3, 4, 0] }
    },
    radius: 25
  };
}
