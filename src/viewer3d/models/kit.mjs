// Small helpers shared by the procedural models. Parts are built in world coordinates,
// so each part's transforms are offsets from its assembled place.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const still = { position: [0, 0, 0], rotation: [0, 0, 0] };
export const lift = (x, y, z, rx = 0, ry = 0, rz = 0) => ({ position: [x, y, z], rotation: [rx, ry, rz] });

export function createKit(THREE, m) {
  const mesh = (geometry, material, x = 0, y = 0, z = 0) => {
    const item = new THREE.Mesh(geometry, material);
    item.position.set(x, y, z);
    return item;
  };
  const group = (...children) => {
    const item = new THREE.Group();
    if (children.length) item.add(...children);
    return item;
  };
  const at = (object, x, y, z, rx = 0, ry = 0, rz = 0) => {
    object.position.set(x, y, z);
    object.rotation.set(rx, ry, rz);
    return object;
  };
  const box = (w, h, d, material, x, y, z, radius = .1) =>
    mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, w / 2, h / 2, d / 2)), material, x, y, z);
  const cylinder = (top, bottom, height, material, x, y, z, segments = 32) =>
    mesh(new THREE.CylinderGeometry(top, bottom, height, segments), material, x, y, z);
  const lathe = (points, material, segments = 48) =>
    mesh(new THREE.LatheGeometry(points.map(([r, h]) => new THREE.Vector2(r, h)), segments), material);
  const tube = (points, radius, material, segments = 64) =>
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), segments, radius, 8), material);
  const coil = (from, to, turns, coilRadius, wire, material) => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const axis = b.clone().sub(a), length = axis.length();
    axis.normalize();
    const side = Math.abs(axis.y) < .9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const u = side.clone().cross(axis).normalize(), v = axis.clone().cross(u);
    const curve = new THREE.Curve();
    curve.getPoint = (t, target = new THREE.Vector3()) => {
      const angle = t * turns * Math.PI * 2;
      return target.copy(a).addScaledVector(axis, t * length)
        .addScaledVector(u, Math.cos(angle) * coilRadius).addScaledVector(v, Math.sin(angle) * coilRadius);
    };
    return mesh(new THREE.TubeGeometry(curve, Math.ceil(turns * 16), wire, 6), material);
  };
  // Text and simple artwork drawn onto a canvas. In Node (unit tests) there is no canvas,
  // so the plain material is used instead.
  const painted = (material, width, height, draw) => {
    if (typeof document === 'undefined') return material;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    draw(canvas.getContext('2d'), width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.userData.owned = true;
    const copy = material.clone();
    copy.map = texture;
    copy.color.set(0xffffff);
    return copy;
  };
  // A floating interface card (concept devices): rounded translucent panel with a few lines of text.
  const card = (width, height, lines, accent = '#ac2f15') => {
    const face = painted(m.glass, 512, Math.round(512 * height / width), (g, w, h) => {
      g.fillStyle = 'rgba(245,237,220,.9)'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 36); g.fill();
      g.strokeStyle = accent; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#231d28'; g.textBaseline = 'middle';
      lines.forEach(([text, size = 40, colour = '#231d28'], i) => {
        g.fillStyle = colour; g.font = `600 ${size}px Helvetica, Arial, sans-serif`;
        g.fillText(text, 34, (i + 1) * h / (lines.length + 1));
      });
    });
    if (face !== m.glass) { face.transparent = true; face.opacity = 1; face.transmission = 0; face.side = THREE.DoubleSide; }
    return mesh(new THREE.PlaneGeometry(width, height), face);
  };
  // The viewer drives each part's own transform, so the built object is wrapped to keep its placement.
  const part = (id, component, object, separated, delay = 0) => ({ id, component, object: group(object), assembled: still, separated, delay });
  return { mesh, group, at, box, cylinder, lathe, tube, coil, painted, card, part };
}
