// Desk rotary telephone of the Model 500 type, after public/media/rotary-reference.jpg.
// Y is up, the dial faces +Z. Units are roughly centimetres.
import { createKit, still, lift } from './kit.mjs';

export default function build(THREE, m) {
  const k = createKit(THREE, m);
  const shell = m.creamPlastic.clone();
  shell.color.set(0xe3cdb9);

  // Housing: a side profile (z, y) extruded across x, with the sloped dial face at the front.
  const profile = new THREE.Shape();
  [[-11, .6], [-11, 8.6], [-9.5, 10.2], [2.5, 10.4], [4, 10], [10.6, 3], [11, .6]].forEach(([z, y], i) => i ? profile.lineTo(z, y) : profile.moveTo(z, y));
  profile.closePath();
  const body = new THREE.ExtrudeGeometry(profile, { depth: 17, bevelEnabled: true, bevelSize: .8, bevelThickness: .8, bevelSegments: 5, curveSegments: 8 });
  body.translate(0, 0, -8.5);
  body.rotateY(-Math.PI / 2);
  const housingBody = k.mesh(body, shell);
  const horn = x => k.box(2.4, 2.6, 3.4, shell, x, 11.3, -5.2, .6);
  const housing = k.group(housingBody, horn(-5.6), horn(5.6), k.box(1.6, .5, 2.2, m.greyPlastic, -5.6, 11.1, -3.2, .15), k.box(1.6, .5, 2.2, m.greyPlastic, 5.6, 11.1, -3.2, .15));

  const base = k.group(k.box(19.5, .6, 23, m.greyPlastic, 0, .3, 0, .2));

  // The dial sits on the sloped face. Its local Y axis points out of the face.
  const faceCentre = new THREE.Vector3(0, 7.05, 7.85);
  const normal = new THREE.Vector3(0, 6.6, 7).normalize();
  const tilt = Math.atan2(normal.z, normal.y);
  const onFace = (object, out = 0) => k.at(object, 0, faceCentre.y + normal.y * out, faceCentre.z + normal.z * out, tilt);
  const numbers = k.painted(shell, 512, 512, (g, w) => {
    g.fillStyle = '#ece3cf'; g.fillRect(0, 0, w, w);
    g.fillStyle = '#2b2433'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const letters = ['', 'ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PRS', 'TUV', 'WXY', 'OPER'];
    '1234567890'.split('').forEach((digit, i) => {
      const angle = (-60 - i * 30) * Math.PI / 180;
      const x = w / 2 + Math.cos(angle) * 218, y = w / 2 + Math.sin(angle) * 218;
      g.font = 'bold 40px Helvetica, Arial, sans-serif'; g.fillText(digit, x, y + 10);
      g.font = '22px Helvetica, Arial, sans-serif'; g.fillText(letters[(i + 1) % 10], x, y - 22);
    });
  });
  const face = k.mesh(new THREE.CircleGeometry(4.35, 64), numbers, 0, .065, 0);
  face.rotation.x = -Math.PI / 2;
  const card = k.group(k.cylinder(4.4, 4.4, .12, shell, 0, 0, 0, 64), face);
  onFace(card, .05);

  const wheelParts = k.group(
    k.cylinder(3.7, 3.7, .22, m.glass, 0, 0, 0, 64),
    k.cylinder(1.5, 1.5, .5, m.steel, 0, .1, 0, 48),
    k.cylinder(.35, .35, .7, m.steel, 0, .2, 0, 16)
  );
  for (let i = 0; i < 10; i++) {
    const angle = (-60 - i * 30) * Math.PI / 180;
    const ring = k.mesh(new THREE.TorusGeometry(.52, .09, 8, 24), m.creamPlastic, Math.cos(angle) * 2.85, .16, Math.sin(angle) * 2.85);
    ring.rotation.x = Math.PI / 2;
    wheelParts.add(ring);
  }
  wheelParts.add(k.at(k.box(.3, .3, 1.2, m.steel, 0, 0, 0, .08), 3.6, .35, 1.3, 0, -.6, 0));
  const wheel = k.group(wheelParts);
  onFace(wheel, .25);

  // Pulse mechanism behind the dial: governor, cam and contact springs.
  const gear = k.mesh(new THREE.CylinderGeometry(2.4, 2.4, .5, 28), m.brass);
  const mechanismParts = k.group(gear, k.cylinder(1.1, 1.1, 1.2, m.steel, 0, -.8, 0, 24),
    k.cylinder(.6, .6, 1.6, m.brass, 1.8, -1, 1.6, 20), k.box(.25, 1.6, 3, m.copper, -2, -.9, 0, .05), k.box(.25, 1.6, 3, m.copper, -2.5, -.9, 0, .05));
  const mechanism = k.group(mechanismParts);
  onFace(mechanism, -1.2);

  // Ringer: two gongs and a clapper on the base, inside the housing.
  const gong = x => {
    const dome = k.mesh(new THREE.SphereGeometry(2.1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), m.steel, x, 1.2, -3.5);
    return dome;
  };
  const ringer = k.group(gong(-3.4), gong(3.4), k.cylinder(.18, .18, 3.2, m.steel, 0, 2.4, -3.5), k.cylinder(.45, .45, .7, m.blackPlastic, 0, 4, -3.5),
    k.box(3, 1.6, 1.4, m.blackPlastic, 0, 1.4, -7.2, .1));

  // Handset across the cradle: handle, receiver cup and transmitter cup.
  const cup = (x, outward) => {
    const item = k.lathe([[0, 0], [1.8, 0], [2.4, .9], [2.5, 1.8], [2.2, 2.3], [0, 2.4]], shell);
    return k.at(item, x, 12.3 + outward, -5.2, Math.PI, 0, 0);
  };
  const handle = k.box(13, 2.2, 2.8, shell, 0, 13.8, -5.2, 1);
  const ear = cup(-7.6, 1.3), mouth = cup(7.6, 1.3);
  const handset = k.group(handle, ear, mouth, k.box(4, 2.6, 3.2, shell, -6.8, 13.4, -5.2, 1), k.box(4, 2.6, 3.2, shell, 6.8, 13.4, -5.2, 1));

  // Line connection: coiled handset cord, the straight line cord and its terminal block.
  const cord = k.group(
    k.coil([-9.4, 12.4, -5.2], [-12.5, 3.5, 3], 22, .45, .09, shell),
    k.coil([-12.5, 3.5, 3], [-9.8, 4.2, 7], 9, .45, .09, shell),
    k.tube([[0, 1, -11.6], [0, .4, -15], [2, .1, -20], [6, .08, -22]], .2, m.greyPlastic),
    k.box(3.2, .7, 2, m.blackPlastic, 5.5, .95, -8, .1),
    k.cylinder(.25, .25, .3, m.brass, 4.6, 1.4, -8, 12), k.cylinder(.25, .25, .3, m.brass, 6.4, 1.4, -8, 12)
  );

  const along = (out, up = 0) => lift(0, up + normal.y * out, normal.z * out);
  return {
    parts: [
      k.part('handset', 0, handset, lift(0, 7, -3, 0, 0, .06), .05),
      k.part('housing', 0, housing, lift(0, 6.5, -2), .25),
      k.part('base', 0, base, still, 0),
      k.part('dial-card', 1, card, along(6, 6.5), .3),
      k.part('finger-wheel', 1, wheel, along(8.5, 6.5), .38),
      k.part('mechanism', 1, mechanism, along(3, 3.5), .45),
      k.part('ringer', 2, ringer, lift(0, 2, 0), .55),
      k.part('cord', 3, cord, lift(-3.5, 0, 2), .2)
    ],
    pins: [
      { component: 0, part: 'handset', offset: [0, 15, -5.2] },
      { component: 1, part: 'finger-wheel', offset: [0, faceCentre.y + normal.y * .6, faceCentre.z + normal.z * .6] },
      { component: 2, part: 'ringer', offset: [3.4, 3.2, -3.5] },
      { component: 3, part: 'cord', offset: [5.5, 1.4, -8] }
    ],
    cameras: {
      hero: { position: [26, 27, 44], target: [0, 9, 0] },
      front: { position: [0, 15, 50], target: [0, 9, 0] },
      side: { position: [50, 16, 6], target: [0, 9, 0] },
      top: { position: [0, 62, 2.5], target: [0, 4, 0] }
    },
    radius: 18
  };
}
