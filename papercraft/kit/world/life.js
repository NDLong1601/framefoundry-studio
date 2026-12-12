import { Quaternion, Vector3 } from 'three';
import { playMarket, playReader, playCook, playShop, playPair, playRunner } from './performances.js';
// Secondary cast and traffic. Poses depend on absolute film time so a
// multi-process capture can start at any frame without a running simulation.
import { cream, trim, red, ink, gold, tau } from './stock.js';
import { tree } from './scenery.js';
const wood = '#955639',
  skin = '#ffc28d',
  hair = '#573530',
  blue = '#4370aa',
  dark = '#273647',
  green = '#518b52';
const colors = [red, trim, gold, blue, '#db7263', green, cream];
const turn = Math.PI / 2;
function person(shop, parent, animate, x, z, i, role = 'walk', y = 0) {
  const body = shop.batch(parent, 'person-' + role, x, y, z);
  const shirt = role === 'medic' ? cream : role === 'worker' ? '#f18c31' : colors[i % 7],
    long = i % 3 === 0;
  body.box(shirt, 0, 1.53, 0, 0.94, 1.16, 0.57);
  body.box(cream, 0, 1.86, 0.31, 0.81, 0.09, 0.08);
  if (long)
    body.sheet(
      shirt,
      0,
      0.78,
      0,
      [
        [-0.71, 0],
        [0.71, 0],
        [0.43, 0.71],
        [-0.43, 0.71],
      ],
      0.61
    );
  if (role === 'medic') {
    body.box(trim, 0.22, 1.69, 0.33, 0.28, 0.09, 0.05);
    body.box(trim, 0.22, 1.69, 0.33, 0.09, 0.27, 0.05);
  }
  const head = shop.batch(body.root, 'head', 0, 2.04, 0);
  head.oval(hair, 0, 0.59, -0.14, 0.83, 0.84, 0.53);
  if (long) for (const s of [-1, 1]) head.oval(hair, s * 0.63, 0.26, -0.12, 0.25, 0.66, 0.36);
  head.oval(skin, 0, 0.47, 0.1, 0.73, 0.69, 0.5);
  for (const s of [-1, 1]) {
    head.oval(ink, s * 0.29, 0.5, 0.374, 0.072, 0.098);
    head.oval('#f08b66', s * 0.44, 0.31, 0.367, 0.11, 0.052);
    head.oval(hair, s * 0.28, 1.02, 0.36, 0.47, 0.24, 0.19, 0, 0, s * -0.29);
  }
  head.box(hair, 0, 0.21, 0.372, 0.23, 0.047, 0.04);
  if (role === 'worker' || role === 'rider' || role === 'farmer' || role === 'harvest' || role === 'fishing') {
    const hat = role === 'rider' ? red : gold;
    if (['farmer', 'harvest', 'fishing'].includes(role))
      head.sheet(
        hat,
        0,
        0.97,
        0.2,
        [
          [-1.23, 0],
          [1.23, 0],
          [0, 0.99],
        ],
        0.92
      );
    else head.oval(hat, 0, 1.16, -0.04, 0.9, 0.48, 0.84);
    head.box(hat, 0, 1.06, 0.14, 1.93, 0.14, 0.89);
  }
  const face = head.finish(),
    limbs = [];
  for (const s of [-1, 1]) {
    const leg = shop.batch(body.root, 'leg', s * 0.25, 1.08, 0);
    leg.box(ink, 0, -0.45, 0, 0.35, 0.94, 0.34);
    leg.box(i % 2 ? cream : hair, 0, -0.93, 0.08, 0.41, 0.27, 0.54);
    const arm = shop.batch(body.root, 'arm', s * 0.58, 1.95, 0);
    arm.box(shirt, 0, -0.31, 0, 0.3, 0.74, 0.39);
    arm.oval(skin, 0, -0.79, 0.04, 0.19, 0.24, 0.33);
    if (role === 'shopper' && s === 1) {
      arm.box(hair, 0, -1.12, 0, 0.1, 0.66, 0.1);
      arm.box(gold, 0, -1.38, 0, 0.71, 0.73, 0.52);
    }
    if (role === 'coffee' && s === -1) arm.box(cream, 0, -0.97, 0.14, 0.39, 0.38, 0.39);
    limbs.push([s, leg.finish(), arm.finish()]);
  }
  const node = body.finish();
  node.userData.limbs = limbs;
  node.userData.face = face;
  const walk = ['walk', 'shopper', 'jog', 'farmer'].includes(role);
  const pedal = role === 'cycle',
    riding = pedal || role === 'rider';
  animate((t) => {
    const phase = t * (role === 'jog' ? 9 : 5.43) + i;
    face.rotation.z = 0.072 * Math.sin(t * 2.7 + i);
    node.position.y = y + (walk ? 0.105 * Math.abs(Math.sin(phase)) : 0.025 * Math.sin(phase * 0.68));
    for (const [s, leg, arm] of limbs) {
      leg.rotation.x = walk ? s * 0.55 * Math.sin(phase) : riding ? -0.54 + (pedal ? s * 0.47 * Math.sin(phase) : 0) : 0;
      arm.rotation.x = walk ? -leg.rotation.x * 0.81 : riding ? -1.29 : -0.15;
      arm.rotation.z = walk ? 0.16 * s : s * (0.2 + 0.12 * Math.cos(phase));
      if (!walk && !riding && s === -1) {
        arm.rotation.x = -1.02 - 0.63 * Math.cos(phase * 0.64);
        arm.rotation.z = role === 'exercise' ? -1.4 - 0.87 * Math.sin(phase * 0.45) : -0.28;
      }
      if (role === 'coffee' && s === -1) {
        const sip = ease((t + i) % 5, 0.7, 1.32) - ease((t + i) % 5, 1.98, 2.68);
        arm.rotation.set(-0.64 - 1.62 * sip, 0, 0.32 * sip);
        face.rotation.x = -0.14 * sip;
      }
      if (role === 'exercise' && s === 1) arm.rotation.z = 1.4 + 0.87 * Math.sin(phase * 0.45);
    }
  });
  return node;
}
function vehicle(shop, parent, animate, kind, i, speed) {
  const b = shop.batch(parent, kind, 0, 0, 0);
  const bus = kind === 'bus',
    bike = kind === 'bicycle' || kind === 'scooter',
    truck = kind === 'truck';
  const c = bus ? '#e68d30' : colors[i % 7],
    w = bus ? 7.76 : truck ? 6.62 : bike ? 2.77 : 4.76;
  if (bike) {
    b.box(c, 0, 1, 0, 2.27, 0.26, 0.36);
    b.box(trim, 0.91, 1.51, 0, 0.18, 1.94, 0.29, 0, 0, 0.28);
    b.box(ink, 0.58, 2.33, 0, 0.19, 0.16, 1.09);
    b.box(ink, -0.51, 1.57, 0, 1.09, 0.23, 0.56);
    if (kind === 'scooter') {
      b.box(c, -0.6, 1.13, 0, 1.69, 0.8, 0.79);
      b.oval(gold, 1, 2.13, 0, 0.41, 0.31, 0.68);
    } else {
      b.box(red, -0.61, 1, 0, 0.13, 1.33, 0.23, 0, 0, -0.81);
      b.box(trim, -0.28, 1.15, 0, 0.11, 1.13, 0.25);
    }
    const rider = person(shop, b.root, animate, -0.38, 0, i, kind === 'bicycle' ? 'cycle' : 'rider', 0.71);
    rider.rotation.y = 1.13;
    rider.scale.setScalar(0.86);
  } else {
    b.box(c, 0, 1.01, 0, w, 1.19, 2.01);
    b.box(cream, 0, 0.58, 0, w + 0.07, 0.21, 2.04);
    const top = bus ? 3.6 : 2.62;
    if (truck) {
      b.box('#b55c38', -1.06, 2.29, 0, 4.46, 2.26, 2.18);
      for (let j = 0; j < 7; j++) b.box(gold, -3 + j * 0.64, 2.36, 0, 0.12, 2.19, 2.28);
      b.box(trim, 2.19, 2.02, 0, 1.96, 1.42, 1.98);
    } else {
      b.box(c, 0, top * 0.5 + 0.78, 0, bus ? w : w * 0.69, top - 1.46, 1.91);
      b.box(cream, 0, top, 0, bus ? w + 0.08 : w * 0.71, 0.22, 2.02);
    }
    for (const s of [-1, 1]) {
      for (let k = 0; k < (bus ? 6 : truck ? 1 : 2); k++) {
        const x = bus ? -3.13 + k * 1.25 : truck ? 2.2 : k * 1.49 - 0.76;
        b.box('#30576a', x, bus ? 2.52 : 2.02, s * 0.98, bus ? 1.1 : 1.31, bus ? 1.37 : 0.87, 0.09);
        b.box('#a3d6cf', x + 0.22, bus ? 2.54 : 2.02, s * 1.04, 0.1, 0.66, 0.04, 0, 0, -0.38);
      }
      b.box(cream, w / 2, 1.14, s * 0.69, 0.13, 0.34, 0.44);
      b.box(red, -w / 2, 1.14, s * 0.69, 0.12, 0.34, 0.39);
    }
    b.box(trim, truck ? 3.2 : bus ? w / 2 : 1.69, bus ? 2.57 : 2.03, 0, 0.12, bus ? 1.44 : 0.83, 1.81);
  }
  const car = b.finish();
  for (const side of [-1, 1])
    for (const lane of bike ? [0] : [-1, 1]) {
      const wheel = shop.batch(car, 'wheel', side * w * 0.317, 0.56, lane * 1.04);
      wheel.oval(dark, 0, 0, 0, 0.56, 0.56, 0.28);
      wheel.oval(cream, 0, 0, 0, bike ? 0.42 : 0.31, bike ? 0.42 : 0.31, 0.32);
      for (let j = 0; j < 3; j++) wheel.box(ink, 0, 0, 0, bike ? 0.84 : 0.57, 0.067, 0.36, 0, 0, (j * Math.PI) / 3);
      const n = wheel.finish();
      animate((t, shot) => (n.rotation.z = -speed(t, shot) / 0.56));
    }
  return car;
}
// Animate in shot time. Reserve the first beat for the folding facade.
function beat(t, shot, kind) {
  if (shot.at !== kind) return 0;
  const start = shot.start + Math.min(shot.reveal ?? 0, (shot.end - shot.start) * 0.4);
  return Math.max(0, Math.min(1, (t - start) / (shot.end - start)));
}
function ease(u, a, b) {
  const f = Math.min(1, Math.max(0, (u - a) / (b - a)));
  return f * f * (3 - 2 * f);
}
// Reach for a handle in plot coordinates. Derive the arm's local direction
// from the moving shoulder, so the item remains in hand after the turn.
function reach(p, side, x, y, z, weight) {
  const arm = p.userData.limbs[side > 0 ? 1 : 0][2],
    a = p.rotation.y;
  const dx = (x - p.position.x) / p.scale.x,
    dz = (z - p.position.z) / p.scale.z;
  const v = new Vector3(
    dx * Math.cos(a) - dz * Math.sin(a) - arm.position.x,
    (y - p.position.y) / p.scale.y - arm.position.y,
    dx * Math.sin(a) + dz * Math.cos(a)
  );
  arm.scale.y = 1 + weight * (v.length() / 0.79 - 1);
  const q = new Quaternion().setFromUnitVectors(new Vector3(0, -1, 0), v.normalize());
  arm.quaternion.slerp(q, weight);
}
function stroll(person, u, amount) {
  const phase = u * 19;
  for (const [side, leg, arm] of person.userData.limbs) {
    leg.rotation.x = side * 0.56 * Math.sin(phase) * amount;
    arm.rotation.set(-leg.rotation.x * 0.76, 0, side * 0.15);
  }
  person.position.y = 0.21 + Math.abs(Math.sin(phase)) * amount * 0.07;
}
function handoff(shop, extras, add, animate, kind) {
  const market = kind === 'market',
    x = market ? 0 : kind === 'supermarket' ? -2.8 : -1;
  const seller = add(x - (market ? 1.28 : 0.63), market ? 1.63 : -2.38, 5, kind === 'pharmacy' ? 'medic' : 'seller');
  const buyer = add(0, 0, 4, 'buyer');
  seller.scale.setScalar(market ? 1 : 1.15);
  const b = shop.batch(extras, market ? 'fruit-basket' : 'parcel', 0, 0, 0);
  if (market) {
    b.box(wood, 0, 0, 0, 1.23, 0.54, 0.72);
    for (let i = -1; i <= 1; i++) b.oval(i ? red : gold, i * 0.36, 0.32, 0, 0.22, 0.24, 0.35);
  } else {
    b.box(cream, 0, 0, 0, 0.83, 0.63, 0.69);
    b.box(trim, 0, 0, 0, 0.86, 0.17, 0.72);
    b.box(red, 0, 0, 0, 0.17, 0.66, 0.73);
  }
  const item = b.finish();
  item.userData.cameraId = kind + ':item';
  animate((t, shot) => {
    const u = beat(t, shot, kind),
      arrive = ease(u, 0, 0.32),
      give = ease(u, 0.25, 0.51),
      take = ease(u, 0.53, 0.76),
      leave = ease(u, 0.74, 1);
    const walk = 4 * (arrive * (1 - arrive) + leave * (1 - leave));
    seller.rotation.y = market ? 1.07 : 0.17;
    seller.userData.face.rotation.x = 0.16 * Math.sin(Math.PI * give);
    buyer.position.x = x + (market ? 1.36 : 0.64) + 3.15 * (1 - arrive) + 2.26 * leave;
    buyer.position.z = market ? 1.72 + 0.97 * leave : 0.85 + 0.38 * (1 - arrive) + 1.26 * leave;
    buyer.rotation.y = -1.14 + 0.19 * arrive + leave * 1.96;
    buyer.userData.face.rotation.y = market ? 0 : -0.35 * (1 - leave);
    stroll(buyer, u, walk);
    stroll(seller, 0, 0);
    const yaw = buyer.rotation.y;
    const heldX = buyer.position.x + 0.91 * Math.sin(yaw),
      heldZ = buyer.position.z + 0.91 * Math.cos(yaw);
    const px = x - (market ? 0.54 : 0.18) * (1 - give),
      pz = market ? 1.66 : -0.91 - 0.53 * (1 - give);
    const {
      x: X,
      y: Y,
      z: Z,
    } = item.position.set(
      px + (heldX - px) * take,
      (market ? 1.82 : 2.59) + (market ? 0.21 : 0.1) * Math.sin(give * Math.PI) - 0.26 * take - 0.57 * leave,
      pz + (heldZ - pz) * take
    );
    for (const s of [-1, 1]) {
      const grip = market ? 0.42 : 0.27;
      reach(seller, s, X + (market ? -0.39 : s * grip), Y, Z + (market ? -s * 0.29 : -0.21), 1 - ease(u, 0.5, 0.65));
      reach(
        buyer,
        s,
        X + (market ? 0.37 * (1 - take) : 0) + s * grip * Math.cos(yaw),
        Y,
        Z - s * grip * Math.sin(yaw) + (market ? 0 : 0.23 * (1 - take)),
        ease(u, 0.32, 0.51)
      );
    }
  });
}
function carry(shop, parent, add, animate, kind) {
  const pair = [-1, 1].map((s, i) => add(2 * s, 1.92, i + 1, 'worker', 0.44));
  const b = shop.batch(parent, 'timber-beam', 0, 0, 2.67);
  b.box('#995133', 0, 0, 0, 6.48, 0.44, 0.49);
  for (const x of [-2.94, 2.94]) b.box(gold, x, 0, 0, 0.19, 0.47, 0.52);
  const beam = b.finish();
  beam.userData.cameraId = kind + ':beam';
  animate((t, shot) => {
    const u = beat(t, shot, kind),
      move = ease(u, 0.16, 0.91),
      lift = ease(u, 0, 0.21) - ease(u, 0.85, 1);
    const x = -1.94 + 3.79 * move,
      y = 1.18 + 0.63 * lift + 0.05 * Math.sin(20 * u) * lift;
    beam.position.set(x, y, 2.67);
    pair.forEach((p, i) => {
      p.position.x = x + (i ? 2 : -2);
      stroll(p, u, 4 * move * (1 - move));
      for (const side of [-1, 1]) reach(p, side, p.position.x + side * 0.5, y - 0.16, 2.56, 1);
    });
  });
}
export function activity(shop, root, animate, theme, plots, quiet, seed, road, acting = false) {
  const traffic = shop.group(root, 'traffic');
  const cast = shop.group(root, 'residents');
  const rural = ['farm', 'mountain'].includes(theme);
  const fleet = rural
    ? ['bicycle', 'scooter']
    : theme === 'factory'
      ? ['truck', 'scooter', 'truck', 'car']
      : theme === 'alley'
        ? ['scooter', 'bicycle', 'scooter']
        : ['car', 'scooter', 'bus', 'bicycle'];
  const count = quiet ? 1 : rural ? 2 : theme === 'city' ? (road ? 3 : 6) : 4;
  for (const s of [-1, 1]) {
    const speed = road?.circle ? 5.71 : rural ? 4.76 : theme === 'alley' ? 6.29 : s > 0 ? 9.12 : 8.28;
    for (let i = 0; i < count; i++) {
      const k = 2 * i + (s < 0 ? 1 : 0);
      if (road && theme === 'alley' && i > 1) continue;
      const alley = road && theme === 'alley' && !road.connected;
      const travel = (t) => speed * (t + 0.47 * Math.sin(t * 0.81 + s + (seed % 7)));
      const car = vehicle(shop, traffic, animate, fleet[(i + (s < 0 ? 1 : 0)) % fleet.length], (k + seed) % 7, travel);
      car.userData.cameraId = 'vehicle:' + (k + 1);
      car.rotation.y = s < 0 ? Math.PI : 0;
      car.position.z = 6 + s * 1.49;
      if (road?.circle) car.scale.setScalar(0.84);
      const offset = (i * 132) / count + (s > 0 ? 48 : 58) + (seed % 9);
      animate((t) => {
        if (!road) {
          car.position.x = s * (((offset + travel(t)) % 132) - 66);
          return;
        }
        if (alley) {
          const p = road.transit(road.length * (0.26 + i * 0.5) + travel(t) + (seed % 7), s * 1.24);
          car.position.set(p.x, 0, p.z);
          car.rotation.y = p.yaw;
          return;
        }
        const u = road.length * (i / count + 0.46) + s * travel(t) + (seed % 7);
        const p = road.sample(u, s * (theme === 'alley' ? 1.02 : 1.55));
        car.position.set(p.x, 0, p.z);
        car.rotation.y = p.yaw + (s < 0 ? Math.PI : 0);
      });
    }
  }
  for (let i = 0; i < (quiet ? 3 : 10); i++) {
    const side = i % 2 ? 1 : -1;
    const kind = rural ? 'farmer' : i % 3 ? 'walk' : 'shopper';
    const p = person(shop, cast, animate, 0, side > 0 ? 1.26 : 10.16, i, kind);
    p.userData.cameraId = 'pedestrian:' + (i + 1);
    p.rotation.y = side * 1.07;
    const spacing = quiet ? 47 : 24;
    animate((t) => {
      if (!road) {
        p.position.x = side * (((t * 2.36 + spacing * Math.floor(i / 2) + side * 5 + 62) % 120) - 60);
        return;
      }
      if (theme === 'alley' && !road.connected) {
        const loc = road.transit(road.length * ((i + 0.38) / (quiet ? 3 : 10)) + 2.23 * t, side * 3.1);
        p.position.x = loc.x;
        p.position.z = loc.z;
        p.rotation.y = loc.yaw + turn;
        return;
      }
      const d = road.length * ((i + 0.38) / (quiet ? 3 : 10)) + side * 2.23 * t;
      const loc = road.sample(d, side * (theme === 'alley' ? 2.95 : rural ? 3.25 : 3.94));
      p.position.x = loc.x;
      p.position.z = loc.z;
      p.rotation.y = loc.yaw + side * turn;
    });
  }
  for (const [kind, x, z, a = 0, h = 0] of plots) {
    const extras = shop.group(root, 'extras-' + kind, x, h, z);
    extras.rotation.y = a;
    const counters = new Map();
    const add = (dx, dz, i, role, angle = 0.25, y = 0.21) => {
      const p = person(shop, extras, animate, dx, dz, i, role, y);
      p.rotation.y = angle;
      const ordinal = (counters.get(role) ?? 0) + 1;
      counters.set(role, ordinal);
      p.userData.cameraId = kind + ':' + role + (ordinal > 1 ? ':' + ordinal : '');
      return p;
    };
    if (kind === 'cafe') {
      add(-2.37, 9.46, 1, 'coffee', -0.94, 0);
      add(2.43, 9.46, 3, 'coffee', 0.87, 0);
    }
    if (kind === 'park') {
      add(-1.93, 4.98, 4, 'exercise', 0.14, 0);
      add(2.96, 5.16, 1, 'exercise', -0.16, 0);
    }
    if (kind === 'market' || kind === 'store' || kind === 'supermarket' || kind === 'pharmacy') {
      if (acting && ['store','pharmacy'].includes(kind)) playShop(shop,extras,animate,kind,(t,shot)=>beat(t,shot,kind));
      else if (kind === 'supermarket') {
        const clerk = add(-4.22, -2.19, 5, 'seller', 0.5);
        const customer = add(-2.16, 1.54, 4, 'buyer', 0.04);
        customer.scale.setScalar(1.13);
        animate((t, shot) => {
          const u = beat(t, shot, kind);
          const point = ease(u, 0.12, 0.39) - ease(u, 0.68, 0.91);
          clerk.userData.face.rotation.y = 0.61 * point;
          customer.rotation.y = -0.92 * point;
          customer.userData.limbs[0][2].rotation.set(-0.9 - 0.82 * point, 0, -0.65 * point);
          customer.userData.face.rotation.y = -0.52 * point;
        });
      } else if (acting && kind === 'market') playMarket(shop, extras, animate, (t, shot) => beat(t, shot, kind));
      else handoff(shop, extras, add, animate, kind);
    }
    if (kind === 'clinic' || kind === 'hospital') add(1.28, -2.42, 6, 'medic', -0.53);
    if (kind === 'construction' || ['factory', 'workshop', 'warehouse'].includes(kind)) {
      if (kind === 'construction' || kind === 'warehouse') carry(shop, extras, add, animate, kind);
      else if (kind === 'factory') {
        add(-3, 1.4, 1, 'worker', 0.72);
        add(2, 1.37, 2, 'worker', -0.6);
      } else {
        const tech = add(-2.31, 0.23, 1, 'worker', -0.98);
        const helper = add(1.85, 1.12, 2, 'worker', -0.78);
        const tool = shop.batch(extras, 'spanner', -2.93, 1.56, -0.74);
        tool.box('#c1d4cf', 0, 0.61, 0.18, 0.18, 1.33, 0.18);
        for (const d of [0, 1.29]) tool.oval(ink, 0, d, 0.18, 0.22, 0.22, 0.16);
        const wrench = tool.finish();
        animate((t) => {
          wrench.rotation.z = -0.46 - 0.67 * Math.sin(4 * t);
          reach(tech, -1, -2.93 - 1.04 * Math.sin(wrench.rotation.z), 1.56 + 1.04 * Math.cos(wrench.rotation.z), -0.53, 1);
          helper.userData.face.rotation.x = 0.19 * Math.sin(4 * t);
        });
      }
    }
    if (kind === 'field' || kind === 'pond') {
      const farmer = add(-2.92, 2.83, 4, kind === 'field' ? 'harvest' : 'fishing', 0.69, kind === 'pond' ? 0.69 : 0.32);
      if (kind === 'field') animate((t) => (farmer.rotation.x = 0.28 + 0.28 * Math.sin(t * 2)));
      else {
        const rod = shop.batch(extras, 'rod', -2.39, 2.23, 3.04);
        rod.box(hair, 1.75, 0.87, 0, 3.99, 0.086, 0.09, 0, 0, 0.44);
        rod.box(ink, 3.55, 0.16, 0, 0.042, 3.1, 0.042);
        rod.oval(red, 3.55, -1.44, 0, 0.11, 0.22);
        const n = rod.finish();
        animate((t) => (n.rotation.z = 0.061 * Math.sin(3 * t)));
      }
    }
    if (kind === 'bus' || kind === 'promenade' || kind === 'beach' || kind === 'playground') {
      const ground = theme === 'sea' && kind === 'beach' ? 0.04 : 0.21;
      if (acting) playPair(shop,extras,animate,kind,ground);
      else {
        add(-1.68, 0, 1, 'chat', 1, ground);
        add(0.81, 0.21, 4, 'chat', -0.88, ground);
      }
    }
    if (kind === 'kitchen' && acting) playCook(shop, extras, animate);
    else if (kind === 'kitchen') {
      const cook = add(-0.48, -2.13, 2, 'cook', -1.38);
      cook.scale.setScalar(1.22);
      const spoon = shop.batch(extras, 'timber-ladle', -1.49, 3.52, -3.6);
      spoon.box(wood, 0, 0.17, 0, 0.11, 1.88, 0.11, 0.74);
      spoon.oval(wood, 0, -0.58, -0.66, 0.28, 0.33, 0.21);
      const ladle = spoon.finish();
      animate((t) => {
        ladle.position.x = -1.46 + 0.42 * Math.sin(t * 3.74);
        ladle.position.z = -3.38 + 0.27 * Math.cos(t * 3.74);
        cook.userData.face.rotation.y = 0.26 + 0.27 * Math.cos(t * 2);
        reach(cook, -1, ladle.position.x, 3.9, ladle.position.z + 0.36, 1);
      });
    }
    if (kind === 'office') {
      const clerk = add(0.23, -2.74, 3, 'chat', 0.36);
      const file = shop.batch(extras, 'folder', 0, 0, 0);
      file.box(gold, 0, 0, 0, 1.23, 0.9, 0.13);
      file.box(cream, -0.22, 0.15, 0.07, 0.54, 0.22, 0.02);
      const folder = file.finish();
      animate((t, shot) => {
        const u = beat(t, shot, kind),
          f = ease(u, 0.07, 0.81);
        clerk.position.z = -3.46 + 4.65 * f;
        clerk.position.x = -0.57 + 1.32 * f;
        stroll(clerk, u, 4 * f * (1 - f));
        clerk.userData.face.rotation.x = 0.32 * ease(u, 0.73, 0.97);
        const y = 1.79 + clerk.position.y + 0.21 * ease(u, 0.67, 0.94);
        folder.position.set(clerk.position.x + 0.18, y, clerk.position.z + 0.68);
        for (const s of [-1, 1]) reach(clerk, s, folder.position.x + s * 0.54, y - 0.16, folder.position.z + 0.04, 1);
      });
    }
    if (kind === 'school') add(0.23, -2.74, 3, 'chat', 0.36);
    if (kind === 'gym') {
      const athlete = add(-1.19, 0, 1, 'exercise', 0.23);
      const bar = shop.batch(extras, 'press', 0, 0, 0);
      bar.box(ink, 0, 0, 0, 4.61, 0.13, 0.16);
      for (const side of [-1, 1]) {
        bar.box(blue, side * 1.88, 0, 0, 0.44, 1.25, 1.25);
        bar.box(cream, side * 2.17, 0, 0, 0.13, 0.79, 0.8);
      }
      const weights = bar.finish();
      weights.userData.cameraId = 'gym:weights';
      athlete.rotation.y = 0;
      animate((t) => {
        const f = 0.5 + 0.5 * Math.sin(3.3 * t);
        weights.position.set(-1.19, 2.1 + 1.15 * f, 0.81);
        for (const s of [-1, 1]) reach(athlete, s, -1.19 + 0.94 * s, weights.position.y, 0.79, 1);
      });
    }
    if (kind === 'pool') {
      for (const s of [-1, 1]) {
        const swimmer = shop.batch(extras, 'swimmer', 0, 0.34, s * 0.98);
        swimmer.oval(skin, 0.36, 0.14, 0, 0.45, 0.48, 0.63);
        swimmer.oval(s > 0 ? red : blue, 0.29, 0.37, 0, 0.51, 0.37, 0.74);
        swimmer.box(ink, 0.58, 0.23, 0, 0.33, 0.14, 0.72);
        swimmer.oval(trim, -0.45, 0.06, 0, 0.72, 0.24, 0.72);
        const arms = [-1, 1].map((side) => {
          const arm = shop.batch(swimmer.root, 'stroke', -0.12, 0, side * 0.42);
          arm.box(skin, 0.57, 0, 0, 1.18, 0.22, 0.23);
          return arm.finish();
        });
        for (let i = 0; i < 4; i++) swimmer.oval(cream, -0.84 - 0.33 * i, 0, ((i % 2) - 0.5) * 0.56, 0.34, 0.07, 0.21);
        const node = swimmer.finish();
        animate((t) => {
          const u = (t * 0.22) % 2;
          node.position.x = s * (1 - Math.abs(1 - u) - 0.5) * 10.8;
          node.rotation.y = (s === 1 ? 0 : Math.PI) + Math.PI * ease(u, 0.94, 1.06) - Math.PI * ease(u, 1.89, 2);
          arms.forEach((arm, i) => (arm.rotation.z = 6.9 * t + i * Math.PI));
        });
      }
    }
    if (kind === 'intersection') {
      const progress = (u) => 1.67 * ease(u, 0, 0.24) + 6.63 * ease(u, 0.75, 1);
      const phase = (t, shot) => (shot.at === kind ? beat(t, shot, kind) : (t % 6) / 6);
      const car = vehicle(shop, extras, animate, 'car', 0, (t, shot) => progress(phase(t, shot)) / 0.86);
      const pedestrian = add(3, 0, 3, 'walk', 0.13, 0.25);
      const signals = [-1, 1].map((s) => [
        shop.glow(extras, s * 5.5, 6.36, -2.48, '#ff4728', 2.7),
        shop.glow(extras, s * 5.5, 4.36, -2.48, '#5df797', 2.7),
      ]);
      car.scale.setScalar(0.86);
      animate((t, shot) => {
        const u = phase(t, shot),
          walk = ease(u, 0.18, 0.76);
        const distance = progress(u);
        car.position.set(-3.51 + distance, 0.21, -0.7);
        for (const [stop, go] of signals) {
          stop.visible = u < 0.75;
          go.visible = !stop.visible;
        }
        stroll(pedestrian, walk, Math.min(1, 6 * walk * (1 - walk)));
        pedestrian.position.z = -3.16 + 6.52 * walk;
      });
    }
    if (kind === 'track' || kind === 'pitch') {
      if (acting) {
        playRunner(shop,extras,animate,kind);
        continue;
      }
      const a = add(0, 0, 0, 'jog', 0, kind === 'track' ? 0.36 : 0.29);
      animate((t) => {
        const f = t * 1.1;
        a.position.x = 6.13 * Math.sin(f);
        a.position.z = 3.96 * Math.cos(f);
        a.rotation.y = Math.atan2(6.13 * Math.cos(f), -3.96 * Math.sin(f));
        a.userData.face.rotation.y = -0.44 * Math.sin(a.rotation.y);
      });
    }
  }
}

// One continuous crossing through the three aligned doorways. Keep the
// reader at the end of the walk when cutting to the last room.
export function crossRooms(shop, root, animate, plots, shot, acting = false) {
  const parent = shop.group(root, 'extras-reader', 0, 0, plots[1][2] + 3.28);
  if (acting) return playReader(shop, parent, animate, plots, shot);
  const reader = person(shop, parent, animate, 0, 0, 1, 'reader', 0.21);
  const b = shop.batch(parent, 'book', 0, 0, 0);
  b.box(red, 0, 0, 0, 1.01, 1.16, 0.24);
  b.box(cream, 0, 0, 0.13, 0.82, 0.91, 0.06);
  b.oval(gold, 0, 0, 0.18, 0.29, 0.29, 0.07, 0, 0, 0, 6);
  const book = b.finish();
  book.userData.cameraId = 'book';
  reader.userData.cameraId = 'reader';
  const flap = shop.batch(book, 'book-cover', -0.5, 0, 0);
  flap.box(red, 0.49, 0, -0.17, 0.98, 1.16, 0.09);
  flap.box(cream, 0.49, 0, -0.22, 0.86, 1.01, 0.03);
  for (let j = -2; j <= 2; j++) flap.box(trim, 0.49, j * 0.14, -0.24, 0.65, 0.04, 0.02);
  const cover = flap.finish();
  animate((t) => {
    const u = ease(t, shot.start, shot.end);
    const distance = plots[2][1] - plots[0][1] - 1.4;
    const x = plots[0][1] + distance * u;
    const going = 4 * u * (1 - u);
    const yaw = 0.3 + 0.82 * ease(u, 0, 0.08) - 0.78 * ease(u, 0.92, 1);
    reader.position.x = x;
    reader.rotation.y = yaw;
    reader.userData.face.rotation.y = -0.24 * Math.sin(Math.PI * u);
    reader.userData.face.rotation.x = 0.27 * ease(u, 0.94, 1);
    stroll(reader, (distance * u * Math.PI) / 21, Math.min(1, going * 2));
    const open = ease(t, shot.end - 0.2, shot.end + 0.78);
    cover.rotation.y = 2.61 * open;
    reader.userData.face.rotation.x += 0.18 * open;
    const h = reader.position.y + 1.5 - 0.14 * open;
    const depth = 0.69 + 0.63 * open;
    book.position.set(
      x + depth * Math.sin(yaw) + 0.41 * open * Math.cos(yaw),
      h,
      depth * Math.cos(yaw) - 0.41 * open * Math.sin(yaw)
    );
    book.rotation.y = yaw;
    for (const s of [-1, 1]) {
      const xGrip = s === 1 ? 0.48 : -0.49 - 0.59 * open;
      const zGrip = s === 1 ? 0 : -0.37 * open;
      reach(
        reader,
        s,
        book.position.x + xGrip * Math.cos(yaw) + zGrip * Math.sin(yaw),
        h - 0.15,
        book.position.z - xGrip * Math.sin(yaw) + zGrip * Math.cos(yaw),
        1
      );
    }
  });
}

export function weather(shop, root, animate, theme, rnd, weather, night) {
  for (let j = 0; j < 5; j++) {
    const b = shop.batch(root, 'bird', 0, 15 + j, -17 - j * 2);
    const wings = [];
    for (const s of [-1, 1]) {
      const wing = shop.batch(b.root, 'wing', 0, 0, 0);
      wing.sheet(
        night ? cream : ink,
        0,
        0,
        0,
        [
          [0, 0],
          [1.26 * s, 0.36],
          [1.96 * s, 0.08],
          [1.1 * s, 0.12],
          [0, -0.21],
        ],
        0.12
      );
      wings.push([s, wing.finish(false)]);
    }
    const n = b.finish();
    animate((t) => {
      n.position.x = ((t * 4.66 + 52 + j * 3.66) % 116) - 58;
      n.position.y = 14 + j * 0.46 + Math.sin(t + j) * 0.69;
      for (const [s, wing] of wings) wing.rotation.z = s * 0.52 * Math.sin(6.74 * t + j);
    });
  }
  for (const x of [-27, -16, 16, 27]) {
    const b = shop.batch(root, 'wind-tree', x, 0, theme === 'sea' ? 12.4 : 11.76);
    tree(b, 0, 0, 0, 0.77, 3);
    const n = b.finish();
    animate((t) => (n.rotation.z = 0.064 * Math.sin(t * 1.7 + x) + 0.023 * Math.sin(t * 3 + x)));
  }
  const rain = weather === 'rain';
  for (let j = 0; j < (rain ? 5 : 2); j++) {
    const layer = shop.batch(root, rain ? 'rain' : 'leaves', 0, 0, 0);
    for (let i = 0; i < (rain ? 188 : 21); i++) {
      const x = rnd() * 92 - 46,
        z = rnd() * 32 + 3,
        y = rnd() * 18;
      for (const offset of [0, 18]) {
        if (rain) layer.box('#b8d3cb', x, y + offset, z, 0.036, 0.71, 0.028, 0, 0, -0.18);
        else layer.oval(i % 2 ? gold : green, x, y + offset, z, 0.16, 0.08, 0.06, 0, 0, i);
      }
    }
    const n = layer.finish(false);
    animate((t, shot) => {
      n.visible = !shot.quiet && ['plaza', 'street', 'canal', 'park', 'beach', 'forest', 'field'].includes(shot.at);
      n.position.y = -((t * (rain ? 15 : 1.68) + j * 4.63) % 18);
      n.position.x = rain ? n.position.y * 0.18 : 4 * Math.sin(t * 0.47 + j);
    });
  }
}
