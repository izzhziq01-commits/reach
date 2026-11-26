// One persistent WebGL viewer for the Inside panel. The canvas survives app re-renders:
// app.mjs re-attaches it into each new [data-viewer3d] host.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createMaterials } from './materials.mjs';
import { applySurfaces, projectSurface } from './surfaces.mjs';
import { loadModel } from './models/index.mjs';
import { partProgress, springStep, settled, mixTransform } from './motion.mjs';

const PAPER = new THREE.Color(0xf2e9d7);
const TWEEN_SECONDS = .9;
const ease = t => 1 - Math.pow(1 - t, 3);

// A photographer's studio for reflections: a dim paper room with a large overhead softbox,
// a warm strip on one side, a cool strip on the other and a soft card behind.
function studio() {
  const room = new THREE.Scene();
  const box = new THREE.Mesh(new THREE.BoxGeometry(30, 16, 30), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xd9cdb6).multiplyScalar(.45), side: THREE.BackSide }));
  box.position.y = 7;
  room.add(box);
  const panel = (width, height, colour, strength, position, look) => {
    const light = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(strength), side: THREE.DoubleSide }));
    light.position.set(...position);
    light.lookAt(...look);
    room.add(light);
  };
  panel(12, 8, 0xfff4e4, 5.5, [0, 14.5, 2], [0, 0, 0]);
  panel(3, 11, 0xffe2bf, 3.2, [13, 6, 4], [0, 4, 0]);
  panel(3, 11, 0xdfe9ff, 2.2, [-13, 6, -2], [0, 4, 0]);
  panel(14, 5, 0xfff8ee, 1.4, [0, 5, -14], [0, 4, 0]);
  return room;
}

export function createViewer({ onPick, reducedMotion, preserve = false, adaptive = true, occlusion = true }) {
  const canvas = document.createElement('canvas');
  canvas.className = 'viewer3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: preserve });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = .95;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio(), .025).texture;
  scene.environmentIntensity = .7;
  scene.background = PAPER.clone();
  scene.fog = new THREE.Fog(PAPER.clone(), 30, 70);

  const key = new THREE.DirectionalLight(0xfff1dc, 1.5);
  key.position.set(6, 14, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 10;
  key.shadow.blurSamples = 20;
  key.shadow.bias = -.0006;
  const rim = new THREE.DirectionalLight(0xe6eeff, .9);
  rim.position.set(-8, 9, -12);
  scene.add(key, key.target, rim, new THREE.HemisphereLight(0xfff8ee, 0x9d8d70, .35));

  // Cyclorama floor: matte paper that catches a soft shadow and fades into the backdrop through the fog.
  const floorMaterial = new THREE.MeshStandardMaterial({ color: PAPER.clone(), roughness: .95 });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(400, 64), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const camera = new THREE.PerspectiveCamera(32, 16 / 10, .1, 400);

  // Ambient occlusion darkens creases and contact points; output applies tone mapping.
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  const ao = new GTAOPass(scene, camera, 1, 1);
  ao.blendIntensity = .9;
  ao.enabled = occlusion;
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(ao);
  composer.addPass(new OutputPass());
  // If frames are slow, drop the occlusion and the pixel ratio rather than stutter.
  const quality = { slow: 0, reduced: false };
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = .08;
  controls.enablePan = false;
  controls.maxPolarAngle = Math.PI * .55;

  const materials = applySurfaces(THREE, createMaterials(THREE));
  const outline = new THREE.LineBasicMaterial({ color: 0xac2f15, transparent: true, opacity: .45 });
  const stage = new THREE.Group();
  scene.add(stage);

  let host, observer, frame, last = 0;
  let model, year, modelKey, parts = [];
  let explode = { value: 0, velocity: 0 }, target = 0;
  let selected = -1, isolate = false, tween;
  const pins = () => host ? [...host.querySelectorAll('[data-pin]')] : [];

  const api = {
    contexts: 1,
    running: false,
    get explode() { return explode.value; },
    get year() { return year; },
    // Rendering quality, for diagnostics and tests: whether the slow-device fallback has engaged.
    get quality() { return { reduced: quality.reduced, occlusion: ao.enabled, pixelRatio: renderer.getPixelRatio() }; },
    offsets: () => parts.map(part => part.object.position.distanceTo(new THREE.Vector3(...part.assembled.position))),

    attach(element) {
      if (host === element) return wake();
      host = element;
      host.prepend(canvas);
      observer?.disconnect();
      observer = new ResizeObserver(resize);
      observer.observe(host);
      resize();
      wake();
    },

    detach() {
      observer?.disconnect();
      observer = undefined;
      host = undefined;
      canvas.remove();
      stop();
    },

    async show(nextYear, palette = {}, labels = {}) {
      const nextKey = nextYear + JSON.stringify(labels);
      if (nextKey === modelKey) return;
      modelKey = nextKey;
      year = nextYear;
      const { default: build } = await loadModel(nextYear);
      if (modelKey !== nextKey) return;
      clear();
      model = build(THREE, materials, labels);
      parts = model.parts.map(part => {
        part.object.traverse(child => {
          if (!child.isMesh) return;
          // Procedural surfaces get an even box projection; painted labels keep their own UVs.
          if (child.material.roughnessMap && !child.material.map?.userData.owned) projectSurface(THREE, child.geometry, model.radius * .6);
          child.material = child.material.clone();
          child.userData.opacity = child.material.opacity;
          child.userData.transparent = child.material.transparent;
          child.castShadow = child.receiveShadow = true;
        });
        // Speculative devices get a fine drawn outline so they read as proposals, not products.
        if (model.concept) part.object.traverse(child => {
          if (!child.isMesh || child.geometry.type === 'PlaneGeometry') return;
          const edges = new THREE.LineSegments(new THREE.EdgesGeometry(child.geometry, 40), outline);
          edges.raycast = () => {};
          child.add(edges);
        });
        part.object.userData.part = part;
        stage.add(part.object);
        return part;
      });
      const backdrop = palette.scene ? PAPER.clone().lerp(new THREE.Color(palette.scene), .12) : PAPER.clone();
      scene.background.copy(backdrop);
      scene.fog.color.copy(backdrop);
      scene.fog.near = model.radius * 4;
      scene.fog.far = model.radius * 8;
      floorMaterial.color.copy(backdrop).multiplyScalar(.93);
      // Clip the distant floor where the fog is already complete, so occlusion never shades the horizon.
      camera.far = model.radius * 11; camera.near = model.radius * .01; camera.updateProjectionMatrix();
      ao.updateGtaoMaterial({ radius: model.radius * .09, thickness: model.radius * .06, distanceExponent: 1.4, scale: 1.1, samples: 16 });
      ao.updatePdMaterial({ radius: 8, rings: 2, samples: 16 });
      materials.highlight.set(palette.accent || '#ac2f15');
      outline.color.set(palette.accent || '#ac2f15');
      controls.minDistance = model.radius * .7;
      controls.maxDistance = model.radius * 4;
      key.shadow.camera.left = key.shadow.camera.bottom = -model.radius * 1.6;
      key.shadow.camera.right = key.shadow.camera.top = model.radius * 1.6;
      key.shadow.camera.updateProjectionMatrix();
      selected = -1;
      jump(model.cameras.hero);
      placeParts();
      wake();
    },

    setExplode(amount) {
      target = Math.max(0, Math.min(100, amount));
      if (reducedMotion()) {
        explode = { value: target, velocity: 0 };
        placeParts();
      }
      wake();
    },

    select(component, focus = false) {
      selected = component;
      paintSelection();
      if (focus && model) {
        const box = new THREE.Box3();
        for (const part of parts) if (part.component === component) box.expandByObject(part.object);
        const centre = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3()).length();
        const distance = Math.max(controls.minDistance, Math.min(model.radius * 2.2, size * 2.6));
        const direction = camera.position.clone().sub(controls.target).normalize();
        moveTo({ position: centre.clone().add(direction.multiplyScalar(distance)).toArray(), target: centre.toArray() });
      }
      wake();
    },

    setIsolate(on) {
      isolate = on;
      paintSelection();
      wake();
    },

    view(name) {
      if (model?.cameras[name]) moveTo(model.cameras[name]);
    }
  };

  function clear() {
    for (const part of parts) {
      stage.remove(part.object);
      part.object.traverse(child => {
        if (child.isLineSegments) return child.geometry.dispose();
        if (!child.isMesh) return;
        child.geometry.dispose();
        if (child.material.map?.userData.owned) child.material.map.dispose();
        child.material.dispose();
      });
    }
    parts = [];
  }

  function resize() {
    if (!host) return;
    const width = Math.max(1, host.clientWidth), height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    wake();
  }

  function jump(view) {
    tween = undefined;
    camera.position.set(...view.position);
    controls.target.set(...view.target);
    controls.update();
  }

  function moveTo(view) {
    if (reducedMotion()) return jump(view), wake();
    tween = {
      from: [camera.position.clone(), controls.target.clone()],
      to: [new THREE.Vector3(...view.position), new THREE.Vector3(...view.target)],
      time: 0
    };
    wake();
  }

  function placeParts() {
    for (const part of parts) {
      const { position, rotation } = mixTransform(part.assembled, part.separated, partProgress(explode.value, part.delay));
      part.object.position.set(...position);
      part.object.rotation.set(...rotation);
    }
  }

  function paintSelection() {
    for (const part of parts) {
      const chosen = part.component === selected;
      const faded = isolate && selected >= 0 && !chosen;
      part.object.traverse(child => {
        if (!child.isMesh) return;
        child.material.emissive?.copy(chosen ? materials.highlight : new THREE.Color(0));
        if ('emissiveIntensity' in child.material) child.material.emissiveIntensity = chosen ? .45 : 0;
        const transparent = faded || child.userData.transparent;
        if (child.material.transparent !== transparent) child.material.needsUpdate = true;
        child.material.transparent = transparent;
        child.material.opacity = faded ? .12 : child.userData.opacity;
        child.material.depthWrite = !faded;
        child.castShadow = !faded;
      });
    }
    for (const pin of pins()) {
      const index = Number(pin.dataset.pin);
      pin.classList.toggle('selected', index === selected);
      pin.hidden = isolate && selected >= 0 && index !== selected;
    }
  }

  const point = new THREE.Vector3();
  function placePins() {
    if (!model || !host) return;
    for (const pin of pins()) {
      const spec = model.pins.find(item => item.component === Number(pin.dataset.pin));
      const part = parts.find(item => item.id === spec?.part);
      if (!part) continue;
      point.set(...spec.offset).applyMatrix4(part.object.matrixWorld).project(camera);
      pin.style.left = `${(point.x + 1) * 50}%`;
      pin.style.top = `${(1 - point.y) * 50}%`;
      const inside = point.z < 1 && Math.abs(point.x) < .96 && Math.abs(point.y) < .94;
      pin.style.visibility = inside ? 'visible' : 'hidden';
    }
  }

  function tick(now) {
    frame = undefined;
    const dt = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    let moving = false;
    if (!settled(explode, target)) {
      // Sub-step so the spring keeps wall-clock time on slow devices instead of crawling.
      for (let left = Math.min(dt, .25); left > 0; left -= 1 / 60) explode = springStep(explode, target, Math.min(left, 1 / 60), reducedMotion());
      if (settled(explode, target)) explode = { value: target, velocity: 0 };
      placeParts();
      moving = true;
    }
    if (tween) {
      tween.time = Math.min(1, tween.time + dt / TWEEN_SECONDS);
      const t = ease(tween.time);
      camera.position.lerpVectors(tween.from[0], tween.to[0], t);
      controls.target.lerpVectors(tween.from[1], tween.to[1], t);
      if (tween.time >= 1) tween = undefined;
      moving = true;
    }
    if (controls.update(dt)) moving = true;
    stage.updateMatrixWorld();
    const started = performance.now();
    // The fallback skips the post-processing chain; the renderer then applies tone mapping itself.
    if (quality.reduced) renderer.render(scene, camera); else composer.render(dt);
    adapt(performance.now() - started, dt);
    placePins();
    if (moving && host) frame = requestAnimationFrame(tick);
    else stop();
  }

  function adapt(cost, dt) {
    if (quality.reduced || !adaptive) return;
    // A frame over 100 ms counts heavily, so a weak GPU drops the extra passes within a few frames.
    const weight = dt > .1 || cost > 100 ? 4 : dt > .045 || cost > 30 ? 1 : -1;
    quality.slow = Math.max(0, quality.slow + weight);
    if (quality.slow < 8) return;
    quality.reduced = true;
    ao.enabled = false;
    // A smaller filtered shadow map without the blur passes: the contact shadow stays, at a fraction of the cost.
    renderer.shadowMap.type = THREE.PCFShadowMap;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.map?.dispose();
    key.shadow.map = null;
    renderer.setPixelRatio(1);
    resize();
  }

  function wake() {
    if (!host || frame !== undefined) return;
    api.running = true;
    last = 0;
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    api.running = false;
  }

  controls.addEventListener('change', wake);
  controls.addEventListener('start', wake);

  // Click a part (not a drag) to select its component.
  let down;
  const ray = new THREE.Raycaster();
  canvas.addEventListener('pointerdown', event => { down = [event.clientX, event.clientY]; });
  canvas.addEventListener('pointerup', event => {
    if (!down || Math.hypot(event.clientX - down[0], event.clientY - down[1]) > 4) return;
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((event.clientX - box.left) / box.width * 2 - 1, -(event.clientY - box.top) / box.height * 2 + 1), camera);
    const hit = ray.intersectObjects(parts.map(part => part.object), true).find(item => item.object.material.opacity > .5);
    let object = hit?.object;
    while (object && !object.userData.part) object = object.parent;
    if (object) onPick(object.userData.part.component);
  });

  // Arrow keys orbit when the stage has focus.
  api.keydown = event => {
    const turns = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[event.key];
    if (!turns || !model) return false;
    const offset = camera.position.clone().sub(controls.target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    spherical.theta += turns[0];
    spherical.phi = Math.max(.15, Math.min(controls.maxPolarAngle, spherical.phi + turns[1]));
    moveTo({ position: controls.target.clone().add(new THREE.Vector3().setFromSpherical(spherical)).toArray(), target: controls.target.toArray() });
    return true;
  };

  return api;
}
