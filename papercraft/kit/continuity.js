import { blend, ease, mix } from './expression.js';
import { library } from './identity.js';

// Cache a solved outgoing performance once, not the last displayed frame.
// Scene starts, parallel exports and scrubbing therefore see the same pose.
export function continuity(film) {
  const cuts = film.shots.filter((s) => s.match?.carryPose);
  const poses = new Map();
  const yaw = new Map(film.props.map((p) => [p.id, p.yaw ?? 0]));
  function prime(sample) {
    for (const shot of cuts) {
      const id = shot.match.from.split(':')[1];
      const { motion, rig } = sample(shot.start - 1e-6).get(id);
      poses.set(shot, { motion, heading: rig.rotation.y + yaw.get(id) });
    }
  }
  function apply(t, shot, states) {
    const source = poses.get(shot);
    if (!source || t >= shot.start + shot.match.carryPose) return;
    const [part, id] = shot.match.to.split(':');
    const { motion: m, rig } = states.get(id);
    const prev = source.motion;
    const f = ease(t - shot.start, 0, shot.match.carryPose);
    for (const i of [0, 1]) {
      if (part !== 'face' && part !== (i ? 'handR' : 'handL')) continue;
      for (const key of ['wrists', 'palms']) m[key][i] = mix(prev[key][i], m[key][i], f);
      m.hands[i] = blend(prev.hands[i], m.hands[i], f);
      // A new load must be gripped on the first incoming frame. Replaying
      // the open glove from an insert would put fingertips inside the bar.
      if (m.gear[i] === 'dumbbell' && prev.gear[i] !== 'dumbbell') continue;
      if (prev.tracks?.[i] && m.tracks?.[i]) {
        const track=m.tracks[i];
        track.q.slerp(prev.tracks[i].q,1-f);
        track.follow=mix(prev.tracks[i].follow,track.follow,f);
      }
      const grip = prev.grips[i];
      m.grips[i] = blend(typeof grip === 'string' ? library.grips[grip] : grip, m.grips[i], f);
    }
    if (part !== 'face') return;
    const delta = source.heading - yaw.get(id) - rig.rotation.y;
    rig.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - f);
    for (const key of ['pan', 'lean', 'tilt', 'nod', 'shift', 'dip', 'blink', 'turn'])
      m[key] = mix(prev[key] ?? 0, m[key] ?? 0, f);
    for (const key of ['look', 'mood', 'backdrop']) m[key] = blend(prev[key], m[key], f);
    for (const key of Object.keys(m.spine)) m.spine[key] = mix(prev.spine[key], m.spine[key], f);
  }
  return { prime, apply };
}
