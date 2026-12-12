// Interior joinery, room variants and patterned sheets.
import { cream, gold, ink, trim, red, tau } from './stock.js';
const wood = '#84492d',
  oak = '#bf7442',
  ivory = '#fff4d7',
  leaf = '#407960';
export const schemes = {
  studio: ['#61979d', '#ded3a4', '#db6855', '#353b52'],
  loft: ['#284c67', '#bbc5bd', '#cd8246', '#315576'],
  heritage: ['#a64132', '#edc882', '#b7312b', '#b77e3d'],
  timber: ['#345f52', '#cd8454', '#33685d', '#9b5136'],
  coastal: ['#188c92', '#b9ddd4', '#489abe', '#256269'],
};

// Frame actual gaps. The camera sees the live city, forest or sky behind them.
export function shell(shop, b, kind, options, wall, accent, home) {
  const { style, index, linkRooms } = options;
  const [tint, paint] = schemes[style];
  const plank = shop.batch(b.root, 'timber-floor', 0, 0, 0);
  const woodTone =
    style === 'loft' ? ['#905745', '#995e49'] : style === 'coastal' ? ['#e3bd8e', '#d7ba92'] : ['#df9d60', '#e4ab72'];
  for (let i = -9; i <= 9; i++) {
    const x = i * 0.84;
    plank.box(home ? woodTone[(i + 9) % 2] : wall, x, 0.15, 0, 0.825, 0.06, 11);
    if (home) for (let j = -1; j <= 1; j++) plank.box(wood, x, 0.184, 3.81 * j + (i % 3) * 0.54, 0.82, 0.01, 0.018);
  }
  plank.finish();
  const back = home ? paint : wall;
  if ((home && kind !== 'bathroom') || kind === 'office') {
    const win = kind === 'office' || style === 'coastal' ? 7.8 : 5.82;
    const center = kind === 'office' ? 0 : style === 'coastal' ? 3.56 : 2.92;
    const bottom = style === 'coastal' ? 2.54 : 3.1,
      top = 7.36;
    b.box(back, 0, bottom / 2, -5.46, 16, bottom, 0.3);
    b.box(back, 0, (top + 8.26) / 2, -5.46, 16, 8.26 - top, 0.3);
    for (const s of [-1, 1]) {
      const edge = center + (s * win) / 2,
        w = 8 - edge * s;
      b.box(back, (s * 8 + edge) / 2, (top + bottom) / 2, -5.46, w, top - bottom, 0.3);
      b.box(wood, edge, (top + bottom) / 2, -5.27, 0.18, top - bottom + 0.34, 0.39);
    }
    for (const y of [bottom, top]) b.box(wood, center, y, -5.18, win + 0.62, 0.21, 0.68);
    b.box(cream, center, top - 1.02, -5.27, win, 0.13, 0.22);
    for (const k of [-1, 1]) b.box(ivory, center + win * k * 0.188, (top + bottom) / 2, -5.3, 0.12, top - bottom, 0.17);
    if (style === 'heritage')
      for (let k = -4; k <= 4; k++) b.box(wood, center + k * 0.56, top - 0.51, -5.25, 0.09, 0.96, 0.16, 0, 0, 0.4);
    if (kind !== 'office') {
      const pot = shop.batch(b.root, 'window-box', center + 0.69, bottom + 0.12, -4.96);
      pot.box(red, 0, 0.26, 0, 0.78, 0.52, 0.67);
      for (let i = -1; i <= 1; i++) pot.oval(leaf, i * 0.32, 1.02, 0, 0.22, 0.62, 0.08, 0, 0, -i * 0.57);
      pot.finish();
    }
  } else b.box(back, 0, 4.13, -5.46, 16, 8.26, 0.29);
  b.box(home ? tint : accent, 0, 1.24, -5.28, 16, 2.4, 0.1);
  for (const y of [0.34, 2.45]) b.box(wood, 0, y, -5.13, 16, 0.16, 0.23);
  if (home) for (let j = -12; j <= 12; j++) b.box(wood, j * 0.63, 1.36, -5.2, 0.037, 2, 0.08);
  for (const s of [-1, 1]) {
    const connected = linkRooms && index + s >= 0 && index + s < 3;
    const x = 7.93 * s;
    if (connected) {
      // Align all thresholds with z=3.2. The landing spans the gap between lots.
      b.box(back, x, 4.13, -1.94, 0.26, 8.26, 7.22);
      // Keep the near half of the doorway on the folding facade during a tracking shot.
      const jamb = options.cutaway ? shop.batch(b.root, 'near-jamb', 0, 0, 0) : b;
      jamb.box(back, x, 4.13, 5.17, 0.26, 8.26, 0.79);
      jamb.box(wood, x, 3.23, 4.79, 0.56, 6.46, 0.19);
      if (options.cutaway) jamb.finish();
      b.box(back, x, 7.29, 3.22, 0.26, 1.94, 3.1);
      b.box(wood, x, 3.23, 1.65, 0.56, 6.46, 0.19);
      b.box(wood, x, 6.32, 3.22, 0.61, 0.28, 3.34);
      if (s === 1) {
        b.box(oak, 8.75, 0.09, 3.22, 1.84, 0.18, 3.34);
        b.box(tint, 8.75, 3.15, 1.65, 1.68, 6.3, 0.19);
        for (const z of [2.21, 4.14]) b.box(cream, 8.75, 0.21, z, 1.82, 0.06, 0.09);
      }
    } else {
      b.box(back, x, 1.18, 0, 0.26, 2.36, 11.14);
      b.box(back, x, 7.68, 0, 0.26, 1.16, 11.14);
      for (const z of [-5.18, -1.78, 1.78, 5.18]) b.box(back, x, 4.72, z, 0.28, 4.78, 0.88);
      for (const z of [-3.48, 0, 3.48]) {
        b.box(cream, x, 4.75, z, 0.49, 0.14, 2.94);
        b.box(cream, x, 4.75, z, 0.49, 4.8, 0.15);
      }
      for (const y of [2.32, 7.14]) b.box(wood, x, y, 0, 0.49, 0.18, 11.14);
    }
  }
}

function bookcase(b, x, z, h = 3) {
  for (const s of [-1, 1]) b.box(wood, x + s * 1.48, h * 0.69, z, 0.18, h * 1.36, 1.56);
  for (let j = 0; j < h; j++) {
    b.box(oak, x, 0.27 + j * 1.34, z, 3.06, 0.19, 1.66);
    for (let k = -3; k <= 3; k++) {
      const y = 0.89 + 0.24 * Math.sin(j + k);
      b.box([red, cream, trim, gold, '#619099'][(j + k + 4) % 5], x + k * 0.38, 0.38 + j * 1.34 + y / 2, z, 0.33, y, 1.19);
      b.box(cream, x + k * 0.38, 0.61 + j * 1.34, z + 0.61, 0.31, 0.065, 0.06);
    }
  }
}
function patternedRug(shop, b, x, z, w, c) {
  const rug = shop.batch(b.root, 'rug', x, 0.23, z);
  for (const [dy, k, color] of [
    [0, 1, c],
    [0.025, 0.92, ivory],
    [0.05, 0.86, c],
  ])
    rug.oval(color, 0, dy, 0, w * k, w * k * 0.55, 0.043, Math.PI / 2, 0, 0, 48);
  for (let i = 0; i < 18; i++) {
    const a = (i * tau) / 18;
    rug.box(gold, Math.cos(a) * w * 0.71, 0.083, Math.sin(a) * w * 0.38, 0.36, 0.021, 0.36, 0, 0.78);
  }
  rug.finish(false);
}
function desk(b, x, z) {
  for (const s of [-1, 1]) b.box(wood, x + s * 1.84, 1.18, z, 0.22, 2.23, 2.1);
  b.box(oak, x, 2.28, z, 4.61, 0.24, 2.38);
  b.box(cream, x, 2.45, z, 2.11, 0.12, 1.37, 0, 0.26);
  b.box(ink, x + 0.41, 2.55, z, 0.12, 0.09, 1.29, 0, -0.9);
  b.box(trim, x + 1.56, 2.88, z, 0.66, 1, 0.68);
  for (let j = -2; j <= 2; j++) b.box(j % 2 ? red : gold, x + 1.56 + j * 0.14, 3.59, z, 0.09, 1, 0.09, 0, 0, -j * 0.13);
}
function lamp(shop, b, x, y, z) {
  b.box(wood, x, y + 0.54, z, 0.18, 1.24, 0.18);
  b.sheet(
    gold,
    x,
    y + 1.01,
    z,
    [
      [-0.87, 0],
      [0.87, 0],
      [0.51, 1.22],
      [-0.51, 1.22],
    ],
    0.94
  );
  b.box(cream, x, y + 1.06, z, 0.98, 0.11, 1.05);
  shop.glow(b.root, x, y + 1.26, z + 0.58, '#ffac49', 3.91);
}
export function bedroom(shop, b, style) {
  const [color, , cloth] = schemes[style];
  const studio = style === 'studio',
    sea = style === 'coastal',
    loft = style === 'loft',
    heritage = style === 'heritage';
  if (loft) {
    // Exposed brick and a full-height bookcase above the low daybed.
    for (let row = 0; row < 10; row++)
      for (let j = 0; j < 5; j++)
        b.box(
          (row + j) % 3 ? '#a1533e' : '#ad644b',
          -7.12 + j * 1.4 + (row % 2) * 0.48,
          2.84 + 0.56 * row,
          -5.25,
          1.34,
          0.51,
          0.09
        );
    for (const x of [-7.3, -0.55]) b.box(ink, x, 4.13, -5.06, 0.19, 8.22, 0.19);
    for (const y of [3.32, 4.72]) {
      b.box(wood, -4.31, y, -4.67, 4.9, 0.16, 0.97);
      for (let j = 0; j < 10; j++)
        b.box([gold, trim, ivory, red][j % 4], -6.32 + j * 0.42, y + 0.54, -4.67, 0.37, 0.89 + 0.14 * (j % 2), 0.62);
    }
  }
  if (heritage) {
    for (let i = -1; i <= 1; i++) {
      const x = -3.8 + i * 1.22;
      b.box(wood, x, 5, -5.18, 1.1, 2.22, 0.14);
      b.box(ivory, x, 5, -5.09, 0.92, 2.07, 0.09);
      b.box(leaf, x, 4.86, -5, 0.07, 1.32, 0.04, 0, 0, i * 0.22);
      for (let j = 0; j < 5; j++)
        b.oval(
          red,
          x - i * 0.11 + 0.18 * Math.sin((j * tau) / 5),
          5.36 + 0.18 * Math.cos((j * tau) / 5),
          -4.96,
          0.13,
          0.19,
          0.07
        );
      b.oval(gold, x - i * 0.11, 5.36, -4.88, 0.13, 0.13, 0.06);
    }
  }
  if (sea) {
    for (const [radius, z, c] of [
      [1.69, -5.18, wood],
      [1.52, -5.06, ivory],
      [1.3, -4.94, '#4eaebf'],
    ])
      b.oval(c, -3.48, 5.48, z, radius, radius, 0.15);
    b.oval(gold, -3.1, 5.97, -4.83, 0.33, 0.33, 0.1);
    b.sheet(
      cream,
      -3.49,
      5.48,
      -4.8,
      [
        [-0.57, -0.31],
        [0, 0.88],
        [0, -0.31],
      ],
      0.06
    );
    b.sheet(
      red,
      -3.49,
      5.48,
      -4.8,
      [
        [-0.82, -0.41],
        [0.76, -0.41],
        [0.37, -0.8],
        [-0.41, -0.8],
      ],
      0.06
    );
  }
  if (style === 'timber') {
    for (let j = 0; j < 10; j++) b.box(j % 2 ? oak : '#af633a', -4, 2.79 + j * 0.57, -5.21, 7.77, 0.54, 0.15);
    b.box(wood, -3.86, 5.53, -5.02, 5.36, 2.97, 0.18);
    b.box('#92bcbe', -3.86, 5.53, -4.88, 5.07, 2.68, 0.09);
    b.oval(gold, -2.69, 6.13, -4.78, 0.44, 0.44);
    for (const j of [-1, 1, 0])
      b.sheet(
        j ? leaf : trim,
        -3.89 + j * 1.24,
        4.21,
        -4.74 + (1 - Math.abs(j)) * 0.1,
        [
          [-1.24, 0],
          [0, j ? 1.53 : 2.24],
          [1.24, 0],
        ],
        0.08
      );
  }
  const frame = shop.batch(b.root, 'timber-bed', sea ? 3.65 : -3.85, 0, loft ? -0.4 : -1.2);
  if (loft) frame.root.rotation.y = Math.PI / 2;
  const w = studio ? 3.54 : sea ? 5.12 : 5.72;
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) frame.box(wood, side * (w / 2 - 0.16), 0.66, end * 3, 0.34, 1.11, 0.35);
    frame.box(wood, 0, 0.88, side * 3.23, w + 0.12, 0.68, 0.29);
  }
  frame.box(oak, 0, 0.92, 0, w, 0.55, 6.59);
  frame.box(ivory, 0, 1.42, 0, w + 0.1, 0.51, 6.63);
  frame.box(wood, 0, 1.98, -3.26, w + 0.14, 3.44, 0.25);
  for (let j = 0; j < 7; j++) frame.box(oak, ((j - 3) * w) / 7, 2.12, -3.1, w / 7 - 0.06, 2.65, 0.11);
  if (heritage) {
    for (const side of [-1, 1]) {
      frame.box(wood, (side * w) / 2, 3.24, -3.22, 0.24, 6.32, 0.24);
      frame.oval(gold, (side * w) / 2, 6.58, -3.22, 0.25, 0.31, 0.32);
    }
    frame.box(wood, 0, 6.26, -3.23, w, 0.24, 0.27);
    for (let j = -4; j <= 4; j++) frame.oval(red, j * 0.61, 5.86, -3.25, 0.36, 0.53, 0.25);
  }
  for (const s of studio ? [0] : [-1, 1]) frame.box(cream, s * w * 0.238, 1.97, -2.37, w * 0.44, 0.61, 1.35, -0.19, 0, 0.03 * s);
  const quilt = shop.batch(frame.root, 'quilt', 0, 1.86, 0.96);
  quilt.box(cloth, 0, 0, 0, w + 0.24, 0.34, 4.91);
  quilt.box(cream, 0, 0.17, -2.21, w + 0.22, 0.11, 0.41);
  if (loft || sea) {
    for (let i = -3; i <= 3; i++) quilt.box(sea ? ivory : ink, 0, 0.19, i * 0.56 + 0.21, w + 0.2, 0.04, sea ? 0.24 : 0.065);
    if (loft) for (let j = -4; j <= 4; j++) quilt.box(ivory, j * 0.62, 0.2, 0, 0.058, 0.04, 4.31);
  } else if (style === 'timber') {
    for (const j of [-1, 1])
      for (let i = -4; i <= 4; i++) quilt.box(i % 2 ? gold : ivory, i * 0.58, 0.2, 1.24 * j + 0.19, 0.38, 0.04, 0.38, 0, 0.79);
  } else
    for (let j = -2; j <= 2; j++)
      for (let i = 0; i < 4; i++) {
        const x = (j * w) / 5,
          z = i * 0.96 - 1.27;
        quilt.box(i % 2 ? gold : cream, x, 0.19, z, 0.46, 0.04, 0.46, 0, 0.79);
        quilt.box(color, x, 0.225, z, 0.19, 0.04, 0.19, 0, 0.79);
      }
  quilt.finish();
  frame.finish();
  if (studio) {
    desk(b, 3.31, -3.34);
    bookcase(b, -5.94, 2.41, 4);
  } else if (sea) {
    desk(b, -4.52, -3.11);
    bookcase(b, -6, 0.26, 2);
  } else {
    bookcase(b, 5.86, -3.42, loft ? 5 : 3);
    b.box(wood, 2.59, 1.09, -3.52, 2.46, 1.93, 2.34);
    b.box(oak, 2.59, 2.11, -3.52, 2.63, 0.18, 2.48);
    lamp(shop, b, 2.59, 2.19, -3.43);
    if (loft) b.box(trim, 4.95, 0.69, 1.22, 3.78, 1.16, 1.85);
  }
  patternedRug(shop, b, sea ? -1.85 : 1.43, 2.72, 3.68, color);
}
export function lounge(shop, parent, style) {
  const [tint, , cloth] = schemes[style];
  const b = shop.batch(parent, 'cloth-lounge', 0, 0, 0);
  if (style === 'heritage' || style === 'timber') {
    for (const x of [-4.65, 0, 4.65]) {
      const w = x === 0 ? 4.71 : 3.22,
        z = x === 0 ? -3.36 : -1.31;
      const seat = shop.batch(b.root, 'timber-chair', x, 0, z);
      seat.root.rotation.y = -0.14 * x;
      seat.box(wood, 0, 1.21, 0, w, 0.28, 2.21);
      for (const s of [-1, 1]) {
        for (const k of [-1, 1]) seat.box(wood, s * (w * 0.48 - 0.12), 0.73, k * 0.92, 0.25, 1.31, 0.22);
        seat.box(oak, s * (w * 0.48 - 0.12), 1.83, 0, 0.33, 1.15, 2.22);
      }
      for (let j = -3; j <= 3; j++) seat.box(wood, (j * w) / 7, 2.66, -1.04, w / 7 - 0.14, 2.73, 0.22);
      seat.box(oak, 0, 3.96, -1.05, w, 0.22, 0.31);
      seat.box(cloth, 0, 1.52, 0.03, w - 0.66, 0.36, 1.97);
      seat.finish();
    }
    b.box(oak, 0, 1.31, 1.42, 4.53, 0.22, 2.24);
    for (const s of [-1, 1]) b.box(wood, s * 1.85, 0.79, 1.42, 0.32, 1.09, 1.72);
    b.oval(cream, 0, 1.99, 1.42, 0.65, 0.55, 0.87);
    b.oval(trim, 0, 2.49, 1.42, 0.38, 0.11, 0.63);
    for (const x of [-1.42, 1.42]) b.box(cream, x, 1.67, 1.43, 0.48, 0.49, 0.46);
  } else {
    const couch = shop.batch(b.root, 'cloth-couch', style === 'loft' ? 3 : -1.76, 0, -2.82);
    couch.root.rotation.y = style === 'loft' ? -0.58 : 0.12;
    couch.box(tint, 0, 1.01, 0, 8.06, 1.58, 3.18);
    couch.box(tint, 0, 2.33, -1.48, 8.06, 3.41, 0.54);
    for (let i = -1; i <= 1; i++) {
      couch.box(tint, i * 2.33, 1.86, 0.12, 2.28, 0.31, 2.58);
      couch.box(i ? gold : cream, i * 2.35, 2.78, -0.81, 1.61, 1.51, 0.52, -0.29, 0, 0.14 * i);
    }
    for (const s of [-1, 1]) couch.box(tint, 3.66 * s, 1.91, 0, 0.92, 1.88, 3.31);
    couch.finish();
    const x = style === 'loft' ? -2.57 : 1.46;
    b.oval(wood, x, 1.36, 1.24, 2.02, 1.34, 0.2, Math.PI / 2);
    b.box(wood, x, 0.8, 1.24, 0.61, 1.01, 0.63);
    b.box(cream, x, 1.52, 1.24, 1.48, 0.13, 1.07, 0, -0.46);
    bookcase(b, style === 'loft' ? -5.58 : 5.78, -3.71, 3);
  }
  patternedRug(shop, b, 0, 1.77, 4.32, tint);
  b.finish();
}
