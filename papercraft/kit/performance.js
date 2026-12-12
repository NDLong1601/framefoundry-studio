import { blend, ease, moods } from './expression.js';

// Eye, brow, jaw, chin, shoulders and pelvis resolve on separate clocks.
// A reaction is an envelope over the underlying pose, including during seeks.
const characters = {
  lively: [1.06, 0.046, 0.92],
  measured: [0.83, 0.11, 0.66],
  reserved: [0.68, 0.083, 0.48],
};
const beat = (u, a, b, c, d) => ease(u, a, b) - ease(u, c, d);
export function performance(t, p, cues, m, gaze) {
  const [energy, delay, range] = characters[p.temperament] ?? characters.measured;
  const walk = m.walk;
  const cycle = walk ? walk.u * walk.steps : 0;
  const stride = walk
    ? (walk.leading ? 1 : -1) *
      Math.cos(cycle * Math.PI) *
      ease(cycle, 0, 0.45) *
      ease(walk.steps - cycle, 0, 0.45)
    : 0;
  const body = (m.spine = { yaw: 0, roll: 0, bend: 0, hips: 0.088 * stride, lift: 0 });
  // A glance precedes the turn of the chest. Do not key either wrist here.
  body.yaw = 0.14 * m.pan - 0.045 * stride;
  body.roll = -0.042 * m.shift;
  body.bend = 0.012 * Math.sin(t * 3.18 + delay * 41);
  for (const a of cues) {
    const dt = t - a.t;
    if (dt < 0) break;
    const d = a.dur ?? 0.28;
    if (dt > d + 0.6) continue;
    if (a.handL || a.handR || a.pose) {
      const side =
        a.handR && !a.handL
          ? 1
          : a.handL && !a.handR
            ? -1
            : a.pose?.endsWith('R')
              ? 1
              : a.pose?.endsWith('L')
                ? -1
                : 0;
      const pulse = beat(dt, 0, d * 0.67, d, d + 0.37);
      body.yaw -= side * 0.115 * pulse;
      body.hips += side * 0.044 * pulse;
      body.roll += side * 0.034 * pulse;
      if (a.pose === 'lift' || a.pose === 'cheer') body.lift += 0.048 * pulse;
    }
    if (!a.reaction) continue;
    const u = dt / d;
    if (u >= 1) continue;
    const early = beat(u, 0, 0.13, 0.24, 0.43),
      late = beat(u, 0.24, 0.48, 0.71, 1);
    const follow = beat(u, delay, 0.33, 0.48, 0.87);
    const target = a.glanceAt ? gaze(a.glanceAt) : m.look;
    const side = target[0] < 0 ? -1 : 1;
    let next,
      strength,
      chin = 0,
      sway = 0;
    switch (a.reaction) {
      case 'doubleTake':
        next = 'shock';
        strength = 0.88 * late;
        m.look = blend(m.look, [-side * 0.74, 0.04], early * range);
        m.pan -= side * 0.21 * follow * energy;
        m.blink = Math.max(m.blink, beat(u, 0.17, 0.24, 0.26, 0.34));
        chin = 0.095 * early - 0.158 * late;
        sway = -side * 0.09 * late;
        break;
      case 'wince':
        next = 'pain';
        strength = follow;
        m.blink = Math.max(m.blink, beat(u, 0.15, 0.26, 0.37, 0.56));
        body.lift += 0.064 * follow * energy;
        chin = -0.084 * early + 0.115 * late;
        sway = 0.081 * follow;
        break;
      case 'notice':
        next = 'curious';
        strength = early + 0.72 * late;
        m.look = blend(m.look, [0.82 * side, -0.38], early * range);
        chin = 0.091 * follow;
        sway = -side * 0.105 * late;
        break;
      case 'holdSmile':
        next = 'forcedSmile';
        strength = follow;
        m.look = blend(m.look, [-side * 0.64, -0.28], late * range);
        m.tilt += 0.096 * late * side;
        chin = 0.068 * late;
        break;
      case 'relax':
        next = 'relieved';
        strength = late;
        m.blink = Math.max(m.blink, beat(u, 0.08, 0.2, 0.27, 0.42));
        body.lift += 0.04 * early - 0.045 * late;
        chin = 0.146 * follow - 0.065 * late;
        break;
      case 'laugh':
        next = 'delight';
        strength = 0.75 * late;
        m.blink = Math.max(m.blink, beat(u, 0.32, 0.44, 0.59, 0.77));
        body.lift += 0.068 * late * Math.sin(u * 14);
        chin = -0.129 * follow + 0.054 * late;
        sway = side * 0.071 * late;
        break;
      default:
        throw Error('Unknown reaction ' + a.reaction);
    }
    if (a.glanceAt) {
      m.look = blend(m.look, target, beat(u, 0, 0.16, 0.75, 1));
      m.pan += (target[0] * 0.42 - m.pan) * follow;
      body.yaw += 0.12 * target[0] * late;
    }
    m.mood = blend(m.mood, moods[next], Math.min(1, strength * energy));
    m.mood[7] += side * 0.29 * early * range;
    m.nod += chin * energy;
    body.roll += sway * energy;
    body.bend += 0.48 * chin * follow;
    body.hips -= sway * 0.58;
  }
  m.tilt -= body.roll * 0.48;
  m.pan -= body.yaw * 0.48;
}
