import { printDistrict, landmarks } from './routes.js';
import { cream, trim, red, ink, gold, tau } from './stock.js';
import { tree, lamp, boats, garden } from './scenery.js';
import { house } from './buildings.js';
import { palm, pine, rice, parasol } from './outdoors.js';
const base = {
  city: '#b4bbac',
  alley: '#e4b77f',
  farm: '#9eaf51',
  sea: '#f4d17e',
  mountain: '#87a269',
  factory: '#aea58b',
  district: '#99b47b',
};
const rural = (t) => ['farm', 'mountain'].includes(t);
function print({ g, X, Z, ppu, rnd }, theme, plots) {
  g.save();
  g.translate(X(0), Z(0));
  g.scale(ppu, ppu);
  const rect = (c, x, z, w, d) => {
    g.fillStyle = c;
    g.fillRect(x - w / 2, z - d / 2, w, d);
  };
  rect(base[theme], 0, 0, 136, 144);
  for (let i = 0; i < 4600; i++)
    rect(i % 2 ? '#ffebaa42' : '#44302b1f', rnd() * 128 - 64, rnd() * 130 - 68, 0.2 + rnd() * 0.92, 0.07 + rnd() * 0.24);
  const road = (x, z, w, d) => {
    const earth = rural(theme) || theme === 'alley';
    rect('#d2ad75', x, z, w + 1.37, d + 1.37);
    rect(cream, x, z, w + 0.72, d + 0.72);
    rect(earth ? '#c58d56' : '#5a6c73', x, z, w, d);
    if (!earth)
      for (let k = -21; k <= 21; k++) {
        if (w > d) rect('#ffd581', k * 3, z, 1.45, 0.15);
        else if (Math.abs(k * 3 - z) < d / 2) rect(cream, x, k * 3, 0.15, 1.46);
      }
  };
  if (['city', 'factory', 'district'].includes(theme)) {
    for (const x of [-34, 34]) road(x, 0, 6.4, 127);
    road(0, -21, 124, 5);
    road(0, 32, 120, 5);
  }
  if (theme === 'city') road(0, 35, 7.6, 58);
  if (theme === 'alley') for (let j = -1; j <= 1; j++) road(j * 19, 36, 4.4, 61);
  if (theme === 'district') road(0, 35, 4.5, 57);
  if (rural(theme)) {
    g.lineWidth = 5.2;
    g.strokeStyle = '#e9bd75';
    g.beginPath();
    g.moveTo(0, 6);
    g.bezierCurveTo(0, 26, 18, 36, -6, 64);
    g.stroke();
  }
  if (theme === 'sea') {
    for (const [z, c] of [
      [21, '#fff0c6'],
      [22, '#9fdfce'],
      [24, '#46babe'],
      [27, '#2397ac'],
      [39, '#237e98'],
    ]) {
      for (let i = -66; i <= 66; i++) rect(c, i, z + 24 + 1.2 * Math.sin(i * 0.21), 1.1, 48);
    }
    for (let i = 0; i < 700; i++) rect(i % 2 ? '#59bebc' : '#ccf1d3', 128 * rnd() - 64, 26 + 36 * rnd(), 0.5 + rnd() * 2, 0.1);
  }
  for (const [, x, z] of plots) {
    if (z > 0) continue;
    rect('#c69155', x, z, 17.2, 12.8);
    rect('#eed19e', x, z, 16.78, 12.44);
    rect('#efd199', x, (z + 8) / 2, 5, -z - 2);
  }
  for (const z of [1.42, 10.61]) {
    rect('#efd8a9', 0, z, 128, 2.47);
    for (let k = -32; k <= 32; k++) rect('#c6a77b', 2 * k, z, 0.06, 2.45);
  }
  road(0, 6, 132, 6.6);
  if (!rural(theme)) for (const x of [-9.65, 10.35]) for (let j = -3; j <= 3; j++) rect(cream, x, 6 + j * 0.87, 1.9, 0.39);
  g.restore();
}
function tower(b, x, z, h, w, palette, i, night) {
  const c = palette[i % 3],
    glaze = night ? '#f4b04b' : i % 2 ? '#478292' : '#476580';
  b.box(c, x, h / 2, z, w, h, 7.2);
  for (let y = 1; y < h - 1; y += 3) {
    b.box(cream, x, y + 1.97, z, w + 0.44, 0.27, 7.45);
    for (let j = -1; j <= 1; j++) {
      b.box(glaze, x + j * w * 0.29, y + 0.83, z + 3.66, w * 0.237, 1.7, 0.24);
      b.box(cream, x + j * w * 0.29, y + 0.83, z + 3.81, 0.08, 1.71, 0.11);
    }
    for (const s of [-1, 1]) b.box(glaze, x + s * w * 0.5, y + 0.83, z, 0.13, 1.71, 5.56);
    if (i % 2) b.box(cream, x, y - 0.05, z + 4, w + 0.16, 0.17, 1.43);
  }
  b.box(cream, x, h, z, w + 0.39, 0.36, 7.56);
  b.box(c, x, h + 0.86, z, w * 0.59, 1.64, 4.34);
  if (i % 3 === 1) b.box(trim, x, h + 2, z, 0.16, 5.6, 0.19);
}
function mill(shop, parent, animate) {
  const b = shop.batch(parent, 'windmill', -10, 0, -28);
  b.sheet(
    cream,
    0,
    0,
    0,
    [
      [-4, 0],
      [4, 0],
      [2.3, 13],
      [-2.3, 13],
    ],
    4.8
  );
  b.sheet(
    red,
    0,
    13,
    0,
    [
      [-3.44, 0],
      [3.44, 0],
      [0, 4.05],
    ],
    5.44
  );
  b.box(trim, 0, 2, 2.4, 2.53, 4, 0.21);
  const fan = shop.batch(b.finish(), 'rotor', 0, 10, 3);
  for (let j = 0; j < 4; j++) {
    const a = (j * tau) / 4;
    fan.box('#9c5336', 3.92 * Math.sin(a), 3.92 * Math.cos(a), 0, 0.24, 8.1, 0.21, 0, 0, -a);
    fan.box(
      gold,
      5.13 * Math.sin(a) + 0.76 * Math.cos(a),
      5.13 * Math.cos(a) - 0.76 * Math.sin(a),
      0,
      1.39,
      5.32,
      0.17,
      0,
      0,
      -a
    );
  }
  fan.oval(red, 0, 0, 0.16, 0.74, 0.74, 0.39);
  const node = fan.finish();
  if (animate) animate((t) => (node.rotation.z = 0.43 * t + 0.26));
}
function stacks(shop, parent, animate) {
  const b = shop.batch(parent, 'foundry', 0, 0, -29);
  for (const x of [-23, -13, 0, 10, 22]) {
    b.box('#ad6841', x, 4, 0, 10, 8, 8);
    b.sheet(
      '#aabbbb',
      x,
      8,
      0,
      [
        [-5, 0],
        [5, 0],
        [5, 4.53],
      ],
      8.36
    );
    for (let i = -2; i <= 2; i++) b.box(trim, x + i * 1.85, 5.4, 4.16, 1.49, 2.7, 0.22);
    for (let j = 0; j < 7; j++) b.oval(j % 2 ? cream : red, x, 11.5 + j * 1.71, -1, 1.12, 1.12, 1.77, Math.PI / 2);
    if (animate)
      for (let k = 0; k < 4; k++) {
        const smoke = shop.batch(parent, 'smoke', x, 22, -30);
        smoke.oval('#efe0c1', 0, 0, 0, 1.34, 1.19, 0.3);
        const puff = smoke.finish(false);
        animate((t) => {
          const u = (t * 0.21 + k * 0.25 + Math.abs(x) * 0.03) % 1;
          puff.position.set(x + u * u * 6, 22 + u * 7, -30);
          puff.scale.setScalar(1.32 * Math.sin(u * Math.PI));
        });
      }
  }
  b.finish();
}

export function terrain(H, shop, parent, map, plots, rnd, animate, night, road, rain) {
  const { theme, palette } = map;
  H.printGround(
    (ctx) => {
      if (!road || theme === 'sea') print(ctx, theme, plots);
      if (road) printDistrict(ctx, road, plots, night, rain);
    },
    { ppu: 24 }
  );
  if (road) landmarks(shop, parent, road, plots, animate, night);
  const b = shop.batch(parent, 'landscape-' + theme, 0, 0, 0);
  if (theme === 'city' || theme === 'district') {
    for (let i = -6; i <= 6; i++) {
      tower(b, i * 9.64, -31, 7 + 3 * Math.floor((theme === 'city' ? 9 : 5) * rnd()), 8.97, palette, i + 6, night);
      if (theme === 'city') tower(b, i * 9.64 + 3, -44, 13 + 3 * Math.floor(10 * rnd()), 8.21, palette, i + 7, night);
    }
    for (const s of [-1, 1]) {
      for (let j = 0; j < 4; j++) tower(b, s * 43, 19 - j * 11, 10 + 3 * (j % 4), 8.69, palette, j, night);
      for (let j = 0; j < 4; j++) {
        const x = s * (7.8 + 6 * j);
        if (road && j < 3) continue;
        garden(b, x, 14, 2.92, 2.55, j);
        tree(b, x, 0.5, 14, 1, j);
        if (theme === 'district' && !road) house(shop, parent, x, 24, 5.78, 6.36, 2, j + 1);
      }
      if (theme === 'city') {
        for (const j of [0, 1, 2]) tower(b, s * (17 + j * 5.7), 24, 7 + 3 * j, 5.21, palette, j + 1, night);
        if (!road)
          for (const x of [5, 12])
            for (let i = 0; i < 3; i++) b.box(i % 2 ? cream : red, s * x, 1.18, 25 + i * 1.46, 3.75, 2.31, 1.26);
      }
    }
    if (road && theme === 'district')
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) house(shop, parent, s * (8.6 + i * 6.14), 37, 5.84, 6, 2, i);
    if (theme === 'district') {
      const b = shop.batch(parent, 'lanterns', 0, 0, -16);
      for (let i = -5; i <= 5; i++) b.oval(i % 2 ? gold : red, i * 2, 6.83 + 0.11 * i * i, -1, 0.72, 0.97, 0.69);
      for (let i = -10; i <= 10; i++) b.box(trim, i, 6.83 + 0.0275 * i * i, -1, 1.19, 0.08, 0.11, 0, 0, 0.055 * i);
      for (const s of [-1, 1]) b.box(trim, s * 10, 4.72, -1, 0.18, 9.53, 0.18);
      b.finish();
    }
  } else if (theme === 'alley') {
    for (let i = -7; i <= 7; i++) house(shop, parent, 7.3 * i, -24, 7, 7, 2 + Math.floor(2 * rnd()), i + 7);
    for (const s of [-1, 1]) {
      for (const z of [road ? 22 : 17, 31, 40, 49])
        for (const x of [9, 28]) house(shop, parent, s * x, z, 8, 7, 1 + Math.floor(rnd() * 2), Math.floor(11 * rnd()));
      for (let j = 0; j < 5; j++) house(shop, parent, s * (32 + j * 7), -9, 6.8, 8, 2, j);
      if (!road)
        for (const x of [8, 23]) {
          parasol(b, s * x, 12, 0.84);
          tree(b, s * (x + 5), 0, 12, 0.86, x);
        }
    }
  } else if (theme === 'farm') {
    mill(shop, parent, animate);
    for (const s of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        if (!road) rice(b, s * (20 + j * 9), 18, 8.45, 10);
        rice(b, s * (22 + j * 9), road ? 50 : 31, 8.5, 14);
        rice(b, s * (18 + j * 9), -29, 8.5, 13);
        house(shop, parent, s * (36 + 6.13 * j), -7, 5.8, 6, 1, j);
      }
      if (!road) for (let i = 0; i < 6; i++) tree(b, s * (11 + i * 0.96), 0, 14 + i * 5.63, 0.83 + rnd() * 0.47, i);
    }
  } else if (theme === 'sea') {
    const shore = shop.batch(parent, 'shore-palms', 0, 0, 0);
    boats(shop, parent, 33, animate);
    for (let i = -5; i <= 5; i++) {
      house(shop, parent, i * 10.4, -26, 8.21, 7.1, 1 + Math.floor(2 * rnd()), i + 6);
      palm(b, i * 10.48 + 4, -19.83, 7 + rnd() * 5);
      if (plots.some(([, x, z]) => z > 0 && Math.abs(x - i * 11.8) < 10)) continue;
      palm(shore, i * 11.8 + 4, 16, 6.64 + rnd() * 3);
      parasol(shore, i * 11.8 - 1.44, 18, 0.89);
      b.box(i % 2 ? trim : red, i * 11.8 - 4.33, 0.07, 18, 1.65, 0.1, 3.87);
    }
    shore.finish();
    for (const [, x, z] of plots)
      if (z > 0) {
        for (const s of [-1, 1]) {
          house(shop, parent, x + s * 4.5, -9, 8.13, 7.1, 2, Math.floor(rnd() * 6));
          palm(b, x + s * 8, -2, 8.26);
        }
      }
    if (animate)
      for (let j = 0; j < 3; j++) {
        const foam = shop.batch(parent, 'breakers', 0, 0.08, 24);
        for (let i = -36; i <= 36; i++)
          foam.box(cream, i * 1.71, 0, 1.17 * Math.sin(i * 0.36), 1.91, 0.06, 0.29, 0, -0.23 * Math.cos(i * 0.36));
        const node = foam.finish(false);
        animate((t) => {
          const u = (t * 0.32 + j / 3) % 1;
          node.position.z = 26 - 4 * u;
          node.scale.y = Math.sin(u * Math.PI);
          node.visible = u > 0.07 && u < 0.94;
        });
      }
  } else if (theme === 'mountain') {
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const x = s * (22 + i * 1.46);
        b.oval(i % 2 ? '#48775c' : '#67935c', x, i * 0.94 + 0.47, -36, 25 - i * 1.11, 15 - i * 0.85, 0.96, Math.PI / 2);
        b.oval(
          i % 2 ? '#6e944e' : '#86a951',
          s * ((road ? 37 : 27) + i),
          i * 0.57 + 0.29,
          26,
          14 - i * 0.91,
          13 - i * 0.91,
          0.59,
          Math.PI / 2
        );
      }
    for (let j = -11; j <= 11; j++) {
      pine(b, j * 4.75, -32 + rnd() * 4, 7 + 9 * rnd(), 5.63);
      pine(b, j * 4.87, -44, 13 + 8 * rnd(), 3);
      if (Math.abs(j) > (road ? 5 : 4)) pine(b, j * 4.62, 24 + rnd() * 5, 7 + 6 * rnd(), 3.41);
    }
  } else if (theme === 'factory') {
    stacks(shop, parent, animate);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 1 + (i % 2); j++) {
          const x = s * (12 + 7.6 * i);
          if (road && s < 0) continue;
          b.box([red, trim, gold][(i + j) % 3], x, 1.96 + j * 3.93, 17, 7.37, 3.83, 6.82);
          for (let k = -5; k <= 5; k++) b.box(cream, x + k * 0.64, 1.96 + j * 3.93, 20.46, 0.07, 3.76, 0.11);
        }
    for (let i = -6; i <= 6; i++) b.box(gold, i * 4, 0.04, 12, 2.03, 0.06, 0.51, 0, 0.45);
  }
  const lights = shop.batch(parent, road ? 'boundary' : 'street-lights', 0, 0, 0);
  for (let i = -5; i <= 5; i++) {
    if (!road && !rural(theme) && theme !== 'sea') lamp(lights, i * 10.62 + 4.78, 2.42);
    if (!road && Math.abs(i) >= 3) tree(b, i * 11, 0, -3.49, 1.27, Math.abs(i));
    if (!['city', 'factory', 'district', 'mountain'].includes(theme)) tree(b, i * 8, -0.06, -37, 2.56, Math.abs(i));
  }
  lights.finish();
  b.finish();
}
