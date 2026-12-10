// REACH. soundtrack — "Same melody. Different instruments. 250 years of evolution."
//
// One original motif (composed for REACH., project-owned) arranged eight ways, plus a minimal
// landing version and a resolved ending. Everything is synthesized live with the Web Audio API:
// there are no recordings, samples, downloaded loops or third-party music, so there is nothing
// to license and nothing to download.
//
// Mix hierarchy: interaction feedback (audio.mjs) > communication cues > environment > this music.
// The music bus ducks whenever an interaction sound plays, sits lower while the visitor is
// operating a device or exploring inside it, and crossfades between eras instead of restarting.

import { audioGraph, onEffect, setAmbienceScale } from './audio.mjs';

const hz = semitone => 293.66 * 2 ** (semitone / 12); // semitones above D4

// The motif: an upward reach, then an answer that settles home. [semitones, beats]; 16 beats each.
const CALL = [[0,1],[7,1.5],[4,.5],[5,2],[2,2],[0,1],[9,1.5],[7,.5],[4,4]];
const ANSWER = [[7,1],[12,1.5],[11,.5],[9,2],[7,2],[4,1],[2,1.5],[4,.5],[0,4]];
// One chord per bar under CALL then ANSWER: D G Bm D | A G Em D.
const CHORDS = [[0,4,7],[-7,-3,0],[-3,0,4],[0,4,7],[-5,-1,2],[-7,-3,0],[-10,-7,-3],[0,4,7]];
const ROOTS = [0,-7,-3,0,-5,-7,-10,0];
const CYCLE = 64; // 32 beats of melody, then 32 beats of breathing room

// Each era keeps the same notes and changes only instruments, tempo, rhythm and space.
const SCENES = {
  landing: { bpm:64, lead:'felt', pad:'shimmer', sparse:true, verb:.38, level:1 },
  0: { bpm:66, lead:'felt', pad:'strings', bass:'felt', verb:.34, level:.88 },                    // 1850 felt piano, chamber strings
  1: { bpm:70, lead:'felt', pad:'strings', tick:'relay', verb:.26, level:.94 },                   // 1870 restrained mechanical pulse
  2: { bpm:74, lead:'analog', pad:'analog', bass:'analog', verb:.26, delay:.18, level:4.7 },      // 1985 warm analog
  3: { bpm:82, lead:'pulse', pad:'digital', arp:'pulse', tick:'blip', verb:.2, level:7.9 },       // 2000 early digital
  4: { bpm:80, lead:'keys', pad:'warm', kick:true, tick:'hat', verb:.28, delay:.24, level:1.95 },  // 2005 downtempo
  5: { bpm:76, lead:'glass', pad:'clean', arp:'glass', bass:'sub', verb:.3, delay:.2, level:1.6 },// 2026 contemporary
  6: { bpm:68, lead:'bell', pad:'air', verb:.5, delay:.32, drift:true, level:3.9 },               // 2040 spatial
  7: { bpm:52, lead:'sine', pad:'shimmer', stretch:true, verb:.62, level:1.33 },                   // 2100 abstract
  ending: { bpm:62, lead:'felt', pad:'strings', counter:'bell', bass:'sub', verb:.42, resolve:true, level:.83 },
};
const FOCUS = { landing:1, intro:1, interact:.55, result:.9, anatomy:.45, travel:.85, ending:1 };

let ctx, out, duck, focus, volume, verb, echo, echoReturn, noiseBuffer, timer;
let layers = [];
let scene = null, focusLevel = 1, enabled = true, level = .6, hidden = false;
let lastDuck = 0;

function events(spec) {
  const list = [];
  const melody = (phrase, start, octave = 0, vel = .8, part = 'lead') => {
    let beat = start;
    for (const [note, length] of phrase) { list.push({ beat, part, notes:[note + octave], dur:length, vel }); beat += length; }
  };
  if (spec.sparse) {
    melody(CALL, 0, 0, .7);
    CHORDS.slice(0, 4).forEach((chord, bar) => list.push({ beat:bar*4, part:'lead', notes:[chord[0]-12], dur:4, vel:.35 }));
  } else {
    melody(CALL, 0); melody(ANSWER, 16);
    // The second half keeps the motif present but distant: its opening reach, an octave higher.
    melody(CALL.slice(0, 3), 40, 12, .42);
    melody(ANSWER.slice(-3), 56, spec.resolve ? 0 : 12, .4);
    if (spec.counter) melody(ANSWER, 32, 12, .38, 'counter');
  }
  for (let bar = 0; bar < 16; bar += 1) {
    const chord = CHORDS[bar % 8], root = ROOTS[bar % 8], beat = bar * 4;
    // Level trims per scene (spec.level) were measured from recordings so all eras sit within a few dB.
    if (spec.pad) list.push({ beat, part:'pad', notes:chord.map(n => n - 12), dur:4, vel:.5 });
    if (spec.bass) list.push({ beat, part:'bass', notes:[root - 24], dur:4, vel:.6 });
    if (spec.arp) chord.concat(chord[0] + 12).forEach((n, i) => { list.push({ beat:beat + i, part:'arp', notes:[n], dur:.5, vel:.32 }); list.push({ beat:beat + i + .5, part:'arp', notes:[chord[(i+1)%3]], dur:.5, vel:.22 }); });
    if (spec.kick) [0, 2.5].forEach(o => list.push({ beat:beat + o, part:'kick', notes:[0], dur:.5, vel:.5 }));
    if (spec.tick === 'relay') [0, .5, 1.5, 2, 3].forEach(o => list.push({ beat:beat + o, part:'tick', notes:[0], dur:.1, vel:o % 1 ? .25 : .4 }));
    if (spec.tick === 'blip') [1, 3].forEach(o => list.push({ beat:beat + o, part:'tick', notes:[0], dur:.1, vel:.3 }));
    if (spec.tick === 'hat') [.5, 1.5, 2.5, 3.5].forEach(o => list.push({ beat:beat + o, part:'tick', notes:[0], dur:.1, vel:.3 }));
  }
  if (spec.stretch) for (const event of list) event.dur *= 1.6; // 2100: notes overlap into one another
  return list.sort((a, b) => a.beat - b.beat);
}

function envelope(destination, start, attack, peak, end) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(peak, start + attack);
  gain.gain.setTargetAtTime(0, start + attack, Math.max(.05, (end - start - attack) / 4));
  gain.connect(destination);
  return gain;
}
function osc(type, frequency, destination, start, stop, detune = 0) {
  const node = ctx.createOscillator();
  node.type = type; node.frequency.value = frequency; node.detune.value = detune;
  node.connect(destination); node.start(start); node.stop(stop);
  node.onended = () => node.disconnect();
  return node;
}
function lowpass(destination, frequency, q = .5) {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = frequency; filter.Q.value = q;
  filter.connect(destination);
  return filter;
}
function noiseHit(destination, start, length, type, frequency, peak) {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type; filter.frequency.value = frequency; filter.Q.value = type === 'bandpass' ? 6 : .7;
  const gain = envelope(destination, start, .002, peak, start + length);
  source.connect(filter).connect(gain);
  source.start(start, Math.random() * 1.5, length + .05);
  source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
}

// Instruments. Levels are deliberately low; the bus volume sets the final loudness.
const voices = {
  felt(d, f, t, len, v) { // soft felt piano: muted hammer, quick bloom, long gentle decay
    const end = t + Math.min(len * 1.5 + .8, 4.5);
    const tone = lowpass(envelope(d, t, .008, .22 * v, end), 900 + 900 * v);
    osc('triangle', f, tone, t, end); osc('sine', f * 2, tone, t, end, 3); osc('sine', f / 2, tone, t, end);
  },
  strings(d, f, t, len, v) { // chamber strings: slow bow, slight detune
    const end = t + len + 1.2, tone = lowpass(envelope(d, t, .9, .045 * v, end), 1100);
    osc('sawtooth', f, tone, t, end, -5); osc('sawtooth', f, tone, t, end, 6);
  },
  analog(d, f, t, len, v) { // warm detuned oscillators through a closing filter
    const end = t + len + .5, gain = envelope(d, t, .03, .07 * v, end), filter = lowpass(gain, 700, 2);
    filter.frequency.setValueAtTime(500, t); filter.frequency.linearRampToValueAtTime(1700, t + .08); filter.frequency.setTargetAtTime(800, t + .1, .4);
    osc('sawtooth', f, filter, t, end, -7); osc('sawtooth', f, filter, t, end, 7);
  },
  pulse(d, f, t, len, v) { // early handset tone: narrow square pluck, softened
    const end = t + Math.min(len, .9) + .2;
    osc('square', f, lowpass(envelope(d, t, .004, .05 * v, end), 2200), t, end);
  },
  keys(d, f, t, len, v) { // electric piano: a modulated sine with a fading bell edge
    const end = t + Math.min(len * 1.3 + .6, 3.5), gain = envelope(d, t, .006, .2 * v, end);
    const carrier = osc('sine', f, gain, t, end), mod = ctx.createGain();
    mod.gain.setValueAtTime(f * 1.4, t); mod.gain.setTargetAtTime(f * .1, t, .3); mod.connect(carrier.frequency);
    osc('sine', f, mod, t, end);
  },
  glass(d, f, t, len, v) { // clean contemporary pluck
    const end = t + Math.min(len + .8, 2.6), gain = lowpass(envelope(d, t, .01, .14 * v, end), 3800);
    osc('triangle', f, gain, t, end); osc('sine', f * 2, gain, t, end, 2);
  },
  bell(d, f, t, len, v) { // glassy bell with inharmonic partials
    const end = t + Math.min(len * 1.5 + 1.2, 5), gain = envelope(d, t, .004, .11 * v, end);
    osc('sine', f, gain, t, end); osc('sine', f * 2.76, envelope(gain, t, .002, .22, t + 1), t, end); osc('sine', f * 5.4, envelope(gain, t, .002, .07, t + .5), t, end);
  },
  sine(d, f, t, len, v) { // the most abstract form: breath-like sines with a fifth above
    const end = t + len + 2.2, gain = envelope(d, t, Math.min(1.4, len * .45), .17 * v, end);
    osc('sine', f, gain, t, end); osc('sine', f * 1.5, envelope(gain, t, 1.6, .16, end), t, end, 4);
  },
};
const pads = {
  strings: (d, f, t, len, v) => voices.strings(d, f, t, len, v),
  analog(d, f, t, len, v) { const end = t + len + 1, tone = lowpass(envelope(d, t, .8, .03 * v, end), 650); osc('sawtooth', f, tone, t, end, -9); osc('sawtooth', f, tone, t, end, 9); },
  digital(d, f, t, len, v) { const end = t + len + .4; osc('square', f, lowpass(envelope(d, t, .3, .016 * v, end), 900), t, end); },
  warm(d, f, t, len, v) { const end = t + len + 1.2; osc('triangle', f, lowpass(envelope(d, t, .7, .07 * v, end), 1200), t, end, 4); },
  clean(d, f, t, len, v) { const end = t + len + 1.2; osc('sine', f, envelope(d, t, .6, .08 * v, end), t, end); osc('triangle', f * 2, lowpass(envelope(d, t, .9, .02 * v, end), 2400), t, end); },
  air(d, f, t, len, v) { const end = t + len + 2, tone = lowpass(envelope(d, t, 1.6, .03 * v, end), 900); osc('sawtooth', f, tone, t, end, -11); osc('sawtooth', f * 2, tone, t, end, 10); },
  shimmer(d, f, t, len, v) { const end = t + len + 3; osc('sine', f, envelope(d, t, 2.4, .07 * v, end), t, end); osc('sine', f * 3, envelope(d, t, 3, .012 * v, end), t, end, 6); },
};
function bass(kind, d, f, t, len, v) {
  const end = t + len;
  if (kind === 'analog') return osc('sawtooth', f, lowpass(envelope(d, t, .02, .08 * v, end), 320), t, end);
  if (kind === 'felt') return voices.felt(d, f, t, len, v * .7);
  osc('sine', f, envelope(d, t, .05, .16 * v, end), t, end);
}
function kick(d, t, v) {
  const gain = envelope(d, t, .003, .22 * v, t + .35), node = osc('sine', 100, lowpass(gain, 220), t, t + .4);
  node.frequency.setValueAtTime(100, t); node.frequency.exponentialRampToValueAtTime(44, t + .18);
}
function tick(kind, d, t, v) {
  if (kind === 'relay') return noiseHit(d, t, .018, 'bandpass', 2400, .1 * v);
  if (kind === 'blip') return osc('square', 1760, lowpass(envelope(d, t, .002, .012 * v, t + .05), 3000), t, t + .06);
  noiseHit(d, t, .03, 'highpass', 7500, .05 * v);
}

function play(layer, event, t) {
  const { spec, input } = layer, f = n => hz(n);
  const len = event.dur * 60 / spec.bpm;
  const pan = layer.pan;
  if (event.part === 'lead') voices[spec.lead](pan, f(event.notes[0]), t, len, event.vel);
  else if (event.part === 'counter') voices[spec.counter](pan, f(event.notes[0]), t, len, event.vel);
  else if (event.part === 'pad') event.notes.forEach(n => pads[spec.pad](input, f(n), t, len, event.vel));
  else if (event.part === 'bass') bass(spec.bass, input, f(event.notes[0]), t, len, event.vel);
  else if (event.part === 'arp') voices[spec.arp](pan, f(event.notes[0] + 12), t, len, event.vel);
  else if (event.part === 'kick') kick(input, t, event.vel);
  else if (event.part === 'tick') tick(spec.tick, input, t, event.vel);
}

function schedule() {
  if (!ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime, horizon = now + .6;
  for (const layer of layers) {
    if (layer.stopping) continue;
    const beat = 60 / layer.spec.bpm;
    for (let guard = 0; guard < 200; guard += 1) {
      const event = layer.list[layer.i];
      const t = layer.start + (layer.cycle * CYCLE + event.beat) * beat;
      if (t < now - 1) { layer.start = now + .15; layer.i = 0; layer.cycle = 0; break; } // returning from a background tab
      if (t > horizon) break;
      if (t >= now - .02) { try { play(layer, event, Math.max(t, now)); } catch {} }
      layer.i += 1;
      if (layer.i >= layer.list.length) { layer.i = 0; layer.cycle += 1; }
    }
  }
}

function reverb() {
  const length = ctx.sampleRate * 3.2, impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = impulse.getChannelData(channel);
    let smooth = 0;
    for (let i = 0; i < length; i += 1) { smooth = smooth * .6 + (Math.random() * 2 - 1) * .4; data[i] = smooth * (1 - i / length) ** 2.6; }
  }
  const node = ctx.createConvolver();
  node.buffer = impulse;
  return node;
}

function build() {
  const graph = audioGraph();
  if (!graph) return false;
  if (ctx) return true;
  try { return assemble(graph); } catch { ctx = undefined; return false; } // all-or-nothing: a failed setup leaves the site silent, never broken
}
function assemble(graph) {
  ctx = graph.context;
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -24; compressor.ratio.value = 3; compressor.attack.value = .02; compressor.release.value = .4;
  compressor.connect(graph.limiter);
  volume = ctx.createGain(); volume.gain.value = 0; volume.connect(compressor);
  focus = ctx.createGain(); focus.gain.value = 1; focus.connect(volume);
  duck = ctx.createGain(); duck.gain.value = 1; duck.connect(focus);
  out = ctx.createGain(); out.gain.value = .42; out.connect(duck); // calibrated: music stays ~6–8 dB under interaction sounds
  verb = reverb(); verb.connect(out);
  echo = ctx.createDelay(1); echo.delayTime.value = .42;
  const feedback = ctx.createGain(); feedback.gain.value = .32;
  echoReturn = lowpass(out, 2200); echo.connect(echoReturn); echo.connect(feedback); feedback.connect(echo);
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  // Interaction sounds take priority: the music dips under them and recovers gently.
  onEffect(delay => {
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime + (delay || 0);
    if (t - lastDuck < .05) return;
    lastDuck = t;
    duck.gain.cancelScheduledValues(t);
    duck.gain.setTargetAtTime(.5, t, .03);
    duck.gain.setTargetAtTime(1, t + .3, .45);
  });
  timer = setInterval(schedule, 120);
  return true;
}

function layerFor(name) {
  const spec = SCENES[name];
  const gain = ctx.createGain(); gain.gain.value = 0;
  gain.connect(out);
  const send = ctx.createGain(); send.gain.value = spec.verb; gain.connect(send); send.connect(verb);
  if (spec.delay) { const tap = ctx.createGain(); tap.gain.value = spec.delay; gain.connect(tap); tap.connect(echo); }
  const input = ctx.createGain(); input.connect(gain);
  let pan = input;
  if (spec.drift && ctx.createStereoPanner) { // 2040: the melody moves slowly around the listener
    const panner = ctx.createStereoPanner(), lfo = ctx.createOscillator(), depth = ctx.createGain();
    lfo.frequency.value = .07; depth.gain.value = .65; lfo.connect(depth).connect(panner.pan); lfo.start();
    panner.connect(gain); pan = panner;
  }
  const level = spec.level ?? 1;
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(level, now + 2.8);
  return { name, spec, gain, input, pan, list:events(spec), i:0, cycle:0, start:now + .25 };
}

function apply(smoothing = .4) {
  if (!ctx) return;
  const target = enabled && !hidden ? level * .2 : 0; // 60% ≈ 0.12 bus gain
  volume.gain.setTargetAtTime(target, ctx.currentTime, target === 0 ? .08 : smoothing);
  setAmbienceScale(enabled && scene ? .45 : 1);
}

// Public API ----------------------------------------------------------------------------------

export function configureMusic(options) {
  if ('enabled' in options) enabled = options.enabled;
  if ('level' in options) level = Math.min(1, Math.max(0, options.level));
  apply(.25);
}

// scene: 'landing' | 0–7 | 'ending' | null.  mood: a key of FOCUS.
export function musicScene(next, mood = 'intro') {
  try {
    if (!build() || ctx.state !== 'running') { scene = null; return; }
    if (next === undefined) next = scene;
    const target = FOCUS[mood] ?? 1;
    if (target !== focusLevel) { focusLevel = target; focus.gain.setTargetAtTime(target, ctx.currentTime, .6); }
    if (next === scene) return;
    scene = next;
    for (const layer of layers) if (!layer.stopping) {
      layer.stopping = true;
      layer.gain.gain.cancelScheduledValues(ctx.currentTime);
      layer.gain.gain.setTargetAtTime(0, ctx.currentTime, .9);
      setTimeout(() => { layer.gain.disconnect(); layers = layers.filter(other => other !== layer); }, 7000);
    }
    if (next !== null && SCENES[next]) layers.push(layerFor(next));
    apply();
  } catch { scene = null; }
}

// A short resolution in the current era's own voice when a message arrives: F#–E–D over a D chord.
export function musicResolve() {
  try {
    if (!ctx || ctx.state !== 'running' || !enabled || hidden) return;
    const layer = layers.find(item => !item.stopping);
    if (!layer) return;
    const voice = voices[layer.spec.lead] || voices.felt, t = ctx.currentTime + .1, cue = ctx.createGain();
    cue.gain.value = 1.6; cue.connect(layer.pan);
    setTimeout(() => cue.disconnect(), 8000);
    [[4,0],[2,.26],[0,.52]].forEach(([note, delay]) => voice(cue, hz(note + 12), t + delay, delay === .52 ? 2.4 : .3, .8));
    [0, 4, 7].forEach(note => (pads[layer.spec.pad] || voices.felt)(cue, hz(note - 12), t + .52, 2.6, .55));
  } catch {}
}

export function musicHidden(value) { hidden = value; apply(.6); }
export function musicActive() { return Boolean(ctx && scene !== null && enabled && !hidden && ctx.state === 'running'); }
export function musicState() { return { scene, focus:focusLevel, enabled, level, hidden, layers:layers.filter(l => !l.stopping).map(l => l.name), all:layers.length, gain:volume?.gain.value }; }
