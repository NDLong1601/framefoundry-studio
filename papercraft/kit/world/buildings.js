// Street-facing facades point towards +Z. Each roof tile row, balcony and
// window reveal is a different thickness of card, including the side returns.
import { cream, ink, trim, red, gold, tau } from './stock.js';

const clay = '#a34032',
  aqua = '#75b3aa',
  wood = '#774334',
  glass = '#457684';
const arch = (w, h) => [
  [-w / 2, 0],
  [w / 2, 0],
  ...Array.from({ length: 13 }, (_, i) => [
    (Math.cos((i * Math.PI) / 12) * w) / 2,
    h - w / 2 + (Math.sin((i * Math.PI) / 12) * w) / 2,
  ]),
];

function windowFrame(b, x, y, z, w, h, tone, shutters = false) {
  b.sheet(cream, x, y, z, arch(w, h), 0.16);
  b.sheet(tone, x, y + 0.09, z + 0.1, arch(w - 0.21, h - 0.2), 0.08);
  if (tone === glass || tone === trim) {
    for (const v of [0.32, 0.44]) b.box('#78a5a3', x + w * 0.19, y + v * h, z + 0.146, w * 0.32, 0.072, 0.01, 0, 0, 0.67);
  }
  b.box(cream, x, y + h * 0.47, z + 0.16, 0.075, h * 0.92, 0.055);
  b.box(cream, x, y + h * 0.62, z + 0.16, w - 0.12, 0.074, 0.055);
  b.box(cream, x, y, z, w + 0.26, 0.14, 0.37);
  if (shutters)
    for (const s of [-1, 1]) {
      b.box(trim, x + s * w * 0.68, y + 0.37 * h, z + 0.06, w * 0.31, h * 0.74, 0.12);
      for (let k = 1; k < 6; k++) b.box('#498881', x + s * w * 0.68, y + 0.12 * k * h, z + 0.14, w * 0.29, 0.055, 0.06);
    }
}

function tiledRoof(b, w, h, d, color) {
  const rise = d * 0.29,
    a = Math.atan2(rise, d / 2),
    slant = Math.hypot(rise, d / 2);
  for (const s of [-1, 1]) {
    b.sheet(
      cream,
      s * (w / 2 - 0.05),
      h,
      0,
      [
        [-d / 2, 0],
        [d / 2, 0],
        [0, rise],
      ],
      0.13,
      0,
      Math.PI / 2
    );
    b.box(color, 0, h + rise / 2, (s * d) / 4, w + 0.58, 0.22, slant + 0.63, s * a);
    const rows = Math.ceil(slant / 0.55);
    for (let i = 1; i <= rows; i++) {
      const v = i / rows;
      b.box(color, 0, h + rise * (1 - v) + 0.13, s * ((v * d) / 2 + 0.06), w + 0.6, 0.1, 0.14, s * a);
    }
    for (let i = 1; i < w; i++) b.box(color, i - w / 2, h + rise / 2 + 0.12, s * (d / 4 + 0.06), 0.07, 0.08, slant + 0.53, s * a);
  }
  b.box(color, 0, h + rise + 0.12, 0, w + 0.78, 0.29, 0.41);
}

export function house(shop, parent, x, z, w, d, floors, index) {
  const wall = ['#efae51', '#dc7862', '#80b2a6', '#f1ce89', '#ea9373', '#8ebac6'][index % 6];
  const roof = [clay, trim, '#ca5032', red, '#356770'][index % 5];
  const h = 3.55 * floors,
    f = d / 2;
  const b = shop.batch(parent, 'house-' + index, x, 0, z);
  b.box(wall, 0, h / 2, 0, w, h, d);
  for (let k = 0; k < floors; k++) {
    const y = k * 3.55;
    b.box(cream, 0, y + 3.38, 0, w + 0.23, 0.22, d + 0.22);
    for (const s of [-1, 1]) {
      b.box(cream, s * (w / 2 - 0.16), y + 1.72, f, 0.25, 3.45, 0.12);
      if (!k && s === -1) {
        b.sheet(cream, -w * 0.22, y, f, arch(2, 3.04), 0.18);
        b.sheet(wood, -w * 0.22, y, f + 0.12, arch(1.68, 2.88), 0.12);
        b.box(cream, -w * 0.22, 1.28, f + 0.2, 0.07, 2.53, 0.07);
        b.oval(gold, -w * 0.22 + 0.22, 1.34, f + 0.25, 0.1, 0.1);
      } else windowFrame(b, s * w * 0.22, y + 0.73, f, 1.53, 2.12, (index + k + s) % 3 ? glass : '#ffcc72', k > 0);
      for (const off of [-0.21, 0.21]) {
        b.box(cream, (s * w) / 2, y + 1.84, d * off, 0.16, 2.2, 1.52);
        b.box(glass, s * (w / 2 + 0.1), y + 1.84, d * off, 0.08, 1.92, 1.26);
        b.box(cream, s * (w / 2 + 0.16), y + 1.84, d * off, 0.055, 1.92, 0.075);
      }
    }
    if (k === 1) {
      b.box(cream, 0, y + 0.38, f + 0.35, w * 0.84, 0.21, 0.98);
      b.box(trim, 0, y + 1.25, f + 0.8, w * 0.85, 0.1, 0.1);
      for (let i = -6; i <= 6; i++) b.box(trim, i * w * 0.068, y + 0.82, f + 0.8, 0.075, 0.88, 0.075);
      for (const s of [-1, 1]) {
        b.box(clay, s * 1.27, y + 0.68, f + 0.54, 1.62, 0.38, 0.42);
        for (let i = -2; i <= 2; i++)
          b.oval(i % 2 ? '#608543' : '#95ad4c', s * 1.27 + i * 0.32, y + 0.98, f + 0.55, 0.27, 0.3, 0.22, 0, 0, 0, 9);
      }
    }
  }
  if (index % 4 === 0) {
    // Folded flat rooftop, raised parapet and a little striped sun shade.
    b.box(roof, 0, h, 0, w + 0.42, 0.19, d + 0.42);
    for (const s of [-1, 1]) {
      b.box(wall, 0, h + 0.44, s * (f - 0.08), w, 0.88, 0.21);
      b.box(wall, s * (w / 2 - 0.1), h + 0.44, 0, 0.21, 0.88, d);
      b.box(cream, 0, h + 0.92, s * (f - 0.08), w + 0.16, 0.15, 0.33);
      b.box(cream, s * (w / 2 - 0.1), h + 0.92, 0, 0.32, 0.15, d);
    }
    for (let i = -4; i <= 4; i++) {
      b.box(i % 2 ? cream : trim, i * 0.58, 3.05, f + 0.52, 0.58, 0.09, 1.18, 0.35);
      b.box(i % 2 ? cream : trim, i * 0.58, 2.72, f + 1.07, 0.58, 0.29, 0.1);
    }
  } else {
    tiledRoof(b, w, h, d, roof);
  }
  b.box(wall, w * 0.28, h + d * 0.26, -0.72, 0.72, 2.2, 0.87);
  b.box(cream, w * 0.28, h + d * 0.26 + 1.06, -0.72, 0.96, 0.2, 1.02);
  b.finish();
}

export function clockTower(shop, parent) {
  const b = shop.batch(parent, 'clock-tower', 0, 0, -26);
  b.box('#e69542', 0, 7, 0, 5.6, 14, 5.6);
  for (const y of [0.3, 5.6, 10.1, 14, 14.55]) b.box(cream, 0, y, 0, 6.22, 0.36, 6.22);
  for (const s of [-1, 1]) {
    b.box(cream, s * 2.48, 7.2, 2.85, 0.42, 14, 0.32);
    windowFrame(b, 1.12 * s, 6.1, 2.8, 1.45, 3.48, trim);
  }
  b.sheet(cream, 0, 0, 2.88, arch(4.1, 5.2), 0.17);
  b.sheet(trim, 0, 0, 3, arch(3.56, 4.96), 0.14);
  b.sheet(ink, 0, 0, 3.09, arch(3, 4.69), 0.12);
  for (let i = -3; i <= 3; i++) {
    const height = 3.16 + Math.sqrt(2.2 - (i * 0.41) ** 2);
    b.box(i % 2 ? wood : '#92542f', i * 0.41, height / 2, 3.21, 0.387, height, 0.11);
  }
  for (const s of [-1, 1]) {
    for (const y of [0.72, 2.95]) b.box(ink, s * 0.73, y, 3.32, 1.37, 0.17, 0.14);
    b.oval(gold, 0.4 * s, 1.83, 3.34, 0.16, 0.21);
  }
  for (const [r, c, z] of [
    [1.88, trim, 2.91],
    [1.68, gold, 3.05],
    [1.5, cream, 3.15],
  ])
    b.oval(c, 0, 12.15, z, r, r, 0.16, 0, 0, 0, 40);
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12;
    b.box(ink, Math.sin(a) * 1.24, 12.15 + Math.cos(a) * 1.24, 3.26, 0.1, 0.26, 0.06, 0, 0, -a);
  }
  b.box(ink, -0.33, 12.35, 3.34, 0.13, 0.93, 0.08, 0, 0, 1);
  b.box(ink, 0.34, 12.57, 3.34, 0.12, 1.2, 0.08, 0, 0, -0.68);
  b.oval(red, 0, 12.15, 3.4, 0.15, 0.15);
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4;
    b.sheet(
      i % 2 ? '#1c5059' : '#277278',
      Math.sin(a) * 3.48,
      14.74,
      Math.cos(a) * 3.48,
      [
        [-3.48, 0],
        [3.48, 0],
        [0, 6.3],
      ],
      0.15,
      -Math.asin(3.48 / 6.3),
      a
    );
  }
  b.box(gold, 0, 20.6, 0, 0.14, 2.8, 0.14);
  b.sheet(red, 0, 21.8, 0, [
    [0, 0],
    [2.44, -0.33],
    [1.85, -0.85],
    [2.22, -1.5],
    [0, -1.24],
  ]);
  b.finish();
}

export function cafe(shop, parent) {
  const b = shop.batch(parent, 'cafe', -11, 0, -10);
  b.box('#e9aa55', 0, 4.9, 0, 13, 9.8, 9);
  for (const y of [0.32, 5.25, 9.7]) b.box(cream, 0, y, 0, 13.5, 0.29, 9.41);
  for (const s of [-1, 1]) {
    b.box(trim, s * 6.28, 2.64, 4.6, 0.54, 5.3, 0.29);
    for (const x of [1.48, 4.54]) windowFrame(b, x * s, 6.12, 4.51, 1.73, 2.89, glass, true);
    for (const z of [-2.35, 0, 2.35]) {
      for (const y of [2.36, 7.6]) {
        b.box(cream, s * 6.53, y, z, 0.19, 3.02, 1.84);
        b.box(glass, s * 6.66, y, z, 0.09, 2.74, 1.6);
        b.box(cream, s * 6.74, y, z, 0.07, 2.74, 0.07);
      }
    }
  }
  for (const x of [-4.1, 0, 4.1]) windowFrame(b, x, x === 0 ? 0 : 0.6, 4.56, 3.2, x === 0 ? 4.05 : 3.45, x === 0 ? wood : trim);
  tiledRoof(b, 13, 9.8, 9, clay);
  for (let i = -8; i <= 8; i++) {
    const c = i % 2 ? cream : red;
    b.box(c, i * 0.72, 4.28, 5.45, 0.72, 0.12, 2.25, 0.33);
    b.sheet(c, i * 0.72, 3.91, 6.5, [
      [-0.36, 0.06],
      [0.36, 0.06],
      [0.36, -0.2],
      [0.24, -0.39],
      [0, -0.46],
      [-0.24, -0.39],
      [-0.36, -0.2],
    ]);
  }
  b.box(trim, 0, 5.42, 4.98, 8.8, 1.5, 0.37);
  shop.sign(b.root, 'CÀ PHÊ  •  NẮNG', 0, 5.42, 5.18, 8.66, 1.4, trim);
  for (const x of [-4, 4]) {
    b.oval(wood, x, 1.69, 9, 1.31, 1.31, 0.16, Math.PI / 2);
    b.box(wood, x, 0.84, 9, 0.23, 1.68, 0.23);
    b.box(cream, x, 2.97, 9, 0.1, 2.54, 0.1);
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12;
      b.sheet(
        i % 2 ? cream : '#dd5f3f',
        x + 2.03 * Math.sin(a),
        3.48,
        9 + 2.03 * Math.cos(a),
        [
          [-0.55, 0],
          [0.55, 0],
          [0, 2.2],
        ],
        0.065,
        -Math.asin(2.03 / 2.2),
        a
      );
    }
    b.oval(gold, x, 4.35, 9, 0.15, 0.15, 0.14);
    for (const s of [-1, 1]) {
      b.oval(trim, x + 1.72 * s, 1, 9, 0.62, 0.6, 0.15, Math.PI / 2);
      b.box(wood, x + 1.72 * s, 0.51, 9, 0.22, 1, 0.22);
      b.box(cream, x + 0.59 * s, 1.93, 9.38, 0.28, 0.35, 0.28);
    }
  }
  b.finish();
}

// The gym is hollow. The roof turns on the rear eave, the two facade
// leaves turn on the front corners. Doors ride on their respective leaves.
export function gym(shop, parent, panorama = false) {
  const b = shop.batch(parent, 'gym', 11, 0, -10);
  const moving = { roof: [], walls: [], doors: [] };
  b.box('#edb56c', 0, 0.08, 0, 16.4, 0.16, 12.4);
  for (let i = -9; i <= 9; i++) b.box('#c88851', i * 0.82, 0.167, 0, 0.023, 0.01, 12);
  b.box('#649797', 0, 0.195, 0.1, 9.2, 0.05, 8.8);
  for (const s of [-1, 1]) {
    b.box(cream, s * 4.33, 0.224, 0.1, 0.08, 0.008, 8.4);
    b.box(cream, 0, 0.224, 0.1 + s * 4.18, 8.6, 0.008, 0.08);
  }
  for (let i = 0; i < 7; i++) {
    b.box('#548785', i * 1.08 - 3.24, 0.224, 0.1, 0.025, 0.008, 8.2);
    b.box('#548785', 0, 0.224, 0.1 + i * 1.06 - 3.18, 8.5, 0.008, 0.025);
  }
  if (panorama) {
    b.box('#668180', 0, 2.55, -9.34, 19, 0.51, 2.6);
    for (const s of [-1, 1]) {
      b.box(ink, 0, 2.82, -9.34 + s * 0.58, 19, 0.09, 0.16);
      b.box('#668180', s * 5.6, 1.16, -9.34, 0.72, 2.32, 1.91);
    }
    b.box(cream, 0, 1.37, -6, 16.2, 2.74, 0.24);
    for (let i = -2; i <= 2; i++) {
      b.box(trim, i * 3.84, 5.33, -6, 0.17, 5.78, 0.32);
      b.box(cream, i * 3.84, 5.33, -5.8, 0.09, 5.78, 0.08);
    }
    for (const y of [2.75, 6.67, 8.03]) b.box(trim, 0, y, -6, 16, 0.19, 0.32);
    for (const s of [-1, 1]) {
      b.box(trim, s * 1.89, 7.35, -5.86, 0.1, 1.4, 0.13);
      for (let i = 0; i < 4; i++)
        b.box(gold, s * (3.25 + i * 0.56), 7.35, -5.9, 0.32, 1.28, 0.13, 0, 0, -0.42);
    }
    shop.sign(b.root, 'GYM', 0, 7.35, -5.67, 4, 1.45, trim);
  } else b.box(cream, 0, 4.1, -6, 16.2, 8.2, 0.24);
  b.box(trim, 0, 1.38, -5.83, 15.95, 2.6, 0.13);
  for (let i = -3; i <= 3; i++) b.box(aqua, i * 2.12, 1.36, -5.7, 0.12, 2.35, 0.12);
  for (const s of [-1, 1]) {
    b.box('#277575', s * 8, 4.1, 0, 0.26, 8.2, 12);
    for (let i = -1; i <= 1; i++) {
      const z = i * 3.65;
      b.box(cream, s * 8, 4.6, z, 0.4, 5.44, 3.12);
      b.box(glass, s * 8, 4.6, z, 0.5, 5.05, 2.81);
      b.box(cream, s * 8, 4.6, z, 0.58, 0.16, 2.8);
      b.box(cream, s * 8, 4.6, z, 0.57, 5.18, 0.14);
    }
    for (const z of [-5.86, 5.88]) b.box(cream, s * 8, 4.1, z, 0.53, 8.2, 0.51);
    // A wall-mounted rack with three pairs of free weights.
    for (const x of [4.25, 6.65]) b.box(ink, x * s, 1.5, -4.6, 0.2, 2.9, 0.4);
    for (const y of [0.76, 1.74, 2.72]) {
      b.box(ink, 5.45 * s, y, -4.55, 3.26, 0.13, 0.8);
      for (const x of [4.72, 6.18]) {
        b.box('#b8c5b3', x * s, y + 0.39, -4.5, 1.13, 0.1, 0.1);
        for (const t of [-1, 1])
          b.oval(y < 1 ? red : trim, x * s + 0.41 * t, y + 0.39, -4.5, 0.33, 0.33, 0.27, 0, Math.PI / 2, 0, 9);
      }
    }
    if (panorama) continue;
    b.oval('#bedaca', 4.98 * s, 5.44, -5.78, 2.1, 2.1, 0.1);
    b.oval(trim, 4.98 * s, 5.44, -5.67, 1.74, 1.74, 0.16);
    b.box(cream, 4.98 * s, 5.44, -5.5, 2.56, 0.2, 0.1);
    for (const t of [-1, 1]) b.box(gold, 4.98 * s + 0.9 * t, 5.44, -5.45, 0.44, 1.19, 0.14);
  }
  if (!panorama) {
    b.box(trim, 0, 5.45, -5.78, 5.02, 2.46, 0.31);
    shop.sign(b.root, 'GYM', 0, 5.45, -5.6, 4.85, 2.23, trim);
  }
  const frame = b.finish();
  const roof = shop.batch(frame, 'roof', 0, 8.32, -6);
  roof.box(trim, 0, 0, 6, 16.98, 0.24, 12.9);
  for (let i = -10; i <= 10; i++) roof.box('#428881', i * 0.79, 0.16, 6, 0.095, 0.13, 12.87);
  for (const z of [0.4, 6, 11.6]) roof.box(cream, 0, -0.2, z, 15.3, 0.21, 0.23);
  roof.box(red, 0, 0.13, 12.47, 17.05, 0.48, 0.26);
  moving.roof.push([roof.finish(), 'x', -1.53]);
  for (const s of [-1, 1]) {
    const leaf = shop.batch(frame, 'wall-' + s, s * 8, 0, 6.19);
    const u = -s;
    leaf.box('#f4bd5b', u * 3.03, 4.15, 0, 5.91, 7.94, 0.24);
    leaf.box('#f4bd5b', u * 6.98, 6.84, 0, 2, 2.56, 0.24);
    for (const x of [1.64, 4.35]) {
      windowFrame(leaf, x * u, 1.07, 0.16, 2.21, 4.18, glass);
      leaf.box(aqua, x * u, 3.25, -0.14, 2.22, 3.88, 0.1);
      leaf.box(cream, x * u, 3.25, -0.23, 0.11, 3.91, 0.1);
    }
    leaf.box(cream, u * 4, 5.64, 0.08, 7.94, 0.29, 0.5);
    leaf.box(cream, u * 4, 7.96, 0, 7.93, 0.19, 0.37);
    leaf.box(trim, u * 4, 6.8, 0.17, 7.99, 1.97, 0.28);
    // Split the wordmark on a natural gap so no lettering straddles the fold.
    shop.sign(leaf.root, s < 0 ? 'BÌNH MINH' : 'GYM', u * 4, 6.8, 0.325, 7.88, 1.84, trim);
    const door = shop.batch(leaf.root, 'door-' + s, 6.01 * u, 0.2, 0);
    door.box(wood, 0.975 * u, 2.63, 0, 1.95, 5.25, 0.18);
    door.box('#609096', 0.97 * u, 3.02, 0.11, 1.57, 3.83, 0.1);
    door.box(gold, 1.69 * u, 2.32, 0.23, 0.12, 1.14, 0.14);
    moving.doors.push([door.finish(), 'y', u * 1.42]);
    moving.walls.push([leaf.finish(), 'y', s * 1.58]);
  }
  return moving;
}
