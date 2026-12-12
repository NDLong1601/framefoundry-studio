import { ease } from './expression.js';

// Signed weight shift, shoulder turn and head response. All impulses have a
// finite tail. Sampling in the middle of a shot needs no previous frame.
const accents = {
  recoil: [-0.11, -0.16, -0.095, -0.058, 0.082],
  think: [0.074, 0.13, 0.101, 0.12, 0.034],
  laugh: [0.035, 0.054, -0.052, -0.109, 0.076],
  strain: [0, 0.012, 0.079, 0.067, 0.106],
  release: [0.052, -0.119, 0.03, 0.119, 0.063],
};
const styles = {
  reserved: [0.77, 0.84, 0.083],
  lively: [1.13, 1.17, 0.04],
  measured: [0.93, 0.72, 0.11],
};

export function nuance(t, p, cues, motion) {
  if (!p.temperament) return;
  const [power, speed, lag] = styles[p.temperament];
  const name = p.profile || p.id;
  const phase = Array.from(name).reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 1) / 157;
  const clock = t * speed;
  const sway = Math.sin(clock * 1.7 + phase) * Math.cos(clock * 0.57);
  // Do not move either wrist or sole to add body language.
  motion.turn = 0.108 * motion.pan + 0.025 * sway;
  motion.shift += 0.028 * power * sway;
  motion.tilt += 0.028 * power * Math.sin(clock * 2.18 + phase);
  motion.nod += 0.018 * Math.sin(clock * 3.1 + phase);
  const glance = (clock + phase) % 3.76;
  const flick = ease(glance, 0.36, 0.44) - ease(glance, 0.61, 0.72);
  motion.look = [motion.look[0] * (1 - 0.24 * flick), motion.look[1] - 0.09 * flick];
  for (const cue of cues) {
    const dt = t - cue.t;
    if (dt < 0) break;
    if (!cue.accent || dt > 4) continue;
    const [shift, turn, tilt, nod, dip] = accents[cue.accent];
    const length = Math.min(2.6, Math.max(0.48, (cue.dur ?? 0.28) * 1.8)) / speed;
    function wave(delay) {
      const u = (dt - delay) / length;
      const rise = ease(u, 0, 0.28) - ease(u, 0.28, 0.68);
      const settle = ease(u, 0.54, 0.75) - ease(u, 0.75, 1);
      return (rise - 0.21 * settle) * power;
    }
    const body = wave(lag),
      head = wave(lag * 0.25);
    const sign = cue.look ? Math.sign(cue.look[0]) || 1 : 1;
    motion.turn += turn * body * sign;
    motion.shift += shift * body * sign;
    motion.tilt += tilt * head * sign;
    motion.nod += nod * head;
    motion.dip += dip * wave(lag * 1.35);
  }
}
