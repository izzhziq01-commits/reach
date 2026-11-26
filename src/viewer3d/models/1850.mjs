// Paper, pen and post: a letter folded in three inside an addressed, stamped envelope.
// The parts lie on the table (Y up). Units are centimetres.
import { createKit, still, lift } from './kit.mjs';

// Splits text into at most two short handwritten lines.
const wrap = text => {
  const words = text.split(' ');
  const half = Math.ceil(words.length / 2);
  return [words.slice(0, half).join(' '), words.slice(half).join(' ')];
};
const hand = '"Snell Roundhand", "Apple Chancery", "Brush Script MT", cursive';

export default function build(THREE, m, labels = {}) {
  const { recipient = 'Minji', street = 'No. 7, Federal St. · Boston, Mass.', sender = 'the Visitor', invitation = 'Let’s meet someday.' } = labels;
  const k = createKit(THREE, m);
  const flat = (width, depth, material, x, y, z) => {
    const sheet = k.mesh(new THREE.PlaneGeometry(width, depth), material, x, y, z);
    sheet.rotation.x = -Math.PI / 2;
    return sheet;
  };
  const panel = (lines, first) => k.painted(m.paper, 520, 254, (g, w, h) => {
    g.fillStyle = '#efe4cc'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,96,60,.18)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
    g.fillStyle = '#2a2433'; g.font = `40px ${hand}`;
    lines.forEach((line, i) => g.fillText(line, first ? 34 : 34, 64 + i * 52));
  });

  // 0 · The letter: three panels, folded for posting and laid open when separated.
  const W = 13, P = 6.3;
  const panels = [
    { id: 'sheet-top', lines: [`Dear ${recipient},`, ...wrap(invitation)], fold: [0, .44, 0, Math.PI], open: [0, .02, -9 - P * 2] },
    { id: 'sheet-middle', lines: ['If Saturday at three', 'suits you, I will wait', 'by the post office.'], fold: [0, .3, 0, 0], open: [0, .02, -9 - P] },
    { id: 'sheet-bottom', lines: ['With warm regards,', '', `— ${sender}`], fold: [0, .37, 0, -Math.PI], open: [0, .02, -9] }
  ];
  const sheetParts = panels.map(({ id, lines, fold, open }, i) => ({
    id, component: 0, object: k.group(flat(W, P, panel(lines, i === 0), 0, 0, 0)),
    assembled: { position: fold.slice(0, 3), rotation: [fold[3], 0, 0] },
    separated: { position: open, rotation: [0, 0, 0] },
    delay: .2 + i * .12
  }));

  // 1 · Envelope with the recipient's address, plus the seal and pen that accompany it.
  const face = k.painted(m.paper, 560, 360, (g, w, h) => {
    g.fillStyle = '#e6d6b4'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2a2433'; g.font = `44px ${hand}`;
    g.fillText(recipient, 190, 190); g.font = `32px ${hand}`; g.fillText(street, 210, 240);
    g.strokeStyle = 'rgba(42,36,51,.5)'; g.lineWidth = 2;
    for (const y of [200, 250]) { g.beginPath(); g.moveTo(180, y + 4); g.lineTo(460, y + 4); g.stroke(); }
  });
  const envelopeBody = m.paper.clone(); envelopeBody.color.set(0xe3d2ae);
  const envelope = k.group(k.box(14, .5, 9, envelopeBody, 0, .25, 0, .08), flat(13.8, 8.8, face, 0, .51, 0));
  const seal = k.group(k.cylinder(.9, 1, .3, m.wax, -10, .15, 4.5, 40), k.cylinder(.55, .55, .34, m.wax, -10, .17, 4.5, 24));
  const pen = k.group(k.cylinder(.22, .3, 11, m.bakelite, 0, 0, 0, 16), k.mesh(new THREE.ConeGeometry(.22, 1.4, 16), m.steel, 0, -6.2, 0));
  pen.rotation.set(Math.PI / 2, 0, -.5);
  pen.position.set(10.5, .35, -2.5);

  // 2 · The stamp in the upper corner.
  const stampFace = k.painted(m.paper, 180, 220, (g, w, h) => {
    g.fillStyle = '#f1e7d2'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#9c3524'; g.fillRect(16, 16, w - 32, h - 32);
    g.fillStyle = '#f1e7d2'; g.beginPath(); g.ellipse(w / 2, h / 2 - 10, 42, 56, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9c3524'; g.font = 'bold 54px Georgia, serif'; g.textAlign = 'center'; g.fillText('5', w / 2, h / 2 + 8);
    g.fillStyle = '#f1e7d2'; g.font = 'bold 18px Georgia, serif'; g.fillText('POSTAGE', w / 2, h - 30);
  });
  const stamp = k.group(flat(1.8, 2.2, stampFace, 5.4, .53, -2.9));

  return {
    parts: [
      ...sheetParts,
      k.part('envelope', 1, envelope, lift(0, 0, 4), .1),
      k.part('seal', 1, seal, lift(-1, 1.5, 2), .3),
      k.part('pen', 1, pen, lift(2, 1, 4), .15),
      k.part('stamp', 2, stamp, lift(2.5, 3.5, 2), .5)
    ],
    pins: [
      { component: 0, part: 'sheet-middle', offset: [3.5, 0, 1] },
      { component: 1, part: 'envelope', offset: [-3, .55, 1.5] },
      { component: 2, part: 'stamp', offset: [5.4, .55, -2.9] }
    ],
    cameras: {
      hero: { position: [18, 30, 22], target: [0, 0, -7] },
      front: { position: [0, 20, 30], target: [0, 0, -7] },
      side: { position: [36, 16, -7], target: [0, 0, -7] },
      top: { position: [0, 50, -5], target: [0, 0, -7.2] }
    },
    radius: 15
  };
}
