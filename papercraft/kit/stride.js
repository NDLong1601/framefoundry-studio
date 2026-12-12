import { ease } from './expression.js';

// Distance under a trapezoidal velocity profile. Root and support foot use
// exactly this same clock, even for clips sampled out of order.
export function travel(u, style) {
  const a = style === 'run' ? 0.14 : style === 'tiptoe' ? 0.27 : 0.21;
  const ramp = (v) => (v * v) / (2 * a * (1 - a));
  return u < a ? ramp(u) : u > 1 - a ? 1 - ramp(1 - u) : (u - a / 2) / (1 - a);
}

export function weightTransfer(t, moves, motion) {
  const { walk } = motion;
  if (walk) walk.weighted = true;
  for (const m of moves) {
    const dt = t - m.t,
      d = m.dur ?? 1;
    if (dt < -0.18 || dt > d + 0.29) continue;
    const strength = m.style === 'tiptoe' ? 0.46 : m.style === 'run' ? 1.25 : 1;
    const pulse = (a, b) => Math.sin(Math.PI * ease(dt, a, b)) ** 2;
    const start = pulse(-0.18, d * 0.35),
      brake = pulse(d * 0.72, d + 0.18);
    const tilt = strength * (0.092 * start - 0.072 * brake + 0.026 * pulse(d + 0.04, d + 0.29));
    motion.lean += tilt;
    motion.nod -= tilt * 0.57;
    motion.dip += strength * (0.052 * pulse(-0.18, d * 0.18) + 0.071 * pulse(d * 0.81, d + 0.23));
  }
}
