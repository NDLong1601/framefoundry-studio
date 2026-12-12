import { Vector3 } from 'three';
import { library } from '../identity.js';
import { actor } from '../actor.js';
import { blend, ease, mix, moods } from '../expression.js';
import { cream, red, trim, gold } from './stock.js';

const grip = (w) => blend(library.grips.relax, library.grips.wrap, w);

function cast(shop, parent, id, type, color, seed, profile) {
  const node = actor(shop, { id, type, color, seed, profile });
  parent.add(node);
  node.userData.cameraId = id;
  node.position.y = 0.21;
  return node;
}

// Points on the near and far rails are in basket space. Convert to the
// performer's own coordinates after the turn, before solving either elbow.
function localGrip(node, object, x, y, z) {
  return new Vector3(x, y, z)
    .applyEuler(object.rotation)
    .add(object.position)
    .sub(node.position)
    .applyAxisAngle(new Vector3(0, 1, 0), -node.rotation.y)
    .toArray();
}

export function playMarket(shop, parent, animate, progress) {
  const seller = cast(shop, parent, 'market:seller', 'boy', trim, 91, 'ong-tu');
  const buyer = cast(shop, parent, 'market:buyer', 'girl', '#d05b4e', 31, 'mai');
  const b = shop.batch(parent, 'fruit-basket', 0, 0, 0);
  b.box('#914327', 0, 0, 0, 1.18, 0.444, 0.758);
  for (const y of [-0.168, 0, 0.168]) b.box('#d58742', 0, y, 0, 1.218, 0.121, 0.78);
  for (const x of [-0.492, 0.492]) b.box('#efb864', x, 0, 0, 0.084, 0.499, 0.797);
  for (const s of [-1, 1]) b.box('#713825', s * 0.643, 0, 0, 0.101, 0.115, 0.885);
  for (const j of [-1, 0, 1]) {
    b.oval(j ? red : gold, j * 0.358, 0.278, 0, 0.206, 0.215, 0.393);
    b.oval('#478352', j * 0.358 + 0.045, 0.493, 0, 0.115, 0.052, 0.11, 0, 0, 0.49);
  }
  const basket = b.finish();
  basket.userData.cameraId = 'market:item';
  animate((t, shot) => {
    const u = progress(t, shot),
      approach = ease(u, 0, 0.307),
      offer = ease(u, 0.25, 0.469);
    const receive = ease(u, 0.312, 0.465),
      release = ease(u, 0.519, 0.676);
    const take = ease(u, 0.546, 0.736),
      turn = ease(u, 0.682, 0.843),
      leave = ease(u, 0.843, 1);
    const nod = Math.sin(Math.PI * ease(u, 0.574, 0.726));
    seller.position.set(-1.45, 0.21, 1.618);
    buyer.position.set(1.45 + 3.15 * (1 - approach) + 1.65 * leave, 0.21, 1.618 + 0.735 * leave);
    seller.rotation.y = 1.14;
    buyer.rotation.y = -1.14 + 2.157 * turn;
    const yaw = buyer.rotation.y;
    const heldX = buyer.position.x + 1.125 * Math.sin(yaw);
    const heldZ = buyer.position.z + 1.125 * Math.cos(yaw);
    basket.position.set(
      mix(-0.431 * (1 - offer), heldX, take),
      1.798 +
        0.124 * Math.sin(offer * Math.PI) -
        0.151 * take -
        0.067 * nod +
        0.026 * Math.sin(leave * 4 * Math.PI),
      mix(1.899, heldZ, take)
    );
    basket.rotation.y = (yaw + Math.PI / 2) * take;
    const rest = (s) => [s * 0.657, 1.013, 0.169];
    const hands = (node, sign, w) =>
      [-1, 1].map((s) => blend(rest(s), localGrip(node, basket, sign * 0.646, 0, s * sign * 0.358), w));
    const watch = ease(u, 0.2, 0.382) - ease(u, 0.501, 0.612);
    seller.userData.actor.play(t, {
      look: [0.596, -0.896 * watch],
      hands: hands(seller, -1, 1 - release),
      grips: [grip(1 - release), grip(1 - release)],
      wrists: [1.61 + release, -1.61 - release],
      pan: -0.394,
      tilt: -0.058,
      lean: 0.045 * offer * (1 - release),
      nod: 0.152 * Math.sin(Math.PI * ease(u, 0.171, 0.337)),
      mood: blend(moods.calm, moods.happy, offer),
    });
    const walk =
      approach < 1 ? { u: approach, dx: -3.15, dz: 0, steps: 5 } : { u: leave, dx: 1.65, dz: 0.735, steps: 3 };
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    buyer.userData.actor.play(t, {
      hands: hands(buyer, 1, receive),
      grips: [grip(receive), grip(receive)],
      wrists: [2.61 - receive, -2.61 + receive],
      pivot: { u: turn, angle: 2.157 },
      walk: { ...walk, dx: walk.dx * c - walk.dz * s, dz: walk.dx * s + walk.dz * c, carry: receive > 0 },
      pan: 0.397 - 0.679 * turn,
      look: [-0.662 + 0.9 * turn, -0.89 * watch],
      nod: 0.229 * nod,
      tilt: 0.079 * nod,
      dip: 0.072 * nod,
      lean: 0.046 * receive,
      blink: nod ** 9,
      mood: blend(moods.curious, moods.happy, ease(u, 0.49, 0.604)),
    });
  });
}

export function playCook(shop, parent, animate) {
  const cook = cast(shop, parent, 'kitchen:cook', 'girl', '#3c7875', 87, 'huong');
  cook.scale.setScalar(1.39);
  cook.position.set(-0.335, 0.21, -1.99);
  cook.rotation.y = -1.08;
  const b = shop.batch(parent, 'timber-ladle', 0, 0, 0);
  b.box('#955639', 0, 0.17, 0, 0.11, 1.88, 0.11, 0.74);
  b.oval('#955639', 0, -0.58, -0.66, 0.28, 0.33, 0.21);
  const ladle = b.finish();
  ladle.rotation.y = -0.62;
  animate((t, shot) => {
    const v = (t - shot.start) / (shot.end - shot.start);
    const notice = shot.crossRooms ? ease(v, 0.391, 0.491) - ease(v, 0.551, 0.656) : 0;
    const finish = shot.at === 'kitchen' && !shot.crossRooms ? ease(v, 0.54, 0.76) : 0;
    const phase = t * 3.74;
    ladle.position.set(-1.543 + 0.195 * Math.sin(phase), 3.61 + 0.071 * finish, -3.33 + 0.141 * Math.cos(phase));
    const hand = localGrip(cook, ladle, 0, 0.217, 0.043).map((x) => x / cook.scale.x);
    cook.userData.actor.play(t, {
      grips: ['wrap', 'relax'],
      wrists: [0.88, -2.73],
      hands: [hand, [0.659, 1.191, 0.31]],
      look: [0.18 + 0.72 * notice + 0.71 * finish, -0.682 + 0.676 * notice + 0.82 * finish],
      pan: 0.118 + 0.694 * notice + 0.552 * finish,
      nod: 0.061 + notice * 0.058 + 0.147 * Math.sin(finish * Math.PI),
      mood: blend(moods.calm, moods.happy, notice + finish),
    });
  });
}

export function playReader(shop, parent, animate, plots, shot) {
  const reader = cast(shop, parent, 'reader', 'girl', trim, 47, 'vy');
  const b = shop.batch(reader, 'book', 0, 0, 0);
  b.box(red, 0, 0, 0, 0.831, 1.026, 0.154);
  b.box(cream, 0, 0, 0.083, 0.697, 0.846, 0.047);
  b.oval(gold, 0, 0, 0.117, 0.253, 0.253, 0.055, 0, 0, 0, 8);
  b.oval(red, 0, 0, 0.15, 0.118, 0.118, 0.023, 0, 0, 0, 4);
  const book = b.finish();
  book.userData.cameraId = 'book';
  const f = shop.batch(book, 'book-cover', -0.407, 0, -0.083);
  f.box(red, 0.401, 0, 0, 0.82, 1.029, 0.065);
  f.box(cream, 0.401, 0, -0.038, 0.718, 0.902, 0.028);
  for (let j = -2; j <= 2; j++) f.box(trim, 0.401, j * 0.139, -0.061, 0.526, 0.033, 0.022);
  const flap = f.finish();
  const length = plots[2][1] - plots[0][1] - 1.4;
  const steps = Math.ceil(length / 0.899);
  animate((t) => {
    const a = shot.start,
      end = shot.end;
    const ramp = 0.085;
    const v = Math.max(0, Math.min(1, (t - a) / (end - a)));
    const edge = Math.min(v, 1 - v);
    const run = (edge < ramp ? (edge * edge) / (2 * ramp) : edge - ramp / 2) / (1 - ramp);
    const u = v < 0.5 ? run : 1 - run;
    const out = ease(t, a - 0.61, a),
      back = ease(t, end, end + 0.57);
    const yaw = 0.24 + 0.892 * out - 0.898 * back;
    const pivot = t < a ? { u: out, angle: 0.892 } : { u: back, angle: -0.898 };
    reader.position.x = plots[0][1] + length * u;
    reader.rotation.y = yaw;
    const open = ease(t, end + 0.017, end + 0.903),
      angle = 2.816 * open;
    const bob = 0.036 * Math.sin(Math.PI * u * steps) ** 2;
    const read = ease(t, end - 0.298, end + 0.29);
    book.position.set(
      0.375 * open,
      1.517 - bob - 0.054 * read + 0.255 * Math.sin(angle),
      0.553 + 0.211 * open + 0.34 * Math.sin(angle)
    );
    flap.rotation.y = angle;
    const left = book.position
      .clone()
      .add(flap.position)
      .add(new Vector3(0.646, -0.129, 0).applyEuler(flap.rotation));
    const right = book.position.clone().add(new Vector3(0.399, -0.099, 0.016));
    const grab = ease(t, end - 0.392, end + 0.015);
    const edgeGrip = book.position.clone().add(new Vector3(-0.397, -0.129, 0.016));
    const hands = [edgeGrip.lerp(left, grab).toArray(), right.toArray()];
    const glance = ease(v, 0.342, 0.427) - ease(v, 0.49, 0.589);
    reader.userData.actor.play(t, {
      hands,
      grips: [grip(1 - 0.56 * Math.sin(grab * Math.PI)), 'pinch'],
      wrists: [1.43, -1.48],
      look: [0.788 - 1.331 * glance - 1.211 * read, -0.86 * read + 0.37 * glance],
      pan: -0.437 * ease(t, a - 0.443, a + 0.106) * (1 - read) - 0.453 * glance,
      lean: 0.029 * read,
      nod: 0.118 * read,
      tilt: -0.081 * glance + 0.075 * open,
      pivot,
      walk: { steps, u, dx: length * Math.cos(yaw), dz: length * Math.sin(yaw), carry: true },
      mood: blend(blend(moods.calm, moods.curious, glance), moods.happy, open),
    });
  });
}

// Exchange across a counter. The clerk slides the parcel along the worktop,
// where it can wait independently of either person's reach.
export function playShop(shop, parent, animate, kind, progress) {
  const pharmacy = kind === 'pharmacy';
  const clerk = cast(
    shop,
    parent,
    kind + (pharmacy ? ':medic' : ':seller'),
    'boy',
    pharmacy ? cream : trim,
    203,
    pharmacy ? 'khoa' : 'ong-tu'
  );
  const buyer = cast(shop, parent, kind + ':buyer', 'girl', '#cd564f', 307, 'mai');
  clerk.scale.setScalar(1.26);
  buyer.scale.setScalar(1.22);
  clerk.position.set(-1.81, 0.21, -2.436);
  clerk.rotation.y = -0.128;
  const box = shop.batch(parent, 'paper-parcel', 0, 0, 0);
  box.box(cream, 0, 0, 0, 0.804, 0.577, 0.571);
  box.box(trim, 0, -0.17, 0, 0.816, 0.129, 0.59);
  box.box(red, 0, 0.05, 0.304, 0.27, 0.086, 0.049);
  box.box(red, 0, 0.05, 0.304, 0.086, 0.27, 0.049);
  const item = box.finish();
  item.userData.cameraId = kind + ':item';
  animate((t, shot) => {
    const u = progress(t, shot),
      arrive = ease(u, 0.01, 0.27),
      slide = ease(u, 0.26, 0.495),
      release = ease(u, 0.358, 0.477),
      close = ease(u, 0.528, 0.678),
      lift = ease(u, 0.705, 0.93);
    buyer.position.set(0.356 + 1.973 * (1 - arrive), 0.21, 0.696 + 0.43 * (1 - arrive));
    buyer.rotation.y = -1.628;
    item.position.set(
      -1.32 + 0.73 * slide + 0.411 * lift,
      2.51 + 0.23 * lift,
      -1.25 + 0.842 * slide + 0.489 * lift
    );
    const hand = (node, sign) => localGrip(node, item, sign * 0.24, 0, 0.276 * sign).map((x) => x / node.scale.x);
    const listen = ease(u, 0.32, 0.466) - ease(u, 0.734, 0.871);
    const nod = Math.sin(Math.PI * ease(u, 0.686, 0.892));
    clerk.userData.actor.play(t, {
      hands: [[-0.616, 1.078, 0.232], blend(hand(clerk, -1), [0.75, 1.72, 0.64], release)],
      wrists: [2.78, -1.24],
      grips: ['relax', grip(1 - release)],
      look: [0.789, -0.867 * listen],
      mood: blend(moods.calm, moods.happy, release),
      tilt: -0.064,
      lean: 0.041 * slide * (1 - release),
      nod: 0.071 * listen,
    });
    buyer.userData.actor.play(t, {
      hands: [blend([-0.638, 1.02, 0.17], hand(buyer, 1), close), [0.42, 1.508, 0.462]],
      wrists: [2.61 - 1.28 * close, -1.93],
      grips: [grip(close), 'relax'],
      walk: {
        dx: (-1.973 * Math.cos(buyer.rotation.y) + 0.43 * Math.sin(buyer.rotation.y)) / buyer.scale.x,
        dz: (-1.973 * Math.sin(buyer.rotation.y) - 0.43 * Math.cos(buyer.rotation.y)) / buyer.scale.x,
        steps: 4,
        u: arrive,
        carry: true,
      },
      pan: 0.727,
      look: [-0.73, -0.812 * listen],
      mood: blend(moods.curious, moods.happy, close),
      nod: 0.21 * nod,
      dip: 0.047 * nod,
      blink: nod ** 8,
    });
  });
}

// Slightly offset speaking and listening beats avoid mirror-image extras.
export function playPair(shop, parent, animate, kind, floor) {
  const kids = kind === 'playground';
  const a = cast(shop, parent, kind + ':chat', 'boy', trim, 132, kids ? 'bin' : 'nam');
  const b = cast(shop, parent, kind + ':chat:2', 'girl', red, 84, kids ? 'vy' : 'an');
  a.position.set(-1.68, floor, 0);
  b.position.set(0.81, floor, 0.21);
  a.scale.setScalar(kids ? 0.87 : 1);
  b.scale.setScalar(kids ? 0.82 : 0.955);
  a.rotation.y = 0.786;
  b.rotation.y = -0.751;
  animate((t) => {
    const u = t % 6.7,
      ask = ease(u, 0.14, 0.84) - ease(u, 1.46, 2.44);
    const reply = ease(u, 2.55, 3.44) - ease(u, 4.1, 5.057);
    const nod = Math.sin(Math.PI * ease(u, 1.59, 2.48));
    const smile = ease(u, 4.27, 4.83) - ease(u, 5.74, 6.43);
    a.userData.actor.play(t, {
      hands: [[-0.62, 1, 0.25], blend([0.58, 1.093, 0.261], [0.86, 1.97, 0.654], ask)],
      grips: ['relax', blend(library.grips.relax, library.grips.point, ask)],
      wrists: [2.82, -2.7 + 2.11 * ask],
      voice: ask * (0.5 + 0.41 * Math.sin(16 * t)),
      look: [0.71, -0.12],
      pan: -0.167,
      mood: blend(moods.happy, moods.glow, smile),
      tilt: -0.105 * reply,
    });
    b.userData.actor.play(t, {
      hands: [blend([-0.65, 1, 0.28], [-0.89, 2.07, 0.65], reply), [0.621, 1.01, 0.289]],
      wrists: [2.69 - 2.04 * reply, -2.81],
      grips: ['open', 'relax'],
      voice: reply * (0.47 + 0.36 * Math.cos(14 * t)),
      look: [-0.73, 0.124],
      pan: 0.23,
      mood: blend(blend(moods.calm, moods.curious, ask), moods.happy, Math.min(1, reply + smile)),
      nod: 0.198 * nod,
      blink: nod ** 8,
    });
  });
}

export function playRunner(shop, parent, animate, kind) {
  const a = cast(shop, parent, kind + ':jog', 'girl', red, 226, 'an');
  animate((t) => {
    const phase = 0.814 * t;
    const x = 6.13 * Math.cos(phase),
      z = -3.96 * Math.sin(phase);
    a.position.set(6.13 * Math.sin(phase), kind === 'track' ? 0.36 : 0.29, 3.96 * Math.cos(phase));
    a.rotation.y = Math.atan2(x, z);
    const steps = 48;
    a.userData.actor.play(t, {
      walk: {
        style: 'run',
        dx: 0,
        dz: Math.hypot(x, z) * Math.PI * 2,
        u: (phase / (2 * Math.PI)) % 1,
        steps,
        loop: true,
      },
      grips: ['wrap', 'wrap'],
      mood: 'calm',
      pan: -0.273 * Math.sin(a.rotation.y),
    });
  });
}
