// Pure motion helpers for the 3D disassembly viewer.
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => value * value * (3 - 2 * value);

export function partProgress(amount, delay) {
  return smooth(clamp((amount / 100 - delay) / (1 - delay)));
}

const STIFFNESS = 170, DAMPING = 26;
export function springStep({ value, velocity }, target, dt, reduced = false) {
  if (reduced) return { value: target, velocity: 0 };
  const step = Math.max(0, Math.min(1 / 20, dt));
  const nextVelocity = velocity + (STIFFNESS * (target - value) - DAMPING * velocity) * step;
  return { value: value + nextVelocity * step, velocity: nextVelocity };
}

export const settled = ({ value, velocity }, target) =>
  Math.abs(value - target) < .05 && Math.abs(velocity) < .05;

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export function mixTransform(a, b, t) {
  return { position: mix(a.position, b.position, t), rotation: mix(a.rotation, b.rotation, t) };
}
