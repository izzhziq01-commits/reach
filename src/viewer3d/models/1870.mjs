// Straight telegraph key, after the Chester key photographed in public/media/physical/chester-key.jpg.
// Units are roughly centimetres. X runs along the lever, Y is up, Z is across the base.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const still = { position: [0, 0, 0], rotation: [0, 0, 0] };
const lift = (x, y, z, rz = 0) => ({ position: [x, y, z], rotation: [0, 0, rz] });

export default function build(THREE, m) {
  const mesh = (geometry, material, x = 0, y = 0, z = 0) => {
    const item = new THREE.Mesh(geometry, material);
    item.position.set(x, y, z);
    item.castShadow = item.receiveShadow = true;
    return item;
  };
  const group = (...children) => {
    const item = new THREE.Group();
    item.add(...children);
    return item;
  };
  // A knurled thumb nut: a short cylinder with a ridged edge.
  const knurl = (radius, height, axis = 'y') => {
    const nut = mesh(new THREE.CylinderGeometry(radius, radius, height, 48, 1), m.brass);
    const ridges = mesh(new THREE.TorusGeometry(radius, height * .18, 6, 48), m.brass);
    ridges.rotation.x = Math.PI / 2;
    const item = group(nut, ridges);
    if (axis === 'z') item.rotation.x = Math.PI / 2;
    return item;
  };
  const rod = (radius, length) => mesh(new THREE.CylinderGeometry(radius, radius, length, 16), m.steel);
  const at = (object, x, y, z) => { object.position.set(x, y, z); return object; };

  // Base bar with rounded ends.
  const base = group(mesh(new RoundedBoxGeometry(7.4, .7, 2.4, 4, .3), m.brass, -2.4, .35, 0));

  // Trunnion: two pillars with large knurled pivot discs.
  const pillar = z => mesh(new RoundedBoxGeometry(1.3, 1.9, .34, 3, .1), m.brass, -2.5, 1.6, z);
  const trunnion = group(pillar(.85), pillar(-.85),
    at(knurl(.9, .22, 'z'), -2.5, 2.15, 1.12), at(knurl(.9, .22, 'z'), -2.5, 2.15, -1.12));

  const axleRod = rod(.17, 2.7);
  axleRod.rotation.x = Math.PI / 2;
  const axle = group(at(axleRod, -2.5, 2.15, 0), at(knurl(.32, .16, 'z'), -2.5, 2.15, 1.42), at(knurl(.32, .16, 'z'), -2.5, 2.15, -1.42));

  // S-curved lever from the back stop to the knob.
  const path = new THREE.CatmullRomCurve3([
    [-5.5, 1.95, 0], [-4, 2.05, 0], [-2.5, 2.3, 0], [-.6, 2.35, 0], [1.6, 1.75, 0], [3.8, 1.05, 0], [5.6, .95, 0], [6.4, 1.05, 0]
  ].map(point => new THREE.Vector3(...point)));
  const leverBar = mesh(new THREE.TubeGeometry(path, 96, .2, 10), m.brass);
  leverBar.scale.set(1, 1, 1.35);
  const lever = group(leverBar);

  // Ivory knob turned on a lathe.
  const profile = [[0, 0], [.32, 0], [.3, .28], [.55, .38], [.98, .48], [1.02, .62], [.92, .78], [0, .8]].map(([r, h]) => new THREE.Vector2(r, h));
  const knob = group(mesh(new THREE.LatheGeometry(profile, 48), m.ivory, 6.4, 1.15, 0));

  // Back stop screw at the rear of the lever.
  const backstop = group(at(rod(.09, 2.9), -5.2, 1.95, 0), at(knurl(.5, .2), -5.2, 1.45, 0), at(knurl(.5, .2), -5.2, 3.2, 0));

  // Tension screw and the spring under the lever.
  const tension = group(at(rod(.09, 1.4), .3, 3.1, 0), at(knurl(.48, .22), .3, 3.75, 0), at(mesh(new THREE.CylinderGeometry(.22, .26, .5, 24), m.brass), .3, 2.6, 0));
  const helix = new THREE.Curve();
  helix.getPoint = (t, target = new THREE.Vector3()) => target.set(.3 + .2 * Math.cos(t * Math.PI * 14), .75 + t * 1.35, .2 * Math.sin(t * Math.PI * 14));
  const spring = group(mesh(new THREE.TubeGeometry(helix, 220, .035, 6), m.steel));

  // Contact points: an upper point under the lever and the knurled anvil on the base.
  const contactUpper = group(at(mesh(new THREE.CylinderGeometry(.12, .16, .35, 16), m.steel), 1.3, 1.62, 0));
  const contactLower = group(at(knurl(.55, .18), 1.3, .8, 0), at(mesh(new THREE.CylinderGeometry(.12, .12, .18, 16), m.steel), 1.3, .98, 0));

  // Binding posts and the line lead.
  const post = z => group(at(mesh(new THREE.CylinderGeometry(.22, .26, .55, 20), m.brass), -4.4, .98, z), at(knurl(.36, .18), -4.4, 1.32, z));
  const postLeft = post(.75), postRight = post(-.75);
  const lead = new THREE.CatmullRomCurve3([[-4.4, 1.05, .75], [-5.4, 1.0, 1.1], [-6.6, .3, 1.6], [-8.2, .08, 2.2]].map(point => new THREE.Vector3(...point)));
  const wire = group(mesh(new THREE.TubeGeometry(lead, 48, .06, 8), m.copper));

  const part = (id, component, object, separated, delay) => ({ id, component, object, assembled: still, separated, delay });
  return {
    parts: [
      part('base', 0, base, still, 0),
      part('trunnion', 0, trunnion, lift(0, 1.3, 0), .1),
      part('axle', 0, axle, lift(0, 2.2, 2.4), .2),
      part('lever', 0, lever, lift(0, 2.8, 0, -.06), .3),
      part('knob', 0, knob, lift(1.2, 3.4, 0), .42),
      part('backstop', 1, backstop, lift(-.8, 3.8, 0), .45),
      part('tension-screw', 1, tension, lift(0, 4.6, 0), .5),
      part('spring', 1, spring, lift(0, 1.8, -2.2), .45),
      part('contact-upper', 1, contactUpper, lift(0, 2.6, 2), .45),
      part('contact-lower', 1, contactLower, lift(0, .7, 2.2), .35),
      part('post-left', 2, postLeft, lift(-.6, 1.3, 1.4), .2),
      part('post-right', 2, postRight, lift(-.6, 1.3, -1.4), .22),
      part('wire', 2, wire, lift(-1.8, .5, .6), .25)
    ],
    pins: [
      { component: 0, part: 'lever', offset: [3, 1.5, 0] },
      { component: 1, part: 'contact-lower', offset: [1.3, .9, .5] },
      { component: 2, part: 'post-left', offset: [-4.4, 1.45, .75] }
    ],
    cameras: {
      hero: { position: [6, 9, 18], target: [-.6, 2.6, 0] },
      front: { position: [-.6, 3.2, 23], target: [-.6, 2.6, 0] },
      side: { position: [20, 6, 4], target: [-.6, 2.4, 0] },
      top: { position: [-.4, 29, 1.2], target: [-.6, 1, 0] }
    },
    radius: 8.5
  };
}
