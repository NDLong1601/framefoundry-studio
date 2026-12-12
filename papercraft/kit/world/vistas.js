// One physical set per station. All movement is evaluated at the requested
// film time, including when the renderer seeks backwards across a cut.
import * as T from 'three';
import { cream, gold, ink, red, trim, tau } from './stock.js';
import { blend, ease, moods } from '../expression.js';
import { actor } from '../actor.js';

const snow = '#fffae4', timber = '#884330', spruce = '#246355';

function passengers(b, x, y, z, n) {
  for (let i = 0; i < n; i++) {
    const dx = x + (i - (n - 1) / 2) * 0.65;
    b.oval(i % 2 ? gold : '#d96b45', dx, y, z, 0.29, 0.26, 0.11);
    b.oval(ink, dx, y + 0.32, z, 0.27, 0.28, 0.12);
    b.oval('#f6ba88', dx, y + 0.26, z + 0.07, 0.21, 0.19, 0.06);
  }
}

function rail(shop, root) {
  const b = shop.batch(root, 'local-train', 0, 2.93, -9.34);
  for (const i of [-1, 0, 1]) {
    const x = i * 6.52;
    b.box(cream, x, 1.44, 0, 6.31, 2.44, 1.97);
    b.box('#4d8585', x, 2.71, 0, 6.17, 0.21, 2);
    b.box('#c46543', x, 0.59, 1, 6.32, 0.64, 0.1);
    b.box(gold, x, 1, 1, 6.32, 0.09, 0.1);
    for (const s of [-1, 1]) {
      const dx = x + s * 1.93;
      b.box('#446573', dx, 1.74, 1, 1.97, 1.13, 0.11);
      b.box('#7bbac4', dx, 1.76, 1.08, 1.81, 0.95, 0.06);
      if (i !== s) passengers(b, dx, 1.43, 1.16, 2);
      b.box(trim, x + s * 0.42, 1.36, 1.02, 0.79, 2.23, 0.1);
      b.box('#89bac3', x + s * 0.42, 1.85, 1.09, 0.56, 0.91, 0.07);
      b.oval(ink, dx, 0.19, 0.58, 0.28, 0.28, 0.36);
    }
  }
  const train = b.finish();
  return dt => { train.position.x = dt * 7.8; };
}

// Snow stays behind the room wall and the performers. A single draw call
// covers the full depth of the exterior, without a screen-space overlay.
function flurries(root, z, count) {
  const flakes = new T.InstancedMesh(
    new T.OctahedronGeometry(1), new T.MeshBasicMaterial({color: snow}), count
  );
  flakes.name = 'garden-snow';
  flakes.frustumCulled = false;
  root.add(flakes);
  const m = new T.Matrix4();
  return t => {
    for (let i = 0; i < count; i++) {
      const x = (i * 13.17) % 22 - 11 + 0.43 * Math.sin(1.6 * t + i);
      const y = 12 - (i * 5.47 + t * (1.2 + (i % 7) * 0.24)) % 12;
      const r = 0.03 + (i % 5) * 0.011;
      flakes.setMatrixAt(i, m.makeScale(r, r, r).setPosition(x, y, z - (i * 3.81) % 6));
    }
    flakes.instanceMatrix.needsUpdate = true;
  };
}

function cable(shop, root, station) {
  const stairs = shop.batch(root, 'pine-rails', 0, 0, 0);
  const steps = Math.round(root.position.y / 0.7) * 2;
  for (const side of [-1, 1]) {
    for (let j = 0; j < steps; j++) {
      const x = side * 1.8, z = 7.84 + j * 0.52, y = 1.29 - j * 0.35;
      stairs.box(spruce, x, y, z, 0.28, 0.29, 0.68, 0.59);
      if (j % 3 === 0) {
        for (const sign of [-1, 1])
          stairs.oval(red, x + sign * 0.18, y - 0.04, z + 0.23, 0.21, 0.15, 0.11, 0, 0, sign * 0.38);
        stairs.oval(gold, x, y - 0.05, z + 0.33, 0.119, 0.119, 0.09);
      }
    }
  }
  stairs.finish();
  const wire = shop.batch(root, 'cableway', 0, 8.05, -9.4);
  wire.box(ink, 0, 0, 0, 35, 0.065, 0.1, 0, 0, 0.07);
  wire.finish();
  const b = shop.batch(root, 'gondola', 0, 0, -9.4);
  b.box(ink, 0, -0.46, 0, 0.12, 0.93, 0.14);
  for (const s of [-1, 1]) b.oval(ink, s * 0.19, 0, 0.06, 0.13, 0.13, 0.16);
  b.box(red, 0, -1.87, 0, 2.66, 1.83, 1.38);
  b.box(cream, 0, -0.92, 0, 2.83, 0.18, 1.51);
  b.box('#365764', 0, -1.59, 0.7, 2.48, 1.09, 0.13);
  passengers(b, 0, -1.94, 0.84, 3);
  b.box(gold, 0, -2.22, 0.71, 2.63, 0.12, 0.12);
  b.box(cream, 0, -1.59, 0.95, 0.08, 1.09, 0.1);
  const car = b.finish();
  const fall = flurries(root, -5.98, 164);
  return (dt, t) => {
    fall(t);
    const x = ((dt * 2.86 + 9.6) % 28) - 14 + (station === 'cabin' ? 2.92 : 0);
    car.position.set(x, 8.05 + Math.tan(0.07) * x, -9.4);
    car.rotation.z = 0.037 * Math.sin(2.51 * dt);
  };
}

function chalet(shop, root, side) {
  const b = shop.batch(root, 'timber-kiosk', 5.15 * side, 0, -3.9);
  const color = side < 0 ? red : spruce;
  b.root.rotation.y = -side * 0.26;
  b.box('#743d32', 0, 2.01, -1.3, 4.8, 4, 0.22);
  b.box('#ffc267', 0, 2.42, -1.16, 4.26, 2.58, 0.1);
  const counter = side < 0 ? 1 : 1.58;
  b.box(color, 0, counter / 2, 1, 4.86, counter, 0.5);
  b.box(timber, 0, counter, 1.12, 5, 0.23, 0.88);
  for (const s of [-1, 1]) {
    b.box(timber, s * 2.24, 2, 1, 0.27, 4, 0.34);
    b.box(timber, s * 1.35, 4.97, 0, 3.34, 0.28, 3.58, 0, 0, -s * 0.56);
    b.box(snow, s * 1.42, 5.14, 0, 3.42, 0.18, 3.73, 0, 0, -s * 0.56);
  }
  b.sheet(color, 0, 3.8, 1, [[-2.52, 0], [0, 1.92], [2.52, 0]], 0.25);
  for (let i = -5; i <= 5; i++) {
    const c = i % 2 ? cream : color;
    b.box(c, i * 0.45, 3.83, 1.27, 0.45, 0.49, 0.33);
    b.oval(c, i * 0.45, 3.59, 1.27, 0.225, 0.22, 0.33);
  }
  for (let i = 0; i < 12; i++)
    b.oval(spruce, 0.42 * Math.cos(i * tau / 12), 4.79 + 0.42 * Math.sin(i * tau / 12), 1.39, 0.21, 0.21, 0.12);
  b.oval(gold, 0, 4.39, 1.52, 0.23, 0.17, 0.12);
  for (let i = -2; i <= 2; i++) {
    const h = i % 2 ? 0.56 : 0.8, c = i % 2 ? '#ce4938' : '#508e7e';
    if (side < 0) {
      if (i < 0) continue;
      b.box(c, i * 0.74, counter + 0.11 + h / 2, 1.12, 0.66, h, 0.6);
      b.box(gold, i * 0.74, counter + 0.11 + h / 2, 1.12, 0.13, h + 0.02, 0.63);
    } else {
      b.box('#a87747', i * 0.74, 1.99, 1.16, 0.08, 0.65, 0.08);
      b.oval(cream, i * 0.74, 2.42, 1.16, 0.34, 0.34, 0.13);
      b.oval(red, i * 0.74, 2.42, 1.25, 0.25, 0.25, 0.08);
      b.oval(cream, i * 0.74, 2.42, 1.32, 0.14, 0.14, 0.05);
    }
  }
  return b.finish();
}

function market(shop, root) {
  const b = shop.batch(root, 'winter-square', 0, 0, 0);
  const fall = flurries(root, -0.6, 245);
  const stall = chalet(shop, root, -1);
  chalet(shop, root, 1);
  const seller = actor(shop, {id: 'kiosk-seller', type: 'boy', profile: 'ong-tu', seed: 91, color: spruce});
  stall.add(seller);
  seller.scale.setScalar(0.68);
  seller.position.set(-1.06, 0.14, -0.06);
  seller.rotation.y = 0.32;
  for (const [radius, height, color] of [[8, 0.02, snow], [6.15, 0.04, timber], [5.94, 0.05, gold], [5.8, 0.06, '#c7865d']])
    b.oval(color, 0, height - 0.04, 0.7, radius, radius, 0.08, Math.PI / 2, 0, 0, 48);
  for (let i = 0; i < 36; i++) {
    const a = i * tau / 36;
    b.box(cream, 5.4 * Math.sin(a), 0.066, 0.7 + 5.4 * Math.cos(a), 0.21, 0.03, 0.54, 0, a + 0.47);
  }
  const lights = [];
  for (let i = -9; i <= 9; i++) {
    const x = i * 0.81, y = 6.35 + 0.024 * x * x;
    if (i < 9) b.box(ink, x + 0.405, y + 0.019 * (x + 0.405), -2.6, 0.91, 0.052, 0.05, 0, 0, 0.048 * (x + 0.405));
    if (Math.abs(i) === 9) b.box(timber, x, y / 2, -2.6, 0.13, y, 0.14);
    b.box(ink, x, y - 0.12, -2.6, 0.08, 0.26, 0.08);
    b.oval(i % 2 ? red : gold, x, y - 0.32, -2.6, 0.15, 0.2, 0.13);
    lights.push(shop.glow(root, x, y - 0.32, -2.46, i % 2 ? '#ff8e52' : '#ffdf6c', 1.62));
  }
  b.finish();
  return (dt, t) => {
    fall(t);
    const notice = ease(dt, 0.02, 0.34), wave = ease(dt, 0.21, 0.53);
    seller.userData.actor.play(t, {
      hands: [[-0.64, 1.12, 0.31], blend([0.62, 1.17, 0.39], [1.31, 2.59, 0.56], wave)],
      wrists: [2.72, -2.8 + wave * (2.9 + 0.34 * Math.sin(dt * 18))],
      grips: ['relax', 'open'],
      look: [0.7 * notice, -0.65 + notice], tilt: -0.13 * notice,
      mood: blend(moods.calm, moods.happy, notice),
    });
    lights.forEach((bulb, i) => {
      const age = dt - Math.abs(i - 9) * 0.04;
      bulb.material.opacity = ease(age, 0, 0.13) * (0.85 + 0.1 * Math.cos(t * 4 + i));
    });
  };
}

export function vista(shop, H, film, shot, event) {
  const st = film.stations[shot.at];
  const root = shop.group(H.scene, event.kind + '-' + shot.at, st.x, st.y ?? 0, st.z);
  root.rotation.y = st.yaw ?? 0;
  const move = { rail, cable, market }[event.kind](shop, root, shot.at);
  return { root, move, cues: new Map() };
}
