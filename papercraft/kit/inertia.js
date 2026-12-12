import { ease } from './expression.js';

// Keep authored start, contact and release times. A lift builds effort before
// the load accelerates. Lowering starts sooner and brakes over a longer arc.
const profiles = {
  lift: [0.13, 0.96, 0.09, 0.074],
  lower: [0, 0.95, 0.059, 0.089],
  cheer: [0.14, 0.89, 0.056, 0.052],
  recoil: [0, 0.76, 0.012, 0.069],
  clasp: [0.04, 0.86, 0.016, 0.032],
};

export function gestureTime(a, dt, normal) {
  const profile = profiles[a.pose];
  const d = a.dur ?? 0.28;
  if (!profile || a.handL || a.handR || d < 0.23) return normal;
  const [start, end] = profile;
  const f = ease(dt / d, start, end);
  return a.pose === 'lower' ? f * (1.34 - 0.34 * f) : f;
}

// Finite response sampled on the film clock, including a short load-dependent
// recovery. No integration across frames, no offsets on the wrists or shoes.
export function inertia(t, cues, releases, m) {
  const pulse = (u, a, b, c) => ease(u, a, b) - ease(u, b, c);
  const settle = (dt, amount) => {
    const compression = pulse(dt, -0.09, 0.052, 0.28);
    const recovery = pulse(dt, 0.12, 0.27, 0.45);
    m.dip += amount * (compression - 0.16 * recovery);
    m.spine.bend += amount * 0.47 * compression;
    m.nod += amount * (0.7 * pulse(dt, -0.025, 0.12, 0.32) - 0.31 * recovery);
  };
  for (const a of cues) {
    const dt = t - a.t;
    if (dt < 0) break;
    const profile = profiles[a.pose];
    const d = a.dur ?? 0.28;
    if (!profile || dt > d + 0.45 || d < 0.23) continue;
    const [, end, prepare, stop] = profile;
    const heavy = (a.pose === 'lift' || a.pose === 'lower') && m.gear.includes('dumbbell');
    const power = (heavy ? 1 : 0.75) * (a.accent === 'strain' ? 0.72 : 1);
    const brace = power * prepare * pulse(dt / d, 0, 0.19, 0.69);
    m.dip += brace;
    m.spine.bend += 0.67 * brace;
    m.nod -= 0.52 * brace;
    settle(dt - end * d, power * stop);
  }
  for (const g of releases) settle(t - g.put, 0.076 * (g.load ?? 0.35));
}
