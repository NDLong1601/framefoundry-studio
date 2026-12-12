// Furnished cutaway buildings. Local +Z faces the street. Keep the centre
// of the floor available for the product and the speaking character.
import { cream, ink, trim, gold, red, tau } from './stock.js';
import { shell, schemes, bedroom, lounge } from './interiors.js';
import { gym, cafe } from './buildings.js';
import { park } from './scenery.js';
import { outside } from './outdoors.js';

const wood = '#94533b',
  mint = '#79b9a9',
  blue = '#356383',
  blush = '#d46557',
  glass = '#90cbcf',
  white = '#fff9e2';
const labels = {
  pharmacy: 'NHÀ THUỐC',
  clinic: 'PHÒNG KHÁM',
  hospital: 'BỆNH VIỆN',
  supermarket: 'SIÊU THỊ',
  store: 'TẠP HÓA',
  office: 'VĂN PHÒNG',
  factory: 'NHÀ MÁY',
  warehouse: 'KHO HÀNG',
  workshop: 'SỬA XE',
  school: 'TRƯỜNG HỌC',
  apartment: 'CHUNG CƯ',
};
const domestic = ['home', 'bedroom', 'kitchen', 'bathroom', 'balcony', 'cabin', 'apartment'];
const medical = ['clinic', 'hospital', 'pharmacy'];
const workshop = ['factory', 'warehouse', 'workshop'];
const pi2 = Math.PI / 2;

function plant(b, x, z, y = 0, s = 1) {
  b.box('#be603c', x, y + 0.54 * s, z, 1.32 * s, 1.08 * s, 1.23 * s);
  b.box('#f0a35c', x, y + 1.05 * s, z, 1.47 * s, 0.21 * s, 1.35 * s);
  for (let i = -2; i <= 2; i++)
    b.oval(
      i % 2 ? '#548560' : '#82a845',
      x + i * 0.35 * s,
      y + (1.74 - Math.abs(i) * 0.12) * s,
      z + 0.08 * i,
      0.33 * s,
      0.89 * s,
      0.1,
      0,
      0,
      -i * 0.43
    );
}
function clock(b, x, y, z) {
  b.oval(wood, x, y, z, 0.85, 0.85, 0.2);
  b.oval(cream, x, y, z + 0.12, 0.76, 0.76);
  for (let i = 0; i < 12; i++)
    b.oval(ink, x + 0.62 * Math.sin((tau * i) / 12), y + 0.62 * Math.cos((tau * i) / 12), z + 0.17, 0.04, 0.04);
  b.box(ink, x - 0.16, y + 0.12, z + 0.2, 0.46, 0.07, 0.08, 0, 0, -0.64);
  b.box(ink, x + 0.16, y + 0.23, z + 0.2, 0.58, 0.06, 0.07, 0, 0, 0.92);
}
function cross(b, x, y, z, s) {
  for (const [w, h] of [
    [1, 0.33],
    [0.33, 1],
  ])
    b.box('#168964', x, y, z, w * s, h * s, 0.14);
}
function bed(b, x, clinic) {
  b.box(wood, x, 0.67, -1.3, 5, 1.12, 7);
  b.box(cream, x, 1.39, -1.3, 5.15, 0.52, 7.1);
  b.box(clinic ? mint : blush, x, 1.71, -0.36, 5.24, 0.22, 5.28);
  b.box(white, x, 1.94, -3.82, 3.86, 0.5, 1.25);
  b.box(clinic ? trim : wood, x, 1.64, -4.92, 5.35, 3.2, 0.33);
  for (let i = 0; i < 6; i++) b.box(cream, x, 1.84, 1.98 - i * 0.33, 5.2, 0.05, 0.075);
  if (clinic) {
    b.box(ink, x + 3.17, 3, -3, 0.1, 6, 0.1);
    b.box(ink, x + 2.79, 6, -3, 0.83, 0.1, 0.1);
    b.box(glass, x + 2.47, 5.24, -3, 0.72, 1.5, 0.4);
    b.box(white, x + 2.47, 4, -3, 0.06, 1.12, 0.06);
  }
}
function monitor(b, x, y, z) {
  b.box(ink, x, y + 0.61, z, 0.18, 1.2, 0.18);
  b.box(ink, x, y + 1.61, z, 2.48, 1.65, 0.24);
  b.box(blue, x, y + 1.61, z + 0.15, 2.25, 1.4, 0.08);
  for (let i = 0; i < 5; i++)
    b.box(i % 2 ? cream : mint, x - 0.78 + i * 0.4, y + 1.24 + i * 0.08, z + 0.21, 0.24, 0.34 + i * 0.16, 0.06);
}
function cabinet(b, x, z, w, c) {
  b.box(c, x, 1.03, z, w, 2, 1.93);
  b.box(cream, x, 2.12, z, w + 0.22, 0.2, 2.11);
  for (let i = -1; i <= 1; i++) {
    b.box(wood, x + (i * w) / 3, 1, z + 0.98, 0.045, 1.88, 0.06);
    b.box(gold, x + (i * w) / 3 + 0.26, 1.68, z + 1.04, 0.25, 0.1, 0.12);
  }
}
function shelf(b, x, med, seed) {
  b.box(med ? trim : wood, x, 3.39, -4.71, 4.5, 6.68, 1);
  for (let j = 0; j < 4; j++) {
    const y = 0.4 + j * 1.54;
    b.box(cream, x, y, -4.13, 4.5, 0.18, 1.21);
    for (let i = 0; i < 5; i++) {
      const px = x - 1.65 + i * 0.83,
        c = [blush, mint, blue, gold, trim][(i + j + seed) % 5],
        h = 0.78 + ((i + 2 * j) % 3) * 0.16;
      b.box(med ? white : c, px, y + h / 2 + 0.1, -3.98, 0.66, h, 0.6);
      b.box(med ? c : cream, px, y + 0.48, -3.64, 0.64, 0.25, 0.08);
      if ((i + j) % 2) b.box(c, px, y + h + 0.19, -3.98, 0.46, 0.18, 0.43);
    }
  }
}
function windowPane(b, x, y, z, w, h) {
  b.box(cream, x, y, z, w, h, 0.24);
  b.box(glass, x, y, z + 0.16, w - 0.3, h - 0.3, 0.12);
  for (const i of [-1, 1]) b.box('#b7e5dc', x + i * w * 0.21, y + 0.19, z + 0.24, 0.15, h * 0.58, 0.04, 0, 0, -0.44);
  b.box(cream, x, y, z + 0.29, 0.1, h, 0.14);
  b.box(cream, x, y + 0.38, z + 0.29, w, 0.11, 0.13);
  b.box(wood, x, y - h * 0.5, z + 0.34, w + 0.26, 0.2, 0.58);
}
function furnishing(shop, b, kind, seed, animate, life, options) {
  const med = medical.includes(kind);
  if (domestic.includes(kind)) {
    const tile = kind === 'bathroom';
    if (!tile) {
      if (!options.detailed) windowPane(b, 2.94, 5.26, -5.22, 5.39, 3.72);
      for (const s of [-1, 1]) {
        const curtain = shop.batch(b.root, 'curtain', 2.94 + s * 2.35, 7.22, -4.67);
        for (let j = -2; j <= 2; j++)
          curtain.box(
            options.detailed ? schemes[options.style][j % 2 ? 2 : 3] : j % 2 ? blush : '#e89272',
            j * 0.32,
            -2.12,
            Math.abs(j % 2) * 0.14,
            0.34,
            4.22,
            0.15
          );
        curtain.box(gold, 0, -2.87, 0.24, 1.76, 0.21, 0.14);
        const fabric = curtain.finish();
        if (life) animate((t) => (fabric.rotation.z = 0.055 * Math.sin(2 * t + s)));
      }
      if (!options.detailed || !['bedroom', 'cabin', 'balcony'].includes(kind)) clock(b, -1.34, 6, -5.05);
      else if (kind === 'bedroom' && ['studio', 'loft'].includes(options.style)) clock(b, -4.12, 6.68, -5.05);
    }
    if (options.detailed && kind === 'bedroom') bedroom(shop, b, options.style);
    else if (options.detailed && kind === 'home') lounge(shop, b.root, options.style);
    else if (kind === 'bedroom') {
      bed(b, -3.76, false);
      cabinet(b, 4.48, -3.44, 4.39, wood);
      b.box(wood, 3.36, 3, -3.42, 0.18, 1.7, 0.12);
      b.sheet(
        gold,
        3.36,
        3.44,
        -3.42,
        [
          [-0.89, 0],
          [0.89, 0],
          [0.58, 1.13],
          [-0.58, 1.13],
        ],
        0.83
      );
      plant(b, 6, -3.45, 2.23, 0.56);
      b.oval(mint, 2, 0.22, 2, 3.97, 1.9, 0.05, pi2);
    } else if (kind === 'bathroom') {
      for (let i = -6; i <= 6; i++)
        for (let j = 0; j < 6; j++) b.box((i + j) % 2 ? '#b3ded5' : '#d9ebdb', 1.17 * i, 0.68 + 1.32 * j, -5.2, 1.12, 1.28, 0.12);
      b.oval(trim, 2.46, 5.05, -5, 2.08, 2.08, 0.17);
      b.oval(glass, 2.46, 5.05, -4.87, 1.88, 1.88);
      cabinet(b, 2.46, -3.76, 5.4, mint);
      b.oval(white, 2.46, 2.46, -3.54, 1.83, 0.91, 0.58, pi2);
      b.box(trim, 2.46, 2.94, -4.31, 0.19, 1.36, 0.19);
      b.box(trim, 2.46, 3.55, -3.96, 0.19, 0.2, 0.82);
      for (let j = 0; j < 3; j++) b.box([mint, blush, white][j], -4.4, 4.25, -4.8 + j * 0.08, 4 - j * 0.93, 3.5 - j * 0.42, 0.12);
      b.box(wood, -4.4, 6, -4.92, 5.4, 0.13, 0.14);
      plant(b, -5, 1);
    } else if (kind === 'kitchen') {
      cabinet(b, 1.7, -3.77, 10.44, trim);
      b.box(cream, -5.56, 3.33, -3.72, 3.36, 6.61, 2.66);
      b.box(wood, -5.56, 4.41, -2.36, 3.38, 0.08, 0.12);
      b.box(wood, -4.36, 3.06, -2.32, 0.16, 1.84, 0.13);
      for (let i = 0; i < 5; i++) b.oval([mint, red, gold, trim, blush][i], 3 + i * 0.72, 2.75, -3.81, 0.52, 0.51, 0.64);
      b.oval(red, -1.46, 2.85, -3.68, 1.06, 0.88, 1.2, pi2);
      b.oval(ink, -1.46, 3.48, -3.68, 1.12, 0.95, 0.12, pi2);
      if (options.acting && life) {
        b.oval('#e89a4a', -1.46, 3.55, -3.68, 1.01, 0.84, 0.035, pi2);
        for (const s of [-1, 1]) {
          b.box(ink, -1.46 + s * 1.23, 3.2, -3.68, 0.45, 0.17, 0.37);
          for (let j = -1; j <= 1; j++)
            b.oval(j < 0 ? cream : j ? '#e05521' : '#5e9329',
              -1.46 + s * (0.64 - 0.21 * j * j), 3.58, -3.68 + j * 0.45, 0.15, 0.096, 0.05, pi2);
        }
      }
      if (life)
        for (let i = 0; i < 3; i++) {
          const puff = shop.batch(b.root, 'steam', -1.46, 3.6, -3.68);
          puff.oval(cream, 0, 0, 0, 0.24, 0.24);
          const node = puff.finish(false);
          animate((t) => {
            const f = (t * 0.46 + i / 3) % 1;
            node.position.y = 3.65 + 2.34 * f;
            node.position.x = -1.46 + 0.24 * Math.sin(9 * f);
            node.scale.setScalar(Math.sin(f * Math.PI));
          });
        }
    } else if (kind === 'balcony') {
      for (let i = -7; i <= 7; i++) b.box(trim, i, 1.34, 4.89, 0.14, 2.48, 0.14);
      b.box(wood, 0, 2.59, 4.89, 15.62, 0.22, 0.2);
      for (const x of [-6, -4, 4, 6]) plant(b, x, 2);
      for (let i = 0; i < 5; i++) b.box([gold, white, blue, blush, trim][i], -6 + i * 1.18, 5, -4, 1.06, 2.2, 0.13);
      b.box(ink, -3.6, 6.15, -4, 7, 0.08, 0.08);
    } else if (kind === 'cabin') {
      for (let j = 0; j < 11; j++) b.box(j % 2 ? wood : '#ac6845', -4, 0.42 + j * 0.73, -5.19, 7.74, 0.69, 0.12);
      b.box('#734733', -3.5, 3.96, -4.38, 3.64, 7.74, 1.32);
      b.box('#af6043', -3.5, 2.06, -3.5, 5.72, 4, 1.82);
      b.box(ink, -3.5, 1.78, -2.52, 3.41, 2.96, 0.27);
      b.box(wood, -3.5, 4.07, -3.26, 6.16, 0.37, 2.62);
      for (const s of [-1, 1]) b.box('#80462b', -3.5, 0.78, -2.08, 2.96, 0.41, 0.4, 0, 0, s * 0.21);
      for (let i = -2; i <= 2; i++) {
        const fire = shop.batch(b.root, 'fire', -3.5 + i * 0.48, 0.8, -2.26 + i * 0.061);
        fire.sheet(
          i % 2 ? red : gold,
          0,
          0,
          0,
          [
            [-0.46, 0],
            [-0.29, 0.82],
            [0.21, 1.85],
            [0.43, 0.47],
            [0.35, 0],
          ],
          0.12
        );
        const n = fire.finish();
        if (life) animate((t) => (n.scale.y = 0.82 + 0.16 * Math.sin(6 * t + i * 2)));
      }
      b.box(red, 3.72, 1.01, -2.29, 4.73, 1.64, 3.18);
      b.box(red, 3.72, 2.16, -3.68, 4.73, 3.61, 0.48);
      for (const s of [-1, 1]) b.box(wood, 3.72 + 2.17 * s, 1.67, -2.31, 0.43, 1.97, 3.17);
      b.box(cream, 3.72, 2.51, -3.11, 1.82, 1.47, 0.41, -0.2, 0, 0.16);
      for (let j = 0; j < 6; j++) b.box(j % 2 ? red : cream, 0, 0.21, 1.52 + j * 0.54, 7.57, 0.06, 0.53);
    } else {
      const c = kind === 'apartment' ? blue : mint;
      b.box(c, 0, 1, -2.94, 8, 1.56, 3.11);
      b.box(c, 0, 2.12, -4.38, 8, 3.24, 0.52);
      for (let i = -1; i <= 1; i++) b.box(i ? gold : cream, 2.36 * i, 2.37, -3.78, 1.6, 1.51, 0.44, -0.19, 0, 0.16 * i);
      for (const s of [-1, 1]) b.box(c, 3.64 * s, 1.82, -2.92, 0.96, 1.64, 3.3);
      b.oval('#e5a55a', 0, 0.21, 1.32, 5.28, 3.11, 0.06, pi2);
      b.oval(wood, -2.74, 1.56, 1.42, 1.88, 1.23, 0.23, pi2);
      b.box(ink, -2.74, 0.88, 1.42, 0.45, 1.33, 0.45);
      plant(b, 6.15, -2.79, 0, 1.36);
      if (kind === 'apartment') {
        b.box(ink, -4.66, 5.56, -5, 4.64, 2.79, 0.29);
        b.box(blue, -4.66, 5.56, -4.81, 4.43, 2.58, 0.14);
        for (let j = 0; j < 6; j++) b.box(cream, -6.26 + j * 0.61, 5.02, -4.67, 0.42, 0.9 + Math.sin(j) * 0.74, 0.1);
        for (let i = 0; i < 5; i++) {
          b.box(wood, 6.01, 1.1 + i * 1.61, 1.87, 2.14, 0.16, 3.55);
          for (let j = 0; j < 4; j++)
            b.box([blue, mint, gold, blush][j], 5.43 + j * 0.39, 1.68 + i * 1.61, 2.74, 0.33, 0.98, 0.79);
        }
      } else {
        b.box(wood, -4.86, 5.5, -5.05, 3.04, 2.47, 0.12);
        b.box(cream, -4.86, 5.5, -4.95, 2.75, 2.21, 0.1);
        b.oval(blush, -4.86, 5.5, -4.85, 0.85, 0.85);
      }
    }
  } else if (kind === 'supermarket') {
    // Produce bins, hanging aisle markers and a wheeled wire cart.
    for (let j = -1; j <= 1; j++) {
      const x = j * 4.87,
        tone = [red, trim, blue][j + 1];
      b.box(wood, x, 2.06, -4.43, 4.68, 3.96, 1.42);
      shop.sign(b.root, ['RAU', 'QUẢ', 'SỮA'][j + 1], x, 5.76, -4.87, 4.06, 1.52, tone);
      for (const s of [-1, 1]) b.box(ink, x + s * 1.12, 7.36, -5, 0.05, 1.76, 0.12);
      for (let row = 0; row < 3; row++) {
        b.box(cream, x, 1.19 + row * 1.27, -3.71, 4.62, 0.21, 1.2);
        for (let k = -3; k <= 3; k++) {
          const xx = x + k * 0.61,
            y = 1.68 + row * 1.27;
          if (j === 1) {
            b.box(white, xx, y, -3.51, 0.49, 0.84, 0.48);
            b.box(blue, xx, y + 0.41, -3.51, 0.44, 0.21, 0.43);
          } else {
            b.oval(
              j ? [mint, '#79aa31', '#449241'][row] : [red, gold, '#d6752e'][row],
              xx,
              y,
              -3.46,
              0.31,
              j ? 0.48 : 0.36,
              0.56
            );
            b.oval('#487340', xx + 0.08, y + 0.33, -3.15, 0.14, 0.09, 0.07, 0, 0, 0.5);
          }
        }
      }
    }
    cabinet(b, -4.65, -0.62, 4.8, trim);
    monitor(b, -5.95, 2.24, -0.61);
    for (const x of [-0.56, 1.83]) {
      b.oval(ink, x, 0.51, 2.82, 0.33, 0.33, 0.29);
      b.oval(cream, x, 0.51, 3, 0.13, 0.13);
    }
    b.box(ink, 0.68, 0.82, 2.82, 2.93, 0.12, 0.15);
    b.box(trim, 0.49, 1.79, 2.82, 3.28, 1.44, 1.16);
    for (let j = -4; j <= 4; j++) b.box(cream, 0.49 + j * 0.36, 1.79, 3.44, 0.073, 1.42, 0.09);
    b.box(red, 0.49, 2.48, 2.82, 3.43, 0.17, 1.34);
    b.box(ink, 2.32, 2.14, 2.82, 0.15, 1.85, 0.12, 0, 0, -0.32);
    b.box(red, 2.71, 2.97, 2.82, 0.71, 0.14, 0.16);
    for (let i = -2; i <= 2; i++) b.oval(i % 2 ? gold : mint, 0.52 + i * 0.62, 2.57, 2.82, 0.37, 0.39, 0.56);
  } else if (med || kind === 'store') {
    if (kind === 'hospital' || kind === 'clinic') {
      if (kind === 'hospital') bed(b, -4.49, true);
      else {
        cabinet(b, -4.31, -2.45, 5.1, mint);
        monitor(b, -4.76, 2.24, -2.38);
        clock(b, -4.9, 5.8, -5);
      }
      shelf(b, 5, true, seed);
      cross(b, 0, 5.84, -5, 2.43);
      b.box(trim, 0, 3.58, -5, 4.59, 0.13, 0.13);
    } else {
      for (let i = -1; i <= 1; i++) shelf(b, 5 * i, med, seed + i + 1);
      cabinet(b, -2.39, -0.93, 9.51, med ? mint : blush);
      if (med) cross(b, -2.39, 1.2, 0.13, 1.47);
      monitor(b, -5.28, 2.23, -1.02);
      plant(b, 6.38, 2.38);
    }
  } else if (kind === 'school') {
    b.box(wood, 0, 4.8, -5, 10.5, 4.61, 0.28);
    b.box('#206257', 0, 4.8, -4.8, 10.18, 4.29, 0.18);
    shop.sign(b.root, 'A   B   C', 0, 4.9, -4.65, 6, 2.74, '#206257', cream, '#206257');
    for (const x of [-4.4, 4.4])
      for (const z of [-1.9, 2.46]) {
        b.box('#d78c3e', x, 1.91, z, 3.64, 0.24, 1.63);
        for (const s of [-1, 1]) b.box(wood, x + 1.42 * s, 1, z, 0.16, 1.88, 1.22);
        b.box(cream, x, 2.08, z, 1.47, 0.12, 0.92);
      }
    clock(b, -6.36, 5.95, -5);
  } else if (kind === 'office') {
    for (const s of [-1, 1]) {
      if (!options.detailed) windowPane(b, s * 3.66, 5.01, -5.17, 6.17, 3.96);
      cabinet(b, s * 4.45, -2.34, 5.41, wood);
      monitor(b, s * 4.45, 2.23, -2.35);
      b.box(trim, s * 4.45, 1.4, -0.3, 2.21, 2.72, 0.48);
    }
    plant(b, 6.34, 2);
  } else if (workshop.includes(kind)) {
    if (kind !== 'warehouse') {
      b.box(ink, -2, 4.74, -4.84, 9.56, 4.46, 0.33);
      for (let i = 0; i < 7; i++) {
        const x = i * 1.23 - 5.63;
        if (i % 3 === 1) {
          b.oval(cream, x, 5.18, -4.44, 0.44, 0.44);
          b.oval(ink, x, 5.18, -4.36, 0.24, 0.24);
          b.box(cream, x, 4.19, -4.45, 0.26, 1.55, 0.14);
          continue;
        }
        b.box(gold, x, 4.42, -4.58, 0.21, 2.07, 0.14);
        b.box(i % 3 ? red : cream, x, 5.47, -4.54, i % 3 ? 0.4 : 0.92, i % 3 ? 0.83 : 0.38, 0.24, 0, 0, i % 2 ? 0.5 : 0);
      }
      cabinet(b, -2, -3.24, 9.71, red);
      if (kind === 'workshop')
        for (let j = 0; j < 2; j++) {
          b.oval(ink, -5.68 + j * 2.75, 1.56, -1.29, 1.43, 1.43, 0.76);
          b.oval('#a8b0a7', -5.68 + j * 2.75, 1.56, -0.89, 0.83, 0.83);
        }
      else for (let i = 0; i < 7; i++) b.oval(blue, i * 1.23 - 5.56, 1.36, -1.91, 0.56, 0.56, 0.37);
    }
    for (const x of kind === 'warehouse' ? [-5.3, -2.63, 2.63, 5.3] : [5.3])
      for (let i = 0; i < 3; i++) {
        b.box(i % 2 ? '#dba058' : '#c38348', x, 1.24 + 2.21 * i, -2.61, 2.56, 2.13, 3.46);
        b.box(cream, x, 1.24 + 2.21 * i, -0.86, 0.34, 2.16, 0.06);
        b.box(ink, x - 0.68, 1.58 + 2.21 * i, -0.84, 0.61, 0.35, 0.08);
      }
  }
}

function building(shop, parent, kind, palette, seed, animate, life, options) {
  const b = shop.batch(parent, 'interior', 0, 0, 0);
  const med = medical.includes(kind),
    industry = workshop.includes(kind),
    home = domestic.includes(kind);
  const wall = med ? '#ddeddb' : industry ? '#9faea9' : ['#f5cd92', '#e7ab86', '#98c1b4', '#efdaaf'][seed % 4];
  const accent = med ? '#238972' : industry ? gold : palette[1];
  b.box(wood, 0, 0.065, 0, 16, 0.13, 11.15);
  if (options.detailed) shell(shop, b, kind, options, wall, accent, home);
  else {
    for (let i = -9; i <= 9; i++)
      b.box(med ? '#d6e3da' : industry ? '#a5ada1' : i % 2 ? '#efa665' : '#eab77d', i * 0.84, 0.15, 0, 0.825, 0.06, 11);
    b.box(wall, 0, 4.13, -5.46, 16, 8.26, 0.29);
    b.box(accent, 0, 1.24, -5.28, 16, 2.4, 0.1);
    for (const s of [-1, 1]) {
      b.box(wall, 7.93 * s, 4.13, 0, 0.26, 8.26, 11.14);
      for (const z of [-3.21, 0, 3.21]) {
        b.box(cream, 7.93 * s, 4.35, z, 0.36, 4.95, 2.86);
        b.box(glass, 7.93 * s, 4.35, z, 0.46, 4.54, 2.54);
        b.box(cream, 7.93 * s, 4.35, z, 0.54, 0.13, 2.55);
        b.box(cream, 7.93 * s, 4.35, z, 0.54, 4.54, 0.12);
      }
    }
  }
  furnishing(shop, b, kind, seed, animate, life, options);
  b.finish();
  const roof = shop.batch(parent, 'folding-roof', 0, 8.46, -5.48);
  const color = home && options.detailed ? schemes[options.style][0] : home ? palette[2] : industry ? ink : accent;
  roof.box(color, 0, 0, 5.54, 16.69, 0.36, 11.94);
  // Contrasting folded lining and timber rails remain visible from inside.
  roof.box(med ? '#528981' : industry ? '#4f6569' : home ? '#a76545' : '#386070', 0, -0.19, 5.54, 16.16, 0.1, 11.18);
  for (const z of [0.14, 3.7, 7.49, 10.97]) roof.box(cream, 0, -0.28, z, 15.42, 0.13, 0.16);
  if (home) {
    for (const s of [-1, 1]) {
      roof.box(color, 0, 1.45, 5.54 + s * 2.91, 16.88, 0.22, 6.51, s * 0.46);
      roof.sheet(
        wall,
        s * 7.93,
        0.12,
        5.54,
        [
          [-5.72, 0],
          [5.72, 0],
          [0, 2.85],
        ],
        0.23,
        0,
        pi2
      );
    }
    roof.box(wood, 0, 2.92, 5.54, 17, 0.23, 0.39);
    for (let i = -10; i <= 10; i++)
      for (const s of [-1, 1]) roof.box(color, i * 0.8, 1.61, 5.54 + s * 2.91, 0.09, 0.12, 6.51, s * 0.46);
  } else {
    for (let i = -9; i <= 9; i++) roof.box(cream, i * 0.86, 0.2, 5.54, 0.08, 0.13, 11.96);
    for (const x of [-5, 4]) roof.box(cream, x, 0.74, 3.45, 3.03, 1.3, 2.44);
  }
  // One pivot carries the whole facade, including the sign and panes.
  const face = shop.batch(parent, 'folding-front', 0, 0.22, 5.71);
  face.box(wall, 0, 3.99, 0, 16, 7.98, 0.23);
  for (const s of [-1, 1]) windowPane(face, s * 4.8, 3.03, 0.14, 4.37, 4.43);
  face.box(accent, 0, 2.81, 0.19, 3.61, 5.62, 0.33);
  for (const s of [-1, 1]) {
    face.box(glass, s * 0.86, 3.4, 0.41, 1.42, 3.76, 0.19);
    face.box(gold, s * 0.28, 2.16, 0.56, 0.12, 0.81, 0.13);
  }
  if (industry) {
    for (const s of [-1, 1])
      for (let j = 0; j < 9; j++) face.box(j % 2 ? '#546979' : '#68818b', s * 4.88, 0.68 + j * 0.56, 0.67, 5.21, 0.54, 0.18);
    for (let j = -6; j <= 6; j++) face.box(ink, j * 0.96, 0.28, 0.75, 0.28, 0.58, 0.11, 0, 0, 0.49);
  }
  if (labels[kind]) {
    face.box(accent, 0, 6.76, 0.24, 15.94, 2.18, 0.34);
    shop.sign(face.root, labels[kind], 0, 6.76, 0.44, 10.96, 2.09, accent, industry ? ink : white);
    if (kind === 'school') for (const s of [-1, 1]) face.oval(gold, s * 6.6, 6.73, 0.51, 0.81, 0.81, 0.14, 0, 0, 0, 5);
    if (med)
      for (const s of [-1, 1]) {
        face.oval(white, 6.55 * s, 6.76, 0.48, 1, 1);
        cross(face, 6.55 * s, 6.76, 0.59, 1.34);
      }
  } else for (let j = -9; j <= 9; j++) face.box(j % 2 ? cream : accent, j * 0.84, 6.19, 0.69, 0.84, 0.17, 1.52, 0.34);
  if (options.detailed && home) {
    if (['heritage', 'timber'].includes(options.style)) roof.box(wood, -5.7, 2.51, 4, 1.25, 4.9, 1.46);
    for (const s of [-1, 1]) {
      face.box(wood, s * 4.8, 0.72, 0.66, 4.66, 0.56, 0.73);
      for (let i = -4; i <= 4; i++)
        face.oval(i % 2 ? '#679242' : red, 4.8 * s + i * 0.46, 1.12 + 0.09 * (i % 2), 0.84, 0.26, 0.31, 0.14);
      for (const side of [-1, 1]) face.box(color, s * 4.8 + side * 2.56, 3.03, 0.4, 0.68, 4.42, 0.18);
    }
  }
  if (options.detailed && options.time === 'night' && !industry)
    for (const s of [-1, 1]) shop.glow(face.root, s * 4.8, 3.4, 0.74, '#ffad45', 7);
  const jambs = b.root.children.filter((node) => node.name === 'near-jamb');
  const top = roof.finish(),
    front = face.finish();
  return (amount) => {
    for (const jamb of jambs) jamb.scale.y = Math.max(0.001, 1 - amount);
    top.rotation.x = (options.detailed ? -2.92 : -1.55) * amount;
    if (options.detailed) top.position.y = 8.46 - 7 * amount ** 3;
    // Fold the elevation into a slot along the threshold.
    front.rotation.x = amount * 0.87;
    front.position.y = 0.22 - 6.76 * amount;
    front.visible = amount < 1;
  };
}
export function place(shop, root, kind, x, z, palette, seed, animate, life, waterfront, options) {
  const group = shop.group(root, 'site-' + kind, x, 0, z);
  if (kind === 'gym') {
    group.position.set(x - 11, 0, z + 10);
    const hinges = gym(shop, group);
    return (f) => {
      for (const part of ['walls', 'roof']) for (const [node, axis, max] of hinges[part]) node.rotation[axis] = f * max;
    };
  }
  if (kind === 'park') {
    group.position.set(x + 12.9, 0, z - 16.92);
    park(shop, group);
    return;
  }
  if (kind === 'cafe') {
    group.position.set(x + 11, 0, z + 10);
    cafe(shop, group);
    return;
  }
  if (domestic.includes(kind) || labels[kind]) return building(shop, group, kind, palette, seed, animate, life, options);
  outside(shop, group, kind, animate, life, waterfront);
}
