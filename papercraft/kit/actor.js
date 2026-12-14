import { Group, Matrix4, Vector3 } from 'three';
import { expression, ease, mix } from './expression.js';
import { cream, gold, ink, red, trim } from './world/stock.js';
import { identity, outfit, hairLayers } from './identity.js';
import { fingers } from './hands.js';

const V = (x, y, z) => new Vector3(x, y, z);
const down = V(0, -1, 0);
const sides = [-1, 1];

// Two equal rigid links. The pole projects onto the joint's circle of
// possible positions. Clamp unreachable targets instead of stretching the arm.
function bend(a, b, pole, length) {
  const axis = b.clone().sub(a);
  const d = Math.min(axis.length(), 2 * length - 0.0001);
  axis.normalize();
  b.copy(a).addScaledVector(axis, d);
  pole.addScaledVector(axis, -pole.dot(axis)).normalize();
  return a
    .clone()
    .lerp(b, 0.5)
    .addScaledVector(pole, Math.sqrt(length * length - (d * d) / 4));
}
// The shirt in torso space spans x ±0.51, y 0.97–2.06 and z ±0.263. A wrist
// target inside it (arms folded, an item held to the chest) moves to the
// nearer face plus the palm's thickness, so the hand rests on the shirt
// instead of sinking into the body.
const _inverse = new Matrix4(),
  _local = new Vector3();
const SHIRT = { x: 0.6, low: 0.9, high: 2.12, face: 0.263 + 0.13 };
function keepOutside(wrist, torso) {
  const q = _local.copy(wrist).applyMatrix4(_inverse.copy(torso.matrix).invert());
  if (Math.abs(q.x) > SHIRT.x || q.y < SHIRT.low || q.y > SHIRT.high) return false;
  if (Math.abs(q.z) >= SHIRT.face) return false;
  q.z = q.z > -0.1 ? SHIRT.face : -SHIRT.face;
  wrist.copy(q.applyMatrix4(torso.matrix));
  return true;
}
// True when the forearm from the elbow to the wrist passes through the shirt
// (the forearm is 0.21 across, so the shirt is grown by half of that).
function forearmInside(joint, wrist, torso) {
  _inverse.copy(torso.matrix).invert();
  for (const f of [0.3, 0.5, 0.7, 0.9]) {
    const q = _local.copy(joint).lerp(wrist, f).applyMatrix4(_inverse);
    if (Math.abs(q.x) < 0.51 + 0.11 && q.y > 0.97 && q.y < 2.06 && Math.abs(q.z) < 0.263 + 0.11) return true;
  }
  return false;
}

function link(node, from, to) {
  node.position.copy(from);
  node.quaternion.setFromUnitVectors(down, to.clone().sub(from).normalize());
}

function portrait(shop, parent, p) {
  const girl = p.type === 'girl',
    skin = p.skin;
  const hair = p.hair || (girl ? '#5b3233' : '#382632');
  const h = shop.batch(parent, 'head', 0, 2.61, 0);
  h.oval(hair, 0, 0.09, -0.12, 0.848, 0.849, 0.65);
  for (const s of sides) {
    h.oval(skin, 0.71 * s, -0.065, 0.05, 0.137, 0.17, 0.32);
    h.oval('#e08973', 0.728 * s, -0.062, 0.223, 0.072, 0.093, 0.05);
    if (girl) h.oval(gold, 0.738 * s, -0.224, 0.24, 0.055, 0.058, 0.07);
  }
  h.oval(skin, 0, 0, 0.1, 0.765, 0.717, 0.55, 0, 0, 0, 44);
  hairLayers(h, p, hair);
  const node = h.finish();
  return [node, expression(node, p.seed, p)];
}

function limb(shop, parent, s, p) {
  const sport = p.outfit === 'gymer',
    skin = p.skin,
    pants = p.pants || ink;
  const shoe = sport ? red : p.type === 'girl' ? '#963f32' : '#3c4f65';
  const thigh = shop.batch(parent, 'thigh', 0, 0, 0),
    shin = shop.batch(parent, 'shin', 0, 0, 0);
  thigh.box(pants, 0, -0.26, 0, 0.31, 0.59, 0.315);
  thigh.oval(pants, 0, -0.52, 0, 0.15, 0.141, 0.318);
  shin.box(sport ? skin : pants, 0, -0.28, 0, 0.274, 0.536, 0.284);
  const foot = shop.batch(parent, 'shoe', 0, 0, 0);
  foot.box(shoe, 0, -0.04, 0.055, 0.354, 0.224, 0.473);
  foot.oval(shoe, 0, -0.065, 0.255, 0.177, 0.107, 0.185);
  foot.box(cream, 0, -0.145, 0.083, 0.365, 0.07, 0.566);
  foot.box(cream, 0, 0.061, 0.186, 0.224, 0.032, 0.049);
  const sleeve = shop.batch(parent, 'sleeve', 0, 0, 0);
  sleeve.box(p.outfit === 'varsity' ? cream : p.color, 0, -0.184, 0, 0.299, 0.409, 0.323);
  sleeve.oval(p.color, 0, 0, 0, 0.151, 0.15, 0.326);
  sleeve.oval(gold, 0, 0, 0.173, 0.064, 0.064, 0.031);
  sleeve.box(cream, 0, -0.369, 0, 0.312, 0.057, 0.34);
  sleeve.box(skin, 0, -0.493, 0, 0.219, 0.205, 0.225);
  sleeve.oval(skin, 0, -0.59, 0, 0.11, 0.112, 0.23);
  const fore = shop.batch(parent, 'forearm', 0, 0, 0);
  fore.box(skin, 0, -0.287, 0, 0.209, 0.589, 0.217);
  if (sport) {
    fore.box(ink, 0, -0.389, 0, 0.229, 0.169, 0.236);
    fore.box(red, 0, -0.387, 0, 0.231, 0.05, 0.24);
  }
  const hand = shop.batch(parent, 'palm', 0, 0, 0);
  hand.oval(skin, 0, 0, 0, 0.162, 0.139, 0.162);
  const digits = fingers(shop, hand.root, s, p);
  const glove = shop.batch(hand.root, 'glove', 0, 0, 0);
  glove.oval(ink, 0, 0.034, 0.038, 0.18, 0.127, 0.229);
  glove.box(red, 0, 0.061, 0.157, 0.288, 0.046, 0.03);
  if (p.pose === 'padCheck' && s > 0) {
    // Raised stitched pad on the palm. The face of the pad is at z=.205.
    glove.oval('#141e27', 0, 0.037, 0.173, 0.168, 0.107, 0.048);
    for (let row = -2; row <= 2; row++)
      for (let j = -4; j <= 4; j++) {
        if ((j * 0.21) ** 2 + (row * 0.38) ** 2 > 0.85) continue;
        glove.oval('#485361', j * 0.032, 0.036 + row * 0.034, 0.2, 0.012, 0.011, 0.01, 0, 0, 0, 6);
      }
    for (let j = 0; j < 22; j++) {
      const a = (j * Math.PI) / 11;
      glove.box(
        '#d8835b',
        0.155 * Math.cos(a),
        0.036 + 0.095 * Math.sin(a),
        0.198,
        0.017,
        0.005,
        0.006,
        0,
        0,
        a + 1.57
      );
    }
  }
  const padding = shop.batch(hand.root, 'padded-grip', 0, 0, 0);
  padding.oval(ink, 0, 0.107, 0.091, 0.186, 0.092, 0.148);
  padding.box(red, 0, 0.175, 0.169, 0.262, 0.019, 0.014);
  padding.oval(ink, 0, -0.079, 0.05, 0.174, 0.106, 0.149);
  padding.box(red, 0, -0.133, 0.126, 0.272, 0.019, 0.016);
  const callus = shop.batch(hand.root, 'callus', 0, 0, 0);
  for (const j of [-1, 0, 1]) {
    callus.oval('#b26836', j * 0.079, 0.023, 0.088, 0.038, 0.043, 0.018);
    callus.oval('#e9a757', j * 0.079, 0.031, 0.101, 0.029, 0.031, 0.012);
  }
  const weight = shop.batch(parent, 'dumbbell', 0, 0, -0.066);
  weight.box('#98abac', 0, 0, 0, 0.816, 0.103, 0.159);
  for (const end of sides) {
    weight.box(ink, end * 0.363, 0, 0, 0.164, 0.459, 0.44);
    weight.box(red, end * 0.363, 0, 0, 0.052, 0.464, 0.443);
  }
  return {
    s,
    thigh: thigh.finish(),
    shin: shin.finish(),
    foot: foot.finish(),
    sleeve: sleeve.finish(),
    fore: fore.finish(),
    ...digits,
    hand: hand.finish(),
    glove: glove.finish(),
    padding: padding.finish(),
    callus: callus.finish(),
    weight: weight.finish(),
  };
}

export function actor(shop, options) {
  const p = identity({
    ...options,
    color:
      options.color ||
      (options.role === 'gymer'
        ? ink
        : options.role === 'doctor'
          ? cream
          : options.type === 'girl'
            ? red
            : trim),
  });
  const skin = p.skin;
  const root = new Group();
  root.name = 'actor-' + p.id;
  const body = shop.batch(root, 'shirt', 0, 0, 0);
  body.sheet(
    p.color,
    0,
    0,
    0,
    [
      [-0.51, 0.97],
      [0.51, 0.97],
      [0.483, 1.91],
      [0.35, 2.056],
      [-0.35, 2.056],
      [-0.483, 1.91],
    ],
    0.526
  );
  // The belt rotates around the hip line independently of the ribs.
  const belt = p.articulated ? shop.batch(root, 'pelvis', 0, 0, 0) : null;
  (belt ?? body).box(p.pants || ink, 0, belt ? 0 : 1.054, 0, 0.998, 0.205, 0.537);
  const pelvis = belt?.finish();
  if (pelvis) pelvis.scale.x = p.width;
  body.box(skin, 0, 2, 0, 0.37, 0.38, 0.375);
  if (p.outfit === 'gymer') {
    body.box(red, 0, 1.61, 0.27, 0.981, 0.173, 0.034);
    body.box(cream, 0, 1.49, 0.27, 0.98, 0.036, 0.034);
  } else {
    for (const s of sides)
      body.sheet(
        cream,
        0,
        0,
        0.28,
        [
          [0, 1.86],
          [0.226 * s, 1.715],
          [0.337 * s, 2.023],
          [0.15 * s, 2.04],
        ],
        0.04
      );
    for (const y of [1.37, 1.56, 1.75]) body.oval(gold, 0, y, 0.286, 0.028, 0.028, 0.033);
    // A red cross reads as a medical claim on TikTok: keep it for an explicit doctor role only.
    if (p.outfit === 'coat' && p.role === 'doctor') {
      body.box(red, 0.29, 1.57, 0.285, 0.204, 0.058, 0.048);
      body.box(red, 0.29, 1.57, 0.285, 0.059, 0.202, 0.047);
    }
  }
  outfit(body, p);
  const torso = body.finish();
  torso.scale.x = p.width;
  const [head, paint] = portrait(shop, torso, p);
  head.scale.set(p.head / p.width, p.head, p.head);
  const limbs = sides.map((s) => limb(shop, root, s, p));
  const rest = [
    [-0.66, 0.97, 0.24],
    [0.66, 0.97, 0.24],
  ];
  // Walk in actor coordinates. A support shoe stays at the same position
  // on the floor until the other shoe lands, including the closing step.
  function play(
    t,
    {
      look = [0, 0],
      mood = 'happy',
      lean = 0,
      tilt = 0,
      nod = 0,
      turn = 0,
      pan = look[0] * 0.324,
      shift = 0,
      hands = rest,
      press = 0,
      gear = [],
      gloves = false,
      grips = [],
      wrists = [],
      palms = [],
      touch = [],
      backdrop = [0, 0, 0, 0],
      walk = null,
      pivot = null,
      spine = null,
      voice = 0,
      blink = 0,
      dip = 0,
    } = {}
  ) {
    const breath = Math.sin(t * 3.32 + p.seed) * 0.015;
    const cycle = walk ? walk.u * walk.steps : 0;
    const index = Math.floor(cycle),
      f = cycle - index,
      swing = Math.sin(Math.PI * f);
    const wave = Math.sin(Math.PI * cycle);
    const weighted = walk?.weighted;
    const side = walk?.leading ? 1 : -1;
    const stance = weighted ? -side * wave : wave;
    const counter = weighted
      ? side * Math.cos(cycle * Math.PI) * ease(cycle, 0, 0.5) * ease(walk.steps - cycle, 0, 0.5)
      : wave;
    const [drop, back, bendForward, chin] = backdrop;
    const run =
      walk?.style === 'run' ? (walk.loop ? 1 : ease(cycle, 0, 0.65) * ease(walk.steps - cycle, 0, 0.65)) : 0;
    const careful = walk?.style === 'tiptoe';
    const flight = run * Math.max(0, Math.cos(2 * Math.PI * f)) ** 2;
    lean += bendForward + 0.149 * run;
    torso.position.set(
      shift + (careful ? 0.023 : weighted ? 0.071 : 0.043) * stance,
      0.138 +
        breath -
        dip -
        drop -
        (careful ? 0.018 : 0.059) *
          (weighted
            ? Math.cos(Math.PI * (f - 0.1)) ** 2 * ease(cycle, 0, 0.4) * ease(walk.steps - cycle, 0, 0.4)
            : swing * swing) +
        0.096 * flight,
      -lean - back
    );
    torso.rotation.set(lean, turn - 0.055 * counter, -shift * 0.28 - (weighted ? 0.026 * stance : 0));
    if (pelvis) {
      const hinge = V(0, 1.054, 0);
      const origin = hinge.clone().applyQuaternion(torso.quaternion).add(torso.position);
      pelvis.position.copy(origin);
      pelvis.rotation.set(lean * 0.56, spine?.hips ?? 0, shift * 0.16);
      pelvis.updateMatrix();
      if (spine) {
        torso.rotation.x += spine.bend;
        torso.rotation.y += spine.yaw;
        torso.rotation.z += spine.roll;
        torso.position.copy(origin).sub(hinge.applyQuaternion(torso.quaternion));
        torso.position.y += spine.lift;
      }
    }
    head.rotation.set(
      chin + nod - look[1] * 0.179 + voice * 0.032,
      pan,
      tilt + 0.018 * Math.sin(t * 2.01 + p.seed),
      'YXZ'
    );
    head.position.z = 0.14 * nod;
    paint(t, mood, look, voice, blink);
    torso.updateMatrix();
    if (p.pose === 'padCheck') {
      // Solve from the real fingertip back to the wrist. The left index
      // reaches the right glove before it can compress the padded insert.
      const left = limbs[0],
        right = limbs[1];
      const compression = ease(press, 0.68, 1);
      right.glove.scale.z = 1 - 0.21 * compression;
      left.flex('point', -Math.PI / 2);
      const tip = left.joints[1][1];
      const offset = left.hand
        .worldToLocal(tip.localToWorld(V(0, 0.091, 0)))
        .applyAxisAngle(V(0, 0, 1), -Math.PI / 2)
        .applyAxisAngle(V(0, 1, 0), 0.32);
      const travel = 1 - ease(press, 0, 0.68);
      const target = V(...hands[1]).add(V(-0.21 * travel, 0.036, 0.205 * right.glove.scale.z + 0.105 * travel));
      hands[0] = target.sub(offset).toArray();
      wrists[0] = -Math.PI / 2;
      wrists[1] = 0;
      grips[0] = 'point';
      grips[1] = 'open';
      palms[0] = 0.32;
      gear[0] = 'none';
      palms[1] = 0;
    }
    limbs.forEach(({ s, thigh, shin, foot, sleeve, fore, hand, weight, glove, padding, callus, flex }, i) => {
      const hip = pelvis
        ? V(s * 0.241, 0.005, 0).applyMatrix4(pelvis.matrix)
        : V(s * 0.241, 1.059, 0).applyMatrix4(torso.matrix);
      const ankle = V(s * 0.241, 0.18, 0);
      const leading = walk?.leading ?? (walk?.dx > 0 ? 1 : 0);
      const moving = walk && cycle < walk.steps && (index + leading) % 2 === i;
      if (walk) {
        // The final two landings straddle the destination. Both shoes
        // must be at rest when the next shot is sampled without walk data.
        const station = (n) => (walk.loop ? n + 1.5 : n < 0 ? 0 : n >= walk.steps - 2 ? walk.steps : n + 1.5);
        const support = moving ? mix(station(index - 2), station(index), ease(f, 0, 1)) : station(index - 1);
        const offset = (support - cycle) / walk.steps;
        ankle.x += offset * walk.dx;
        ankle.z += offset * walk.dz;
        if (moving) ankle.y += (0.173 + run * 0.154 - (careful ? 0.069 : 0)) * swing * swing;
        ankle.y += 0.096 * flight;
        if (moving && run) ankle.z -= 0.153 * run * swing * swing;
      }
      // During a turn, pivot one shoe at a time around the stance centre.
      foot.rotation.y = 0;
      if (pivot) {
        const first = pivot.angle > 0 ? 1 : 0;
        const part = Math.min(1, Math.max(0, pivot.u * 2 - (i === first ? 0 : 1)));
        const delta = pivot.angle * (ease(part, 0, 1) - pivot.u);
        ankle.applyAxisAngle(V(0, 1, 0), delta);
        ankle.y += 0.101 * Math.sin(Math.PI * part) ** 2 * Math.min(1, Math.abs(pivot.angle) * 2);
        foot.rotation.y = delta;
      }
      const toe = careful ? 0.19 * ease(cycle, 0, 1) * ease(walk.steps - cycle, 0, 1) : 0;
      ankle.y += 0.326 * Math.sin(toe);
      // Keep the foot planted. Let the hip travel inside the trousers
      // as the leg extends to its full length on a long stride.
      if (hip.distanceTo(ankle) > 1.058) hip.sub(ankle).setLength(1.058).add(ankle);
      const knee = bend(hip, ankle, V(s * 0.22, 0, 1), 0.53);
      link(thigh, hip, knee);
      link(shin, knee, ankle);
      foot.position.copy(ankle);
      foot.rotation.x = moving ? (0.195 + 0.158 * run) * Math.sin(f * Math.PI * 2) * swing : 0;
      foot.rotation.x += toe;
      const shoulder = V(s * 0.512, 1.885, 0).applyMatrix4(torso.matrix);
      const wrist = V(...hands[i]);
      wrist.y -= drop;
      wrist.z += bendForward * 0.65 - back * 0.52;
      if (walk && !walk.carry && walk.lock !== i && !walk.locks?.has(i)) {
        wrist.z += s * 0.26 * counter + run * (0.253 + s * 0.169 * counter);
        wrist.y += run * (0.5 + s * 0.19 * wave);
      }
      // A palm on an item or another hand (touch) keeps its exact target;
      // only the elbow may move then.
      const touching = (touch[i] ?? 0) > 0.001;
      const held = !touching && keepOutside(wrist, torso);
      // With the wrist in front of the chest, swing the elbow out to the side so the forearm clears the shirt.
      let joint = bend(shoulder, wrist, held ? V(s * 1.1, -1, -0.1) : V(s * 0.69, -1, -0.7), 0.59);
      // A forearm that still cuts through the body takes the outward elbow,
      // and if that is not enough the wrist comes forward off the shirt.
      if (forearmInside(joint, wrist, torso)) {
        const poles = [V(s, -0.7, 0.6), V(s * 1.1, -1, -0.1)];
        const tries = poles.map(pole => bend(shoulder, wrist, pole, 0.59));
        const clear = tries.find(j => !forearmInside(j, wrist, torso));
        if (clear) joint = clear;
        else if (!touching) {
          // A near-straight arm across the belly: bring the wrist forward and
          // towards its own side a little at a time until the forearm clears.
          const q = _local.copy(wrist).applyMatrix4(_inverse).clone();
          q.z = Math.max(q.z, SHIRT.face);
          for (let k = 0; k < 8; k++) {
            wrist.copy(q).applyMatrix4(torso.matrix);
            joint = bend(shoulder, wrist, V(s, -0.7, 0.6), 0.59);
            if (!forearmInside(joint, wrist, torso)) break;
            q.z += 0.06;
            q.x += (s * 0.7 - q.x) * 0.2;
          }
        }
      }
      link(sleeve, shoulder, joint);
      link(fore, joint, wrist);
      hand.position.copy(wrist);
      weight.position.copy(wrist);
      const lifting = gloves && gear[i] === 'dumbbell';
      weight.position.z += lifting ? 0.134 : -0.04;
      padding.visible = lifting;
      glove.position.set(0, lifting ? -0.036 : 0, lifting ? -0.046 : 0);
      flex(grips[i] ?? (gear[i] === 'dumbbell' ? 'wrap' : 'relax'), wrists[i] ?? -s * 2.76, lifting);
      hand.rotation.order = 'YXZ';
      hand.rotation.y = palms[i] ?? 0;
      glove.visible = gear[i] === 'glove' || (gloves && gear[i] === 'dumbbell');
      weight.visible = gear[i] === 'dumbbell';
      callus.visible = gear[i] === 'callus';
    });
  }
  root.userData.actor = { play, limbs, head, profile: p.profile, torso, pelvis };
  return root;
}
