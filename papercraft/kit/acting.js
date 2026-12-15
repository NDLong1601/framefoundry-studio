import { handTrack } from './hand-motion.js';
import { performance as perform } from './performance.js';
import { gestureTime, inertia } from './inertia.js';
import { continuity } from './continuity.js';
import { weightTransfer } from './stride.js';
import { grasping } from './grasp.js';
import { handling } from './handling.js';
import { nuance } from './nuance.js';
import { exchanges } from './exchange.js';
import { library } from './identity.js';
import { Group, Vector3 } from 'three';
import { actor } from './actor.js';
import { moods, ease, mix, blend } from './expression.js';
import { paperShop } from './world/stock.js';

// Hand anchors in body units, followed by upper-body inclination,
// head roll, chin, weight transfer and knee compression.
const low = [0.67, 0.97, 0.21];
const pair = (right, left = right) => [-left[0], left[1], left[2], ...right];
const reach = [1.23, 1.61, 0.52],
  show = [1.39, 1.98, 0.35];
const postures = {
  stand: [0, 0, 0, 0],
  sit: [0.32, 0.46, 0.062, 0.032],
  bow: [0.065, 0.053, 0.327, 0.22],
  stoop: [0.173, 0.097, 0.437, 0.146],
  nod: [0.023, 0, 0.06, 0.168],
  crouch: [0.439, 0.187, 0.284, 0.064],
};
const poses = {
  padCheck: [...pair([0.18, 1.69, 0.65], [0.42, 1.87, 0.73]), 0.018, 0.054, 0.073, 0, 0],
  hang: [...pair([1.03, 2.97, -0.26]), 0, 0, 0, 0, 0],
  wave: [...pair([0.995, 2.49, 0.46], low), 0, 0.055, 0, -0.019, 0],
  idle: [...pair(low), 0, 0, 0, 0, 0],
  talk: [...pair([0.77, 1.78, 0.69], low), 0.025, 0.042, 0, 0.036, 0],
  lift: [...pair([1.28, 2.697, 0.317]), -0.036, 0, -0.055, 0, 0.052],
  lower: [...pair([1.045, 1.574, 0.635]), 0.05, 0, 0.059, 0, 0.123],
  inspectHand: [...pair([0.43, 2.05, 0.84], [0.23, 1.515, 0.694]), 0.08, -0.111, 0.104, 0.07, 0.034],
  reachR: [...pair(reach, low), 0.028, -0.045, 0, 0.067, 0],
  reachL: [...pair(low, reach), 0.028, 0.045, 0, -0.067, 0],
  presentR: [...pair(show, low), 0.04, -0.051, 0, 0.04, 0],
  presentL: [...pair(low, show), 0.04, 0.051, 0, -0.04, 0],
  recoil: [...pair([0.802, 2.197, 0.614], [0.384, 1.988, 0.636]), -0.133, 0.101, -0.075, 0.134, 0.111],
  shy: [...pair([0.64, 2.34, 0.635], [0.102, 1.417, 0.597]), 0.05, -0.102, 0.093, -0.118, 0.066],
  cheer: [...pair([1.103, 2.766, 0.23]), -0.046, 0, -0.063, 0, 0],
  flex: [...pair([1.024, 2.328, 0.328]), -0.028, 0, -0.038, 0, 0],
  pointDown: [...pair(low, [0.971, 1.022, 0.51]), 0.046, 0.051, 0.054, -0.04, 0],
  clasp: [...pair([0.114, 1.822, 0.592]), 0.012, 0.066, 0.04, 0, 0.015],
};

const SIZE = 1.36;
export function expandActs(acts, handMotion = false) {
  return acts
    .flatMap((a) => {
      if (!a.gesture) return [a];
      const length = a.dur ?? 1;
      return library.gestures[a.gesture].map(({ at, span, ...beat }) => ({
        ...beat,
        ...(handMotion && beat.pose === 'idle' && beat.wristR === 0 ? { wristR: undefined } : {}),
        id: a.id,
        t: a.t + length * at,
        dur: length * span,
      }));
    })
    .sort((a, b) => a.t - b.t);
}

// Reference the root and calibrated eye height, never the previous frame's
// head transform. Mutual gaze therefore does not depend on iteration order.
function direction(from, to) {
  const point = from.worldToLocal(to.localToWorld(new Vector3(0, 2.74, 0)));
  const x = Math.atan2(point.x, Math.max(0.01, point.z));
  return [
    Math.max(-1, Math.min(1, x * 0.783)),
    Math.max(-1, Math.min(1, ((point.y - 2.74) * 1.62) / Math.max(1, Math.hypot(point.x, point.z)))),
  ];
}
export function director(H, film, env) {
  const shop = paperShop(H);
  const cast = [];
  const byId = new Map();
  const transfer = exchanges(H, shop, film);
  const cuts = continuity(film);
  const acts = expandActs(film.acts || [], film.handMotion);
  function build(p, seed) {
    const node = new Group();
    const rig = actor(shop, { ...p, seed, articulated: film.cinematic === true });
    node.add(rig);
    // Track the actual moving joint, even through a cut or a change of posture.
    const { head, limbs } = rig.userData.actor;
    node.userData.cameraId = 'feet:' + p.id;
    head.userData.cameraId = 'face:' + p.id;
    limbs[0].hand.userData.cameraId = 'handL:' + p.id;
    limbs[1].hand.userData.cameraId = 'handR:' + p.id;
    const size = SIZE * (library.profiles[p.profile]?.size ?? 1);
    rig.scale.setScalar(size);
    const cues = acts.filter((a) => a.id === p.id);
    byId.set(p.id, rig);
    const strides = (film.moves || []).filter(
      (m) => m.id === p.id && ['walk', 'run', 'tiptoe'].includes(m.style)
    );
    const releases = film.props.filter((item) => item.grasp?.by === p.id).map((item) => item.grasp);
    cast.push({ rig, p, cues, strides, releases });
    return { node, height: (4.8 * size) / SIZE };
  }
  let interactions, grasp;
  function update(t, walks, pieces, handles) {
    grasp ??= grasping(film, handles);
    interactions ??= handling(film, pieces);
    const pivots = new Map();
    const states = new Map();
    const shot = film.shots.findLast((s) => s.start <= t);
    const featured = shot?.cast;
    for (const { p, rig, cues } of cast) {
      // A suspended actor can lift their body while both hands stay on the bar.
      let rise = 0;
      for (const a of cues) {
        if (a.t > t) break;
        if (a.rise !== undefined) rise = mix(rise, a.rise, ease(t - a.t, 0, a.dur ?? 0.28));
      }
      rig.position.y = rise * rig.scale.y;
      const m = walks.get(p.id);
      rig.visible = !featured || featured.includes(p.id);
      // Turn around planted feet. Angles are relative to the original placement.
      rig.rotation.y = 0;
      for (const cue of cues) {
        if (cue.t > t) break;
        if (cue.turn === undefined) continue;
        const angle = cue.turn - rig.rotation.y;
        const u = ease(t - cue.t, 0, cue.dur ?? 0.48);
        rig.rotation.y += angle * u;
        if (u < 1) pivots.set(p.id, { angle, u });
      }
      if (m?.style === 'run') {
        const facing = Math.atan2(m.x, m.z) - (p.yaw || 0) - rig.rotation.y;
        const heading = Math.atan2(Math.sin(facing), Math.cos(facing));
        rig.rotation.y += heading * ease(m.u, 0, 0.16) * (1 - ease(m.u, 0.73, 1));
      }
    }
    const frame = t * 30;
    const volume = (i) => env?.[i] ?? 0;
    const level = (i) => 0.2 * volume(i - 1) + 0.6 * volume(i) + 0.2 * volume(i + 1);
    const i = Math.floor(frame),
      voice = mix(level(i), level(i + 1), frame - i);
    for (const { rig, p, cues, strides, releases } of cast) {
      let pose = poses[p.pose || 'idle'],
        look = p.lookAt ? direction(rig, byId.get(p.lookAt)) : p.look || [0, 0],
        facing = look,
        mood = moods[p.mood || 'happy'];
      let posture = postures[p.posture || 'stand'];
      const gripShape = (value) => (Array.isArray(value) ? value : library.grips[value]);
      const grips = ['L', 'R'].map((k) =>
        gripShape(p['grip' + k] || (p['hold' + k] === 'dumbbell' ? 'wrap' : 'relax'))
      );
      const palms = [p.palmL ?? 0, p.palmR ?? 0];
      const wrists = [p.wristL ?? 2.84, p.wristR ?? -2.84];
      let press = 0;
      let glove = p.gloves,
        left = p.holdL,
        right = p.holdR,
        speaking = p.talk !== false,
        blink = 0;
      for (const a of cues) {
        const dt = t - a.t;
        if (dt < 0) break;
        const d = a.dur ?? 0.28,
          u = ease(dt, 0, d);
        // Lead the turn with the eyes. A change to gaze or mood alone must
        // never unwind an earlier gesture or release a held object.
        if (a.press !== undefined) press = mix(press, a.press, u);
        if (a.posture) posture = blend(posture, postures[a.posture], u);
        for (const [j, side] of ['L', 'R'].entries()) {
          const grip = a['grip' + side],
            roll = a['wrist' + side];
          const yaw = a['palm' + side];
          if (yaw !== undefined) palms[j] = mix(palms[j], yaw, u);
          if (grip) grips[j] = blend(grips[j], gripShape(grip), u);
          if (roll !== undefined) wrists[j] = mix(wrists[j], roll, u);
        }
        if (a.look || a.lookAt) {
          const target = a.lookAt ? direction(rig, byId.get(a.lookAt)) : a.look;
          look = blend(look, target, ease(dt, 0, Math.min(0.118, d)));
          facing = blend(facing, target, ease(dt, 0.059, d + 0.076));
        }
        if (a.mood) mood = blend(mood, moods[a.mood], ease(dt, 0, d * 0.78));
        if (a.blink) blink = Math.max(blink, ease(dt, 0, 0.054) - ease(dt, 0.067, 0.159));
        if (a.pose || a.handL || a.handR) {
          const target = [...(a.pose ? poses[a.pose] : pose)];
          if (a.handL) target.splice(0, 3, ...a.handL);
          if (a.handR) target.splice(3, 3, ...a.handR);
          pose = blend(pose, target, film.inertia ? gestureTime(a, dt, u) : u);
        }
        if (a.talk !== undefined) speaking = a.talk;
        if (u >= 0.5) {
          glove = a.gloves ?? glove;
          left = a.holdL ?? left;
          right = a.holdR ?? right;
        }
      }
      const [lean, tilt, nod, shift, dip] = pose.slice(6);
      const volume = speaking ? voice : 0;
      const hands = [pose.slice(0, 3), pose.slice(3, 6)];
      if (rig.position.y) {
        for (const hand of hands) hand[1] -= rig.position.y / rig.scale.y;
      }
      const gear = [left, right].map((k) => k || (glove ? 'glove' : 'none'));
      const move = walks.get(p.id);
      let walk = null;
      if (move) {
        const yaw = (p.yaw || 0) + rig.rotation.y,
          scale = rig.scale.x * (p.scale || 1);
        const dx = (move.x * Math.cos(yaw) - move.z * Math.sin(yaw)) / scale;
        const dz = (move.x * Math.sin(yaw) + move.z * Math.cos(yaw)) / scale;
        walk = {
          dx,
          dz,
          u: move.u,
          style: move.style,
          leading: move.x > 0 ? 1 : 0,
          steps: Math.max(
            2,
            move.steps || 0,
            Math.ceil(Math.hypot(dx, dz) / (move.style === 'tiptoe' ? 0.46 : 0.8))
          ),
          carry: gear.includes('dumbbell'),
        };
      }
      const tracks = film.handMotion && p.pose !== 'padCheck'
        ? gear.map((item,i)=>item === 'none' ? handTrack(p,cues,t,i) : null) : null;
      tracks?.forEach((track,i)=>{if(track) grips[i]=track.grip;});
      const motion = {
        tracks,
        hands,
        pivot: pivots.get(p.id),
        press,
        grips,
        wrists,
        palms,
        backdrop: posture,
        mood,
        look,
        pan: facing[0] * 0.35,
        lean,
        tilt,
        nod: nod + (look[1] - facing[1]) * 0.179,
        shift,
        dip,
        gear,
        gloves: glove,
        voice: volume,
        blink,
        walk,
      };
      nuance(t, p, cues, motion);
      if (film.advancedMotion) weightTransfer(t, strides, motion);
      if (film.cinematic) perform(t, p, cues, motion, (id) => direction(rig, byId.get(id)));
      if (film.inertia) inertia(t, cues, releases, motion);
      states.set(p.id, { rig, motion });
    }
    cuts.apply(t, shot, states);
    transfer(t, states, handles);
    interactions.reach(t, states);
    grasp.reach(t, states);
    for (const { rig, motion } of states.values()) rig.userData.actor.play(t, motion);
    interactions.attach(t, states);
    grasp.attach(t, states);
    return states;
  }
  return { build, update, prime: cuts.prime };
}
