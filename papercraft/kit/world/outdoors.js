import { cream, ink, trim, gold, red, tau } from './stock.js';
import { tree, lamp, garden } from './scenery.js';
const wood = '#955639',
  blue = '#3776a4',
  jade = '#68a27b',
  water = '#36a6b2',
  white = '#fff6dd',
  steel = '#5d6d71',
  sand = '#f1c67f',
  half = Math.PI / 2;
export function pine(b, x, z, h, y = 0) {
  b.box(wood, x, y + h * 0.23, z, h * 0.08, h * 0.46, h * 0.09);
  for (let j = 0; j < 3; j++)
    for (const r of [0, half]) {
      const w = h * (0.33 - j * 0.061);
      b.sheet(
        ['#245751', '#327464', '#629351'][j],
        x,
        y + h * (0.18 + 0.19 * j),
        z,
        [
          [-w, 0],
          [w, 0],
          [0, h * 0.45],
        ],
        0.118,
        0,
        r
      );
    }
}
export function palm(b, x, z, h) {
  b.box(wood, x, h * 0.45, z, 0.47, h * 0.93, 0.46, 0, 0, -0.1);
  for (let j = 0; j < 8; j++)
    b.sheet(
      j % 2 ? '#60953c' : '#298272',
      x + h * 0.041,
      h * 0.9,
      z,
      [
        [0, 0],
        [1.6, 1.12],
        [2.81, 0.94],
        [3.66, -0.46],
        [2, 0.22],
        [1.94, -0.18],
      ],
      0.14,
      0,
      (j * tau) / 8,
      0.36 * Math.sin(j * 4)
    );
  for (const s of [-1, 1]) b.oval(gold, x + h * 0.041 + s * 0.42, h * 0.84, z + 0.31, 0.42, 0.54, 0.63);
}
export function parasol(b, x, z, s = 1) {
  b.box(wood, x, 2 * s, z, 0.15, 4 * s, 0.15);
  for (let j = 0; j < 12; j++)
    b.sheet(
      j % 2 ? white : red,
      x + 1.95 * s * Math.sin((j * tau) / 12),
      3.56 * s,
      z + 1.95 * s * Math.cos((j * tau) / 12),
      [
        [-0.54 * s, 0],
        [0.54 * s, 0],
        [0, 2.22 * s],
      ],
      0.097,
      -1.08,
      (j * tau) / 12
    );
  b.oval(gold, x, 4.64 * s, z, 0.19, 0.21, 0.21);
}
export function rice(b, x, z, width, depth) {
  for (let i = 0; i < 7; i++) {
    const dz = z + ((i - 3) * depth) / 7;
    b.box(i % 2 ? '#a5bb4b' : '#d3bb41', x, 0.18, dz, width, 0.31, depth / 7 - 0.1);
    for (let j = -7; j <= 7; j++) {
      const xx = x + (j * width) / 15;
      b.sheet(
        i % 2 ? '#75933d' : '#dca335',
        xx,
        0.29,
        dz,
        [
          [-0.38, 0.65],
          [-0.1, 0.34],
          [0, 0.85],
          [0.13, 0.31],
          [0.39, 0.61],
          [0.18, 0],
          [-0.13, 0],
        ],
        0.08
      );
    }
  }
}
export function crane(shop, parent, x, z, animate) {
  const b = shop.batch(parent, 'crane', x, 0, z);
  for (let j = 0; j < 10; j++) {
    for (const s of [-1, 1]) b.box(gold, s * 0.83, 0.79 + j * 1.6, 0, 0.23, 1.62, 1);
    b.box(gold, 0, 0.79 + j * 1.6, 0, 2.32, 0.17, 0.61, 0, 0, j % 2 ? 0.79 : -0.79);
    b.box(gold, 0, 1.6 * j, 0, 1.8, 0.12, 0.72);
  }
  b.box(gold, -4.15, 16.45, 0, 14.62, 0.88, 1.29);
  for (let j = 0; j < 12; j++) b.box(ink, 2.34 - j * 1.19, 16.48, 0.68, 0.22, 0.87, 0.12, 0, 0, -0.56);
  b.box(steel, 2.11, 15.22, 0, 2.18, 1.72, 1.98);
  b.box(blue, -1.68, 15.06, 0, 1.83, 2.17, 1.81);
  b.box('#91c6c3', -1.68, 15.34, 1, 1.62, 1.17, 0.2);
  const root = b.finish();
  const rope = shop.batch(root, 'cable', -8, 16, 0);
  rope.box(ink, 0, -0.5, 0, 0.08, 1, 0.08);
  const line = rope.finish();
  const lift = shop.batch(root, 'load', -8, 10, 0);
  lift.box(red, 0, 0, 0, 3.7, 1.66, 1.75);
  for (let i = -3; i <= 3; i++) lift.box(gold, i * 0.51, 0, 0.9, 0.12, 1.63, 0.11);
  const load = lift.finish();
  const step = (t) => {
    line.scale.y = 5 + 2.15 * Math.sin(t * 0.95);
    load.position.y = 15.26 - line.scale.y;
    line.position.x = load.position.x = -7.8 + 1.52 * Math.cos(t * 0.83);
  };
  step(0);
  if (animate) animate(step);
}
export function outside(shop, parent, kind, animate, life, waterfront) {
  const b = shop.batch(parent, kind, 0, 0, 0);
  const slab = (c, w = 16, d = 11) => b.box(c, 0, 0.09, 0, w, 0.18, d);
  if (kind === 'construction') {
    slab('#d49f64');
    crane(shop, parent, 5, -4, life ? animate : null);
    for (const x of [-6, -2, 2])
      for (const z of [-4.22, 0.3]) {
        b.box(steel, x, 3.3, z, 0.45, 6.6, 0.45);
        b.box(steel, x, 6.44, z, 3.99, 0.46, 0.53);
        b.box('#ca6d3b', x, 1.56, z, 3.92, 2.69, 0.35);
        for (let j = 0; j < 6; j++) b.box(cream, x, 0.42 + j * 0.43, z + 0.2, 3.86, 0.056, 0.057);
      }
    for (const x of [-6.2, -3.4, 4.5, 6.7]) {
      b.box(ink, x, 0.23, 4.3, 1.34, 0.18, 1.1);
      b.sheet(
        '#e96027',
        x,
        0.32,
        4.3,
        [
          [-0.53, 0],
          [0.53, 0],
          [0.13, 1.42],
          [-0.13, 1.42],
        ],
        0.55
      );
      b.box(cream, x, 1, 4.3, 0.72, 0.22, 0.63);
    }
  } else if (kind === 'port' || kind === 'beach' || kind === 'pond') {
    if (!waterfront) slab(kind === 'pond' ? jade : sand);
    if (kind === 'pond') b.oval(water, 0, 0.23, 1, 6.6, 3.55, 0.06, half);
    else if (!waterfront) b.box(water, 0, 0.21, 3.1, 16, 0.07, 4.82);
    if (!waterfront) for (let i = -5; i <= 5; i++) b.box(cream, i * 1.14, 0.26, 2.13 + Math.cos(i * 2), 0.78, 0.03, 0.11);
    if (kind === 'beach') {
      palm(b, -5, -3, 8);
      parasol(b, 3, -2, 1.24);
      for (const x of [-0.28, 2]) b.box(x > 0 ? blue : red, x, waterfront ? 0.05 : 0.24, -1.8, 1.47, 0.09, 3.88);
    } else {
      for (let j = 0; j < (waterfront ? 19 : 11); j++) b.box(j % 2 ? wood : '#bb7344', -3, 0.58, -2 + j * 0.58, 3.68, 0.2, 0.54);
      if (waterfront) for (const x of [-4.6, -1.4]) b.box(wood, x, 0.66, 8.35, 0.29, 1.32, 0.31);
      for (const z of [-2, 0, 3.66]) for (const x of [-4.6, -1.4]) b.box(wood, x, 0.66, z, 0.29, 1.32, 0.31);
      if (kind === 'port') {
        for (let j = 0; j < 6; j++)
          b.oval(j % 2 ? white : red, 4, 1.22 + j * 1.94, -2, 1.56 - j * 0.12, 1.56 - j * 0.12, 1.96, half);
        b.box(trim, 4, 12.54, -2, 2.64, 2.33, 2.64);
        b.box(gold, 4, 12.66, -0.62, 2.48, 1.5, 0.22);
        b.box(red, 4, 13.82, -2, 3.38, 0.42, 3.38);
      } else {
        tree(b, 5, 0.2, -3, 1.13, 2);
        for (let j = 0; j < 5; j++)
          b.oval('#a2bc55', 2.6 + 1.4 * Math.sin(j * 1.5), 0.27, 1.43 + 1.56 * Math.cos(j * 1.5), 0.56, 0.48, 0.07, half);
      }
    }
  } else if (['field', 'forest', 'mountain'].includes(kind)) {
    slab('#9bad56');
    if (kind === 'field') {
      for (const s of [-1, 1]) rice(b, 4.64 * s, 0, 6.56, 10.6);
      b.box(sand, 0, 0.22, 0, 2.62, 0.11, 11);
      b.box(wood, 0, 2.28, -3, 0.19, 4.37, 0.21);
      b.box(blue, 0, 2.8, -3, 3.11, 0.62, 0.24);
      b.box(blue, 0, 2.46, -3, 1.23, 1.79, 0.3);
      b.oval('#c0824b', 0, 4.02, -3, 0.69, 0.65, 0.64);
      b.sheet(
        gold,
        0,
        4.28,
        -3,
        [
          [-1.24, 0],
          [1.24, 0],
          [0, 0.94],
        ],
        0.96
      );
    } else {
      if (kind === 'mountain')
        for (const x of [-4.5, 1, 5]) {
          const h = x === 1 ? 13 : 9;
          b.sheet(
            '#538887',
            x,
            0,
            -4,
            [
              [-5, 0],
              [5, 0],
              [0, h],
            ],
            1.68
          );
          b.sheet(cream, x, h, -3.07, [
            [-1.5, -h * 0.3],
            [-0.6, -h * 0.22],
            [0.45, -h * 0.32],
            [1.5, -h * 0.3],
            [0, 0],
          ]);
        }
      for (const x of [-6.69, -4.07, 4, 6.54]) pine(b, x, Math.sin(x) * 3, 7 + 2 * Math.cos(x * 3));
      b.sheet(
        gold,
        0,
        0.18,
        1,
        [
          [-3.03, 0],
          [3.03, 0],
          [0, 4.37],
        ],
        4.2
      );
      b.sheet(
        red,
        0,
        0.18,
        3.16,
        [
          [-1.83, 0],
          [1.83, 0],
          [0, 3.58],
        ],
        0.12
      );
      b.sheet(
        ink,
        0,
        0.18,
        3.29,
        [
          [-1.24, 0],
          [1.24, 0],
          [0, 3.08],
        ],
        0.11
      );
    }
  } else if (['pool', 'track', 'pitch'].includes(kind)) {
    slab(cream);
    b.box(kind === 'track' ? '#c76348' : kind === 'pitch' ? jade : water, 0, 0.19, 0, 15.47, 0.09, 10.52);
    if (kind === 'pitch') {
      b.oval(cream, 0, 0.26, 0, 2.84, 2.84, 0.04, half);
      b.oval(jade, 0, 0.29, 0, 2.66, 2.66, 0.04, half);
      b.box(cream, 0, 0.32, 0, 0.14, 0.06, 10.6);
      for (const s of [-1, 1]) {
        for (const z of [-2, 2]) b.box(cream, 7 * s, 1.81, z, 0.18, 3.13, 0.18);
        b.box(cream, 7 * s, 3.33, 0, 0.18, 0.18, 4.16);
      }
      b.oval(cream, 1.16, 0.94, 0.58, 0.66, 0.66, 1);
      b.oval(ink, 1.16, 0.94, 1.11, 0.31, 0.31, 0.08, 0, 0, 0, 5);
    } else if (kind === 'track') {
      for (let j = 0; j < 6; j++)
        b.oval(j === 5 ? jade : j % 2 ? cream : '#c76348', 0, 0.28 + j * 0.038, 0, 7.66 - j * 0.65, 5.15 - j * 0.65, 0.043, half);
    } else {
      for (let j = -2; j <= 2; j++)
        for (let i = -9; i <= 9; i++) b.box(i % 4 ? cream : red, 0.8 * i, 0.31, j * 1.96, 0.76, 0.13, 0.11);
      for (const s of [-1, 1]) b.box(steel, 6 * s, 1.12, 4.95, 0.15, 1.94, 0.17);
    }
  } else if (kind === 'market') {
    slab('#e4b36e');
    for (let j = -1; j <= 1; j++) {
      const x = j * 5.28;
      for (const s of [-1, 1]) b.box(wood, x + 2.23 * s, 2.66, -2, 0.21, 5.26, 0.26);
      for (let i = -4; i <= 4; i++)
        b.box(i % 2 ? cream : [trim, red, gold][j + 1], x + i * 0.57, 5.25, -2.26, 0.57, 0.25, 4.81, 0.31);
      b.box(wood, x, 1.12, -0.68, 4.93, 1.99, 2);
      for (let k = -3; k <= 3; k++)
        for (let i = 0; i < 2; i++)
          b.oval([gold, '#8ab948', red][j + 1], x + k * 0.59, 2.41 + i * 0.36, -0.37 - i * 0.66, 0.35, 0.35, 0.55);
      b.box(gold, x, 1.94, 0.39, 4.93, 0.21, 0.13);
    }
  } else if (kind === 'playground') {
    slab('#b3bf6a');
    for (const x of [-5.63, -1.36]) {
      b.box(red, x, 3, -1, 0.21, 5.8, 0.29);
      b.box(blue, x, 2.95, -1, 0.22, 6.51, 0.24, 0.39);
    }
    b.box(gold, -3.5, 5.9, -1, 5.36, 0.23, 0.22);
    const swing = shop.batch(parent, 'swing', -3.5, 5.81, -1);
    for (const s of [-1, 1]) swing.box(wood, s, -2.29, 0, 0.1, 4.61, 0.11);
    swing.box(trim, 0, -4.58, 0, 2.63, 0.25, 1.14);
    const n = swing.finish();
    if (life) animate((t) => (n.rotation.x = 0.48 * Math.sin(2 * t)));
    b.box(red, 3, 2.35, 0, 2.76, 0.23, 7.72, 0.56);
    for (let i = 0; i < 7; i++) b.box(gold, 3, 0.54 + i * 0.6, -5.23 + i * 0.34, 2.4, 0.24, 0.42);
    for (const s of [-1, 1]) b.box(blue, 3 + s * 1.38, 2.46, -4, 0.23, 5.43, 0.26, 0.41);
  } else if (kind === 'intersection') {
    slab(steel);
    for (const s of [-1, 1]) {
      for (let j = -3; j <= 3; j++) b.box(cream, s * 3, 0.21, j * 0.64, 1.4, 0.06, 0.33);
      b.box(ink, s * 5.5, 2.9, -3, 0.24, 5.69, 0.26);
      b.box(ink, s * 5.5, 5.36, -3, 1.25, 3.64, 0.54);
      for (let j = -1; j <= 1; j++) b.oval([jade, gold, red][j + 1], s * 5.5, 5.36 + j, -2.69, 0.46, 0.46);
    }
  } else if (kind === 'bus' || kind === 'promenade') {
    slab('#e8c48c');
    for (const x of [-6.48, 6.48]) {
      lamp(b, x, 2);
      garden(b, x, -3, 1.61, 1.64, 1);
    }
    for (const x of [-3, 3]) {
      b.box(wood, x, 1.14, -2, 4.87, 0.25, 1.39);
      for (const s of [-1, 1]) b.box(ink, x + s * 2, 0.67, -2, 0.15, 1, 0.93);
    }
    if (kind === 'bus') {
      for (const s of [-1, 1]) b.box(trim, 4.84 * s, 3, -3.57, 0.42, 5.87, 0.38);
      b.box(trim, 0, 5.87, -2, 11.88, 0.29, 5.1, 0.14);
      shop.sign(b.root, 'BẾN XE', 0, 5.51, 0.59, 6.28, 1.64, blue);
    } else {
      for (const s of [-1, 1]) tree(b, 6 * s, 0.2, -3, 1.31, 1);
      for (let i = -6; i <= 6; i++) b.oval(i % 2 ? gold : red, i, 5 + 0.04 * i * i, -3, 0.38, 0.56, 0.51);
    }
  } else throw Error('Unknown place ' + kind);
  b.finish();
}
