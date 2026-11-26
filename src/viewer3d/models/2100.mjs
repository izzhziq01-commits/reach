// TACIT: the exhibition's fictional intention interface, an ear cuff after public/media/tacit-anatomy.jpg.
// A speculative design. Y is up, the cuff faces +Z, units are centimetres.
import { createKit, still, lift } from './kit.mjs';

export default function build(THREE, m, labels = {}) {
  const { invitation = 'I’d love to meet you someday.' } = labels;
  const k = createKit(THREE, m);
  const titanium = m.steel.clone(); titanium.color.set(0xc2bdb3); titanium.roughness = .26;
  const ceramic = m.ivory.clone(); ceramic.color.set(0xf1ede4); ceramic.roughness = .35;
  const felt = m.rubber.clone(); felt.color.set(0x34322f); felt.roughness = 1; felt.sheen = .6;
  const Y = 4.6;
  // A C-shaped band: a partial torus, flattened into a band and opened toward +X.
  const band = (radius, tube, depth, arc, material) => {
    const item = k.mesh(new THREE.TorusGeometry(radius, tube, 20, 96, arc), material, 0, Y, 0);
    item.rotation.z = (Math.PI * 2 - arc) / 2;
    item.scale.set(1, 1, depth);
    for (const angle of [0, arc]) item.add(k.mesh(new THREE.SphereGeometry(tube, 20, 12), material, Math.cos(angle) * radius, Math.sin(angle) * radius, 0));
    return item;
  };

  // 0 · Contact surface: the soft felt pad, held by the titanium shell.
  const pad = k.group(band(2.15, .32, 1.8, Math.PI * 1.25, felt));
  const shell = k.group(band(2.9, .42, 2.4, Math.PI * 1.62, titanium),
    k.box(.5, .9, .3, titanium, -2.9, Y + 1.2, 1.1, .15));
  for (let i = 0; i < 5; i++) shell.add(k.cylinder(.05, .05, .1, m.blackPlastic, -3.25, Y - .4 + i * .22, .4, 8));

  // 2 · Interpretation layer: the ceramic liner and the sentence it composes.
  const liner = k.group(band(2.5, .2, 2.8, Math.PI * 1.5, ceramic));
  const sentence = k.group(k.card(6.4, 1.6, [['Possible wording · review before sending', 22, '#7a6e74'], [`“${invitation}”`, 30]]));
  sentence.children[0].position.set(0, Y + 4.4, .6);

  // 1 · Selected intention: the choice the visitor made with a browser control.
  const intention = k.group(k.card(3.8, 1.6, [['Selected intention', 24, '#7a6e74'], ['meet · someday', 40]]));
  intention.children[0].position.set(-4.6, Y + 2.6, .5);

  // 3 · Consent controller: the module whose button approves the representation.
  const module = k.group(k.box(1, 2.1, .8, titanium, 3.2, Y, 0, .4), k.box(.5, .9, .16, titanium, 3.2, Y + .25, .45, .22),
    k.cylinder(.04, .04, .1, m.blackPlastic, 3.2, Y - .7, .42, 8));
  module.children[2].rotation.x = Math.PI / 2;

  return {
    concept: true,
    parts: [
      k.part('shell', 0, shell, still, 0),
      k.part('pad', 0, pad, lift(-7.5, 0, 0), .2),
      k.part('liner', 2, liner, lift(7, 0, 0), .3),
      k.part('sentence', 2, sentence, lift(0, 2, 3), .55),
      k.part('intention', 1, intention, lift(-3, 2.4, 3.5), .45),
      k.part('consent-module', 3, module, lift(10.5, 0, 0), .4)
    ],
    pins: [
      { component: 0, part: 'pad', offset: [-2.1, Y, .9] },
      { component: 1, part: 'intention', offset: [-3.2, Y + 3.2, .51] },
      { component: 2, part: 'liner', offset: [0, Y + 2.5, 1.4] },
      { component: 3, part: 'consent-module', offset: [3.2, Y + .3, .55] }
    ],
    cameras: {
      hero: { position: [10, 11, 30], target: [2, Y + 1.5, 0] },
      front: { position: [2, Y + 2, 34], target: [2, Y + 1.5, 0] },
      side: { position: [30, Y + 5, 10], target: [2, Y + 1.5, 0] },
      top: { position: [2, 38, 3], target: [2, Y, 0] }
    },
    radius: 12
  };
}
