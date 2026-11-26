// SIGHTLINE: the exhibition's fictional optical wearable, after public/media/spatial-anatomy.jpg.
// A speculative design. Y is up, the wearer looks toward -Z, units are centimetres.
import { createKit, still, lift } from './kit.mjs';

export default function build(THREE, m, labels = {}) {
  const { recipient = 'Minji' } = labels;
  const k = createKit(THREE, m);
  const titanium = m.steel.clone(); titanium.color.set(0xb9b4aa); titanium.roughness = .3;
  const Y = 6;
  const ellipse = (object, sx, sy) => { object.scale.set(sx, sy, 1); return object; };

  // 0 · Optical layer: the lenses, carried by the front frame and temples.
  const rim = x => ellipse(k.mesh(new THREE.TorusGeometry(2.6, .13, 12, 64), titanium, x, Y, 0), 1.18, .86);
  const front = k.group(rim(-3.3), rim(3.3), k.tube([[-.4, Y + .9, 0], [0, Y + 1.15, 0], [.4, Y + .9, 0]], .12, titanium),
    k.mesh(new THREE.SphereGeometry(.28, 16, 12), m.glass, -.9, Y - .9, -.5), k.mesh(new THREE.SphereGeometry(.28, 16, 12), m.glass, .9, Y - .9, -.5));
  const temple = side => k.tube([[side * 6.3, Y + .4, -.6], [side * 6.6, Y + .5, -7], [side * 6.7, Y + .3, -12.5], [side * 6.5, Y - 1.2, -14.6]], .16, titanium);
  const temples = k.group(temple(-1), temple(1));
  const lens = x => {
    const disc = k.mesh(new THREE.CylinderGeometry(2.55, 2.55, .14, 64), m.glass, x, Y, 0);
    disc.rotation.x = Math.PI / 2;
    disc.scale.set(1.18, 1, .86);
    return disc;
  };
  const lenses = k.group(lens(-3.3), lens(3.3));

  // 2 · Draft assistant: the compute pods at the hinges and the card they propose.
  const pod = side => k.box(1.1, 1.2, 2.6, titanium, side * 6.4, Y + .35, -1.7, .45);
  const pods = k.group(pod(-1), pod(1));
  const draft = k.group(k.card(4.6, 2, [['Suggested wording', 26, '#7a6e74'], [`“${recipient}, free on Saturday?”`, 30]]));
  draft.children[0].position.set(-3.4, Y + .2, .6);

  // 1 · Spatial anchors: interface cards kept at independent depths.
  const anchorA = k.group(k.card(3, 1.5, [['Saturday', 28, '#7a6e74'], ['15:00', 46]]));
  anchorA.children[0].position.set(3.2, Y + .9, .55);
  const anchorB = k.group(k.card(3, 1.3, [['Park · 400 m', 34]]));
  anchorB.children[0].position.set(3.6, Y - .9, .5);

  // 3 · Delivery indicator.
  const estimate = k.group(k.card(3.4, 1.6, [['Availability', 26, '#7a6e74'], ['Low confidence', 34, '#ac2f15']]));
  estimate.children[0].position.set(0, Y + 2.6, .7);

  return {
    concept: true,
    parts: [
      k.part('frame', 0, front, still, 0),
      k.part('temples', 0, temples, lift(0, 0, -3), .15),
      k.part('lenses', 0, lenses, lift(0, -4.2, 2.4), .25),
      k.part('pods', 2, pods, lift(0, 0, -6), .35),
      k.part('draft-card', 2, draft, lift(-2.2, 1, 5), .55),
      k.part('anchor-near', 1, anchorA, lift(2, 1.4, 3.5), .45),
      k.part('anchor-far', 1, anchorB, lift(3.2, -.6, 6), .5),
      k.part('estimate', 3, estimate, lift(0, 3, 4.5), .6)
    ],
    pins: [
      { component: 0, part: 'lenses', offset: [-4.6, Y - 1.4, .1] },
      { component: 1, part: 'anchor-near', offset: [4.5, Y + 1.5, .56] },
      { component: 2, part: 'pods', offset: [-6.4, Y + 1, -1.7] },
      { component: 3, part: 'estimate', offset: [1.5, Y + 3.2, .71] }
    ],
    cameras: {
      hero: { position: [12, 12, 22], target: [0, Y + .8, -1] },
      front: { position: [0, Y + 2, 27], target: [0, Y + .8, -1] },
      side: { position: [28, Y + 4, 4], target: [0, Y + .5, -3] },
      top: { position: [0, 36, 3], target: [0, Y, -3] }
    },
    radius: 13
  };
}
