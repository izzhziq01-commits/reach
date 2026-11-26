// Procedural surface detail: wear, grain, patina and fibre drawn onto canvases at run time.
// Each recipe returns colour, roughness and bump maps that sit on top of a material's base values.
// In Node (unit tests) there is no canvas, so materials are left as they are.

const SIZE = 512;

// Deterministic pseudo-random numbers so every visit shows the same object.
function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Tileable value noise, summed over octaves, as a Float32Array of 0–1 values.
function noise(seed, scale, octaves = 4, stretch = 1) {
  const field = new Float32Array(SIZE * SIZE);
  const rand = random(seed);
  let amplitude = 1, total = 0;
  for (let octave = 0; octave < octaves; octave++) {
    const cellsX = Math.max(1, Math.round(scale * 2 ** octave));
    const cellsY = Math.max(1, Math.round(scale * 2 ** octave * stretch));
    const grid = Array.from({ length: cellsX * cellsY }, rand);
    const at = (x, y) => grid[(y % cellsY) * cellsX + (x % cellsX)];
    for (let y = 0; y < SIZE; y++) {
      const gy = y / SIZE * cellsY, y0 = Math.floor(gy), fy = gy - y0, sy = fy * fy * (3 - 2 * fy);
      for (let x = 0; x < SIZE; x++) {
        const gx = x / SIZE * cellsX, x0 = Math.floor(gx), fx = gx - x0, sx = fx * fx * (3 - 2 * fx);
        const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
        const bottom = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
        field[y * SIZE + x] += (top + (bottom - top) * sy) * amplitude;
      }
    }
    total += amplitude;
    amplitude *= .5;
  }
  for (let i = 0; i < field.length; i++) field[i] /= total;
  return field;
}

// Per-pixel speckle with a light blur: fine grain without the lattice value noise shows at high frequencies.
function speckle(seed) {
  const rand = random(seed), raw = new Float32Array(SIZE * SIZE), field = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < raw.length; i++) raw[i] = rand();
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    let sum = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) sum += raw[((y + dy + SIZE) % SIZE) * SIZE + (x + dx + SIZE) % SIZE];
    field[y * SIZE + x] = sum / 9;
  }
  return field;
}

function canvasFrom(paint) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const g = canvas.getContext('2d');
  paint(g);
  return canvas;
}

// Writes a greyscale or tinted field to a canvas.
function fieldCanvas(field, colour = value => [value, value, value]) {
  return canvasFrom(g => {
    const image = g.createImageData(SIZE, SIZE);
    for (let i = 0; i < field.length; i++) {
      const [r, gg, b] = colour(field[i], i);
      image.data[i * 4] = r * 255; image.data[i * 4 + 1] = gg * 255; image.data[i * 4 + 2] = b * 255; image.data[i * 4 + 3] = 255;
    }
    g.putImageData(image, 0, 0);
  });
}

// Fine scratches drawn as short, mostly parallel strokes.
function scratch(canvas, seed, count, light, angle = Math.random() * Math.PI) {
  const g = canvas.getContext('2d');
  const rand = random(seed);
  g.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = rand() * SIZE, y = rand() * SIZE, length = 8 + rand() * 60;
    const turn = angle + (rand() - .5) * .9;
    g.strokeStyle = light ? `rgba(255,255,255,${.08 + rand() * .22})` : `rgba(0,0,0,${.08 + rand() * .2})`;
    g.lineWidth = .5 + rand() * 1.2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(turn) * length, y + Math.sin(turn) * length); g.stroke();
  }
  return canvas;
}

const clamp = value => Math.max(0, Math.min(1, value));

const recipes = {
  // Hand-worn brass: darker patina in the hollows, bright rubbed scratches.
  brass(seed) {
    const patina = noise(seed, 3, 5), grain = speckle(seed + 7);
    return {
      map: fieldCanvas(patina, (v, i) => { const d = clamp((v - .5) * 2) * .2, n = grain[i] * .05; return [1 - d - n, 1 - d * .9 - n, 1 - d * .7 - n]; }),
      roughness: scratch(fieldCanvas(patina, (v, i) => { const r = .55 + v * .4 + grain[i] * .1; return [r, r, r]; }), seed, 260, false),
      bump: scratch(fieldCanvas(grain, v => [.5 + v * .1, .5 + v * .1, .5 + v * .1]), seed + 3, 220, false),
      repeat: 1.5, bumpScale: .7
    };
  },
  // Brushed steel: long streaks along one direction.
  steel(seed) {
    const streaks = noise(seed, 2, 5, 60);
    return {
      roughness: scratch(fieldCanvas(streaks, v => [.55 + v * .45, .55 + v * .45, .55 + v * .45]), seed, 120, true, 0),
      bump: fieldCanvas(streaks, v => [.45 + v * .2, .45 + v * .2, .45 + v * .2]),
      repeat: 1, bumpScale: .4
    };
  },
  // Moulded plastic: a fine sparkle grain and faint handling marks.
  plastic(seed) {
    const grain = speckle(seed), handling = noise(seed + 11, 2, 4);
    return {
      map: fieldCanvas(handling, (v, i) => { const t = 1 - clamp(v - .55) * .12 - grain[i] * .03; return [t, t, t]; }),
      roughness: fieldCanvas(handling, (v, i) => { const r = .82 + grain[i] * .18 - clamp(v - .6) * .25; return [r, r, r]; }),
      bump: fieldCanvas(grain, v => [v, v, v]),
      repeat: 2, bumpScale: .05
    };
  },
  // Laid paper: fibres and a gentle cockle.
  paper(seed) {
    const fibre = noise(seed, 70, 3, .3), cockle = noise(seed + 5, 2, 3);
    return {
      map: fieldCanvas(fibre, (v, i) => { const t = .93 + v * .07 - clamp(cockle[i] - .6) * .1; return [t, t * .99, t * .96]; }),
      roughness: fieldCanvas(fibre, v => [.85 + v * .15, .85 + v * .15, .85 + v * .15]),
      bump: fieldCanvas(cockle, (v, i) => { const b = v * .7 + fibre[i] * .3; return [b, b, b]; }),
      repeat: 1, bumpScale: .5
    };
  },
  // Felt and rubber: soft, deep noise.
  soft(seed) {
    const fuzz = speckle(seed);
    return { roughness: fieldCanvas(fuzz, v => [.85 + v * .15, .85 + v * .15, .85 + v * .15]), bump: fieldCanvas(fuzz, v => [v, v, v]), repeat: 2, bumpScale: .6 };
  },
  // Circuit board: copper traces and pads under green solder mask.
  pcb(seed) {
    const rand = random(seed);
    const canvas = canvasFrom(g => {
      g.fillStyle = '#fff'; g.fillRect(0, 0, SIZE, SIZE);
      g.strokeStyle = 'rgba(190,210,170,.9)'; g.lineWidth = 2;
      for (let i = 0; i < 90; i++) {
        let x = rand() * SIZE, y = rand() * SIZE;
        g.beginPath(); g.moveTo(x, y);
        for (let s = 0; s < 4; s++) { if (rand() > .5) x += (rand() - .5) * 160; else y += (rand() - .5) * 160; g.lineTo(x, y); }
        g.stroke();
      }
      g.fillStyle = 'rgba(214,180,110,1)';
      for (let i = 0; i < 70; i++) g.fillRect(rand() * SIZE, rand() * SIZE, 5, 5);
    });
    return { map: canvas, bump: canvas, repeat: 1, bumpScale: .4 };
  },
  // Glass: faint smudges and fingerprints in the roughness only.
  glass(seed) {
    const smudge = noise(seed, 4, 4);
    return { roughness: fieldCanvas(smudge, v => { const r = .04 + clamp(v - .55) * .5; return [r, r, r]; }), repeat: 1 };
  }
};

// Which recipe each shared material receives.
const assignments = {
  brass: 'brass', steel: 'steel', copper: 'brass', bakelite: 'plastic', creamPlastic: 'plastic', ivory: 'plastic',
  greyPlastic: 'plastic', blackPlastic: 'plastic', paper: 'paper', rubber: 'soft', pcb: 'pcb', glass: 'glass', wax: 'plastic'
};

export function applySurfaces(THREE, materials) {
  if (typeof document === 'undefined') return materials;
  const texture = (canvas, repeat, colour) => {
    const item = new THREE.CanvasTexture(canvas);
    item.wrapS = item.wrapT = THREE.RepeatWrapping;
    item.repeat.set(repeat, repeat);
    item.anisotropy = 8;
    item.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return item;
  };
  let seed = 11;
  for (const [name, recipe] of Object.entries(assignments)) {
    const material = materials[name];
    if (!material) continue;
    const surface = recipes[recipe](seed += 17);
    if (surface.map) material.map = texture(surface.map, surface.repeat, true);
    if (surface.roughness) { material.roughnessMap = texture(surface.roughness, surface.repeat); material.roughness = Math.min(1, material.roughness * 1.15); }
    if (surface.bump) { material.bumpMap = texture(surface.bump, surface.repeat); material.bumpScale = surface.bumpScale; }
    material.needsUpdate = true;
  }
  return materials;
}

// Box projection: gives every surface the same texture density, whatever UVs its geometry came with.
// Extruded and lathed shapes carry UVs in model units, which would otherwise tile the texture dozens of times.
export function projectSurface(THREE, geometry, tile) {
  const position = geometry.getAttribute('position'), normal = geometry.getAttribute('normal');
  if (!position || !normal || geometry.userData.projected === tile) return;
  const uv = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i++) {
    const ax = Math.abs(normal.getX(i)), ay = Math.abs(normal.getY(i)), az = Math.abs(normal.getZ(i));
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    const [u, v] = ax >= ay && ax >= az ? [z, y] : ay >= az ? [x, z] : [x, y];
    uv[i * 2] = u / tile; uv[i * 2 + 1] = v / tile;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geometry.userData.projected = tile;
}
