import { cream, trim, ink, red, gold, tau, ring } from './stock.js';

const leaf = ['#337868', '#699b54', '#579156', '#94ad48', '#317365', '#df8134'];
const halfPi = Math.PI / 2;
const water = '#419caa',
  woodColor = '#85422d';

export function ground({ g, X, Z, ppu, rnd, washes }) {
  washes(['#dfbd85', '#d3c599', '#e7c591', '#d2b38b']);
  g.save();
  g.translate(X(0), Z(0));
  g.scale(ppu, ppu);
  const rect = (c, x, z, w, h) => {
    g.fillStyle = c;
    g.fillRect(x - w / 2, z - h / 2, w, h);
  };
  const circle = (c, x, z, r) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, z, r, 0, tau);
    g.fill();
  };
  // Brick pavement and the canal banks.
  for (let j = -47; j <= 39; j++)
    for (let i = -38; i <= 38; i++) {
      rect(['#edc98c', '#edce98', '#efd5aa', '#e7c39a'][Math.floor(rnd() * 4)], 1.61 * i + (j % 2) * 0.8, j * 0.73, 1.56, 0.69);
    }
  for (const [c, w] of [
    ['#b38a60', 7.24],
    [cream, 6.88],
    ['#75888a', 6.32],
    ['#536970', 5.86],
  ]) {
    rect(c, 0, 6, 144, w);
    rect(c, 0, 11, w, 64);
    rect(c, 0, -19.45, 120, w - 1.72);
    rect(c, 0, 24.95, 120, w - 2.5);
  }
  for (let i = -27; i <= 27; i++) {
    if (Math.abs(i) > 2) rect('#f8dfaa', i * 2.26, 6, 1.07, 0.15);
    const z = i * 2.28;
    if (z > -16 && z < 27 && Math.abs(z - 6) > 5.2) rect('#ffe2a7', 0, z, 0.16, 1);
  }
  for (let i = -3; i <= 3; i++)
    for (const side of [-1, 1]) {
      rect('#f7e7cb', 4.18 * side, 6 + i * 0.78, 1.61, 0.37);
      rect('#f7e7cb', i * 0.78, 6 + side * 4.18, 0.37, 1.61);
    }
  rect('#b7b96b', -13, 16.97, 18.8, 13.9);
  circle('#eae1af', -12.9, 16.92, 6.56);
  circle('#c78762', -12.9, 16.92, 4.62);
  circle('#fee1a1', -12.9, 16.92, 4.45);
  for (let k = 0; k < 24; k++) {
    const a = (k * tau) / 24;
    circle('#b07451', -12.9 + 4.06 * Math.cos(a), 16.92 + 4.06 * Math.sin(a), 0.112);
  }
  rect('#eae1af', -6, 16.92, 6, 2.41);
  rect('#eae1af', -19.82, 16.92, 5.83, 2.41);
  rect('#fbdfac', -11, -1, 14.22, 6.2);
  for (let i = -7; i <= 7; i++)
    for (let j = -2; j <= 2; j++) {
      g.save();
      g.translate(-11 + i * 0.86, -1 + j * 0.88);
      g.rotate(Math.PI / 4);
      rect('#d59766', 0, 0, 0.47, 0.47);
      g.restore();
    }
  for (const [w, c] of [
    [11, trim],
    [10.6, cream],
    [10.18, '#77bdb5'],
    [9.4, water],
    [8, '#337f94'],
  ])
    rect(c, 0, 33, 160, w);
  rect('#a8b96a', 0, 51, 140, 25);
  rect(cream, 0, 49, 7.24, 22);
  rect('#536970', 0, 49, 6.06, 22);
  for (let i = 0; i < 8; i++) rect('#ffe2a7', 0, 41 + i * 2.28, 0.16, 1);
  for (let i = 0; i < 380; i++) {
    const x = 128 * rnd() - 64,
      z = 28.5 + rnd() * 9;
    rect(i % 3 ? '#69b4b6' : '#c9e8cf', x, z, 0.28 + rnd() * 1.5, 0.067);
  }
  g.restore();
}

export function tree(b, x, y, z, s, index) {
  const green = leaf[index % leaf.length],
    dark = leaf[(index + 2) % 5];
  const h = (index % 3 === 1 ? 4.1 : 3) * s,
    w = (index % 3 === 1 ? 1.35 : 2.1) * s;
  b.box('#795036', x, y + h * 0.48, z, 0.33 * s, h, 0.28 * s);
  // Two intersecting die cuts, a lighter offset crown and a printed vein.
  const crown = ring(w, 2.31 * s, 32).map(([u, v], i) => {
    const scallop = 1 + Math.sin((i * tau * 7) / 32) * 0.078;
    return [u * scallop * (1 - (v * 0.067) / s), v * scallop];
  });
  b.sheet(dark, x, y + h + 0.72 * s, z, crown, 0.112, 0, 1.65);
  b.sheet(green, x, y + h + 0.55 * s, z, crown, 0.14);
  b.oval(index % 3 ? '#a7bb58' : '#6b9e4d', x - 0.42 * s, y + h + 1.02 * s, z + 0.11, 0.64 * w, 1.33 * s, 0.07, 0, 0, -0.43, 14);
  b.box('#765032', x, y + h - 0.32 * s, z + 0.17, 0.128 * s, 2.93 * s, 0.06);
  for (const t of [-1, 1]) {
    b.box('#765032', x + t * 0.42 * s, y + h - 0.25 * s + t * 0.29 * s, z + 0.17, 0.088 * s, 1.23 * s, 0.06, 0, 0, -t * 0.8);
    for (const dy of [0, 0.48])
      b.oval('#e5cf69', x + t * 0.88 * s, y + h + 0.45 * s + dy * s, z + 0.18, 0.092 * s, 0.092 * s, 0.055, 0, 0, 0, 7);
  }
}

export function lamp(b, x, z) {
  b.box(trim, x, 0.47, z, 0.43, 0.88, 0.43);
  b.box(ink, x, 2.34, z, 0.16, 4.18, 0.16);
  b.box(trim, x, 4.2, z, 0.72, 0.17, 0.72);
  b.box('#ffc363', x, 4.72, z, 0.56, 0.89, 0.56);
  for (const s of [-1, 1]) b.box(ink, x + s * 0.3, 4.7, z + 0.26, 0.08, 0.98, 0.09);
  b.box(trim, x, 5.22, z, 0.87, 0.16, 0.86);
  b.oval(gold, x, 5.47, z, 0.18, 0.23, 0.16);
}

export function garden(b, x, z, w, d, seed) {
  for (const [s, c, y] of [
    [1, '#997844', 0.18],
    [0.97, '#e8c57c', 0.33],
    [0.94, '#8eb14f', 0.43],
  ])
    b.oval(c, x, y, z, w * s, d * s, 0.21, halfPi, 0, 0, 16);
  for (let i = -3; i <= 3; i++) {
    const dx = x + (i * w) / 5;
    b.oval(leaf[(i + seed + 6) % 5], dx, 0.87, z + d * 0.53, w * 0.184, 0.48 + 0.16 * Math.sin(i * 5), 0.29, 0, i * 0.12, 0, 10);
    b.oval(i % 2 ? '#ff9a63' : cream, dx, 0.96 + 0.12 * Math.cos(i * 5), z + d * 0.53 + 0.18, 0.17, 0.17, 0.1, 0, 0, 0, 7);
  }
}

export function park(shop, parent) {
  const b = shop.batch(parent, 'park', -12.9, 0, 16.92);
  // Terraced lawn, with paths left open at the four cardinal points.
  for (const x of [-7.28, 6.5])
    for (const z of [-4.18, 4.02]) {
      garden(b, x, z, 2.94, 2.56, x < 0 ? 1 : 2);
      tree(b, x, 0.44, z, z < 0 ? 0.85 : 1.03, x < 0 ? 1 : 2);
    }
  for (const z of [-3.99, 3.99])
    for (const x of [-2.97, 2.97]) {
      for (const s of [-1, 1]) b.box(ink, x + s, 0.55, z, 0.19, 1.05, 0.67);
      b.box('#b96038', x, 1, z, 2.9, 0.2, 0.88);
      for (const h of [1.39, 1.76]) b.box('#d27838', x, h, z + Math.sign(z) * 0.48, 2.86, 0.27, 0.13);
      for (const s of [-1, 1]) b.box(ink, x + s, 1.41, z + Math.sign(z) * 0.54, 0.14, 0.9, 0.11);
    }
  for (const [c, r, y, d] of [
    [trim, 3.32, 0.22, 0.4],
    [cream, 3.17, 0.58, 0.39],
    [water, 2.86, 0.79, 0.1],
    [trim, 0.78, 1.53, 1.43],
    [gold, 0.99, 2.11, 0.19],
    [cream, 1.63, 2.43, 0.33],
    [water, 1.49, 2.61, 0.09],
    [trim, 0.31, 3.31, 1.42],
    [gold, 0.51, 4, 0.22],
  ]) {
    b.oval(c, 0, y, 0, r, r, d, halfPi);
  }
  for (let k = 0; k < 8; k++) {
    const a = (k * tau) / 8;
    const arc = Array.from({ length: 13 }, (_, i) => [0.48 + (1.89 * i) / 12, 2.54 + 0.12 * i - 0.022 * i * i]);
    b.sheet('#91d9d7', 0, 0, 0, [...arc, ...arc.map(([x, y]) => [x + 0.11, y - 0.09]).reverse()], 0.086, 0, a);
    b.oval(cream, Math.cos(a) * 2.4, 0.89, Math.sin(a) * 2.4, 0.28, 0.22, 0.1, halfPi);
  }
  b.oval(gold, 0, 4.43, 0, 0.46, 0.47, 0.38);
  b.finish();
}

export function canal(shop, parent, animate) {
  const b = shop.batch(parent, 'bridge-and-quays', 0, 0, 33);
  for (const s of [-1, 1]) {
    for (const bank of [-1, 1]) {
      b.box('#ae7954', bank * 32.5, 0.26, s * 5.33, 58, 0.55, 0.57);
      b.box(cream, bank * 32.5, 0.56, s * 5.34, 58, 0.16, 0.72);
    }
    for (let i = 0; i < 16; i++) {
      const x = (4.55 + i * 3.5) * s;
      b.box(trim, x, 0.8, -5.4, 0.37, 1.55, 0.37);
      b.box(gold, x, 1.55, -5.4, 0.47, 0.23, 0.47);
      b.box(trim, x + 1.72 * s, 1.29, -5.4, 3.55, 0.1, 0.1);
    }
    for (const z of [-5.62, 5.62]) lamp(b, s * 3.44, z);
  }
  // Plank deck bends between the two banks. Rail stanchions follow its profile.
  for (let i = -13; i <= 13; i++) {
    const z = i * 0.55,
      y = 0.13 + 1.43 * (1 - (i / 13) ** 2);
    b.box(i % 2 ? '#c27848' : '#ce8950', 0, y, z, 7.05, 0.26, 0.551, 0.029 * i);
    for (const s of [-1, 1]) {
      b.box(red, s * 3.39, y + 1.22, z, 0.26, 0.23, 0.61, 0.029 * i);
      b.box(red, s * 3.39, y + 0.42, z, 0.22, 0.15, 0.61, 0.029 * i);
      if (i % 2 === 0) {
        b.box(red, s * 3.39, y + 0.78, z, 0.29, 1.56, 0.29);
        b.box(gold, s * 3.39, y + 1.58, z, 0.35, 0.19, 0.35);
      }
    }
  }
  b.finish();
  boats(shop, parent, 33, animate, true);
}
export function boats(shop, parent, bank, animate, bridge = false) {
  for (const [index, offset] of (bridge ? [0, 2, 4, 6] : [0, 9, 15, 24, 30, 39, 45, 54]).entries()) {
    const side = index % 2 ? 1 : -1;
    const length = 55;
    const x = side * (8 + (offset % length)),
      z = bridge ? (index < 2 ? -2 : 2) : side * 2;
    const b = shop.batch(parent, 'sailboat', x, 0, bank + z);
    const base = 0;
    for (const s of [-1, 1])
      for (const dx of [-1.5, 0, 1.5]) {
        b.sheet(
          '#d8ebcf',
          dx,
          0.04,
          s * 1.06,
          [
            [-0.71, 0],
            [-0.21, 0.15],
            [0.05, 0.37],
            [0.26, 0.41],
            [0.09, 0.19],
            [0.7, 0],
          ],
          0.054
        );
      }
    b.sheet(
      woodColor,
      0,
      0.07,
      base,
      [
        [-2.88, 0.79],
        [-1.97, 0],
        [2.13, 0],
        [2.94, 0.79],
      ],
      1.25
    );
    b.box(cream, 0, 0.87, base, 5.85, 0.11, 1.38);
    b.box(trim, 0, 2.44, base, 0.13, 3.3, 0.12);
    if (animate) {
      b.box(index % 2 ? trim : red, 1.97, 1.21, 0, 0.52, 0.68, 0.43);
      b.oval('#edaa6e', 1.97, 1.78, 0, 0.37, 0.37, 0.44);
      b.oval(gold, 1.97, 2, 0, 0.51, 0.18, 0.61);
      b.box(woodColor, 1.88, 1.16, 0.45, 0.11, 2.18, 0.12, 0, 0, 0.82);
    }
    const sail = shop.batch(b.root, 'sails', 0, 0, 0);
    sail.sheet(index % 3 ? cream : '#eb764b', 0, 0.98, base, [
      [-2.37, 0.18],
      [-0.13, 0],
      [-0.13, 3.12],
    ]);
    sail.sheet(index % 3 ? red : cream, 0, 1.09, base, [
      [0.15, 0],
      [1.98, 0],
      [0.15, 2.43],
    ]);
    const node = b.finish(),
      cloth = sail.finish();
    node.userData.cameraId = 'boat:' + (index + 1);
    if (animate)
      animate((t, shot) => {
        // Re-time the existing west-bank pair together. Keep both boats
        // in their lanes, moving apart as the camera reaches the couple.
        const pass = bridge && index % 2 === 0 && shot?.background?.find(e => e.kind === 'crossing');
        if (pass) t = 3.62 + t - shot.start - pass.t;
        cloth.rotation.y = 0.26 * Math.sin(2.6 * t + index);
        const u = (t * 1.48 + offset) % 60;
        node.position.x = bridge ? side * (22 - 14.5 * Math.cos(t * 0.24 + offset * 0.77 + 0.45)) : side * (2 * u - 60);
        node.rotation.z = 0.041 * Math.sin(2 * t + index);
        node.position.y = 0.08 + 0.08 * Math.cos(2 * t + index);
      });
  }
}
// A raised embankment built from stacked contour cuts on both sides of
// the road. Leave a corridor clear for the lens looking along the bridge.
function embankment(b, side) {
  for (let level = 0; level < 4; level++) {
    const x = side * (16.4 + level * 0.9),
      y = level * 0.52,
      z = 47.55 + 0.4 * level;
    const pts = ring(11.6 - level * 1.1, 8.37 - level * 1.02, 42).map(([u, v], i) => [
      u + 0.45 * Math.cos(i * 0.82),
      v + 0.42 * Math.sin(i * 0.75),
    ]);
    b.sheet('#ba8755', x, y + 0.19, z, pts, 0.38, halfPi);
    b.sheet('#f6d18e', x, y + 0.4, z, pts, 0.07, halfPi);
    b.sheet(['#b5bb63', '#99ad54', '#83a056', '#648b4f'][level], x, y + 0.47, z, pts, 0.1, halfPi);
  }
  for (const [x, z, h, t] of [
    [9.5, 43, 0.52, 0],
    [12, 47, 1.04, 2],
    [16, 49, 2.08, 4],
    [20, 46, 2.08, 1],
    [22, 51, 2.08, 3],
    [24, 47, 2.08, 2],
  ]) {
    tree(b, x * side, h, z, 1.18, t);
  }
  for (let i = 0; i < 11; i++) {
    b.oval(i % 2 ? cream : gold, (6 + i * 0.77) * side, 0.36, 40.8 - Math.sin(i * 0.17) * 1.76, 0.28, 0.27, 0.12, 0, 0, 0, 8);
  }
}

function garland(b, z) {
  const center = -0.75;
  const height = (x) => 5.43 + 0.084 * x * x;
  const points = Array.from({ length: 19 }, (_, i) => [i * 0.42 - 3.78, height(i * 0.42 - 3.78)]);
  b.sheet(ink, center, 0, z, [...points, ...points.map(([x, y]) => [x, y + 0.065]).reverse()], 0.05);
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.8;
    b.sheet(
      [red, gold, cream, trim][(i + 4) % 4],
      center + x,
      height(x),
      z,
      [
        [-0.34, -0.34 * 0.168 * x],
        [0.34, 0.34 * 0.168 * x],
        [0.09, -0.83],
      ],
      0.05
    );
  }
}

export function streets(shop, parent, rnd) {
  const b = shop.batch(parent, 'boulevard', 0, 0, 0);
  for (const s of [-1, 1]) {
    for (const i of s < 0 ? [7.7, 16.7, 30, 43] : [22.4, 30, 43]) lamp(b, i * s, 2.43);
    for (const i of [8, 20.8, 34]) lamp(b, i * s, 9.01);
    for (const z of [13.1, 21.7]) lamp(b, 3.35 * s, z);
    for (const z of [-14, -8, -2, 12, 21, 26.38]) {
      for (let j = 0; j < 4; j++) {
        const x = s * (22.48 + j * 9.7);
        if (z === 12 || (z === -2 && j === 0) || (z < 0 && z !== -2 && j > 0) || (z === 21 && j === 0 && s > 0)) continue;
        tree(b, x, 0, z, 0.77 + rnd() * 0.58, Math.floor(6 * rnd()));
      }
    }
    for (let i = 0; i < 32; i++) {
      const x = s * (2 + i * 1.96);
      tree(b, x, 0, -32 - rnd() * 6, 0.84 + rnd() * 0.81, i);
      if (i > 13) tree(b, x, 0, 42 + rnd() * 5, 0.92 + rnd(), i + 1);
    }
    for (const i of [8, 16, 24, 33]) tree(b, i * s, 0, 26.7, 0.92, i + 1);
    embankment(b, s);
  }
  garland(b, -7.3);
  for (const x of [-19, -4.3, 22.4]) {
    garden(b, x, 0, 1.5, 1.49, 1);
    tree(b, x, 0.5, 0, 1.09, x < 0 ? 1 : 2);
  }
  // The southeast plot is reserved for the interchangeable building.
  b.finish();
}

export function horizon(shop, parent, rnd, skyline = true, night = false, animate = null) {
  // A folded backdrop with layered mountains, independent silhouetted
  // skyline, tree line and sun. Wide enough for the three-quarter views.
  const b = shop.batch(parent, 'mountains', 0, 0, 0);
  for (let level = 0; level < 3; level++) {
    const z = -104 + level * 19;
    const pts = [
      [-206, -1],
      [206, -1],
    ];
    for (let i = 50; i >= -50; i--) {
      const h = 25 - 6 * level + 3.9 * Math.sin(i * 0.58 + level) + 1.96 * Math.cos(i * 0.28) + rnd() * 3.1;
      pts.push([i * 4, h]);
    }
    b.sheet(['#aabdc1', '#699ba1', '#548881'][level], 0, 0, z, pts, 0.23);
    for (let s of [-1, 1])
      b.sheet(['#aabdc1', '#699ba1', '#548881'][level], s * (124 - level * 11), 0, -9, pts, 0.23, 0, -s * halfPi);
  }
  b.oval(night ? '#fff2c3' : '#ffbd51', -14, 31, -116, 6.6, 6.6, 0.41, 0, 0, 0, 56);
  for (const [x, y] of [
    [5, 28.2],
    [9, 30.6],
    [12, 28.7],
  ]) {
    b.sheet(
      '#405268',
      x,
      y,
      -76,
      [
        [-1.5, 0.5],
        [-0.45, 0.4],
        [0, 0.08],
        [0.52, 0.34],
        [1.38, 0.32],
        [0.47, 0.04],
        [0, -0.36],
        [-0.54, 0.06],
      ],
      0.12
    );
  }
  for (let i = -6; i <= 6; i++) {
    const x = i * 15 + 3,
      y = 30 + rnd() * 13;
    const shape = [
      [-7, 0],
      [7, 0],
      [6.5, 1.3],
      [5, 1.8],
      [3, 1.8],
      [2, 3.1],
      [0, 3.86],
      [-2.4, 3],
      [-3, 2],
      [-5, 2],
      [-6.4, 1.35],
    ];
    const cloud = shop.batch(parent, 'cloud', x, y, -94 + rnd() * 12);
    cloud.sheet(night ? '#637188' : '#fff6d9', 0, 0, 0, shape, 0.2);
    const node = cloud.finish(false);
    if (animate) animate((t) => (node.position.x = x + 6 * Math.sin(t * 0.13 + i * 0.3)));
  }
  b.finish(false);
  if (!skyline) return;
  const city = shop.batch(parent, 'skyline', 0, 0, 0);
  for (let k = 0; k < 2; k++)
    for (let i = -23; i <= 23; i++) {
      const x = i * 4.84 + 2.42 * k,
        z = -55 + k * 10 - rnd() * 3;
      const h = 4 + rnd() * 9 + (k ? 0 : 5),
        w = 3.32 + rnd() * 1.28;
      const c = ['#adc4ae', '#c0b797', '#8eaea7', '#daaa79', '#689092'][Math.floor(rnd() * 5)];
      city.box(c, x, h / 2, z, w, h, 4.2);
      city.box(cream, x, h, z, w + 0.16, 0.27, 4.32);
      city.box(c, x, h + 0.49, z, w * 0.62, 1.1, 2.9);
      for (let y = 2; y < h - 0.5; y += 1.77) city.box('#607e80', x, y, z + 2.12, w * 0.71, 0.72, 0.08);
    }
  city.finish(false);
}
