// The road print, lights and traffic sample the same centreline by arc length.
import { CatmullRomCurve3, Vector3 } from 'three';
import { cream, ink, red, trim, gold, tau } from './stock.js';
import { lamp, tree, garden } from './scenery.js';
import { rice, pine } from './outdoors.js';

export function plotsFor(config, catalog) {
  const map = catalog.maps[config.kind],
    sites = config.sites ?? map.defaults;
  const coords = config.linkRooms ? catalog.links : config.layout === 'districts' ? catalog.layouts[config.kind] : map.plots;
  return sites.map((id, i) => {
    const [x, z, yaw = 0, h = 0] = coords[i];
    return [id, x, map.waterfront?.[id] ?? z, map.waterfront?.[id] ? 0 : yaw, h];
  });
}

export function roadPlan(theme, connected) {
  const paths = {
    canal: [
      [-68, 6],
      [68, 6],
    ],
    alley: [
      [0, 68],
      [-1.1, 43],
      [0.81, 30],
      [-0.5, 15],
      [0, 5],
    ],
    farm: [
      [-66, 24],
      [-38, 19],
      [-25, 6],
      [-7, 9],
      [8, 14],
      [18, 19],
      [38, 20],
      [68, 14],
    ],
    mountain: [
      [-66, 13],
      [-43, 16],
      [-31, 9],
      [-12, 18],
      [0, 12],
      [8, 19],
      [9, 35],
      [6, 47],
      [2, 65],
    ],
    sea: [
      [-65, -1],
      [-40, 2],
      [-20, 5],
      [0, 5],
      [21, 8],
      [45, 6],
      [68, 4],
    ],
    factory: [
      [-66, 25],
      [-32, 16],
      [5, 8],
      [40, 0],
      [66, -8],
    ],
    district: [
      [-66, 33],
      [-30, 29],
      [-13, 21],
      [0, 18],
      [18, 21],
      [41, 32],
      [66, 33],
    ],
  };
  // This lane terminates at the market. Bikes turn around in the forecourt.
  const circle = theme === 'city' && !connected;
  const points = circle
    ? Array.from({ length: 24 }, (_, i) => [13 * Math.sin((tau * i) / 24), 6 + 12 * Math.cos((tau * i) / 24)])
    : connected
      ? [
          [-66, 12],
          [-27, 7],
          [1, 5],
          [28, 8],
          [66, 14],
        ]
      : paths[theme];
  const curve = new CatmullRomCurve3(
    points.map(([x, z]) => new Vector3(x, 0, z)),
    circle
  );
  const length = curve.getLength();
  function sample(d, side = 0) {
    const u = (((d % length) + length) % length) / length;
    const p = curve.getPointAt(u),
      v = curve.getTangentAt(u);
    return { x: p.x - v.z * side, z: p.z + v.x * side, yaw: -Math.atan2(v.z, v.x) };
  }
  function transit(distance, lane) {
    const radius = Math.abs(lane),
      arc = Math.PI * radius;
    const u = (distance + (lane < 0 ? length + arc : 0)) % (length * 2 + arc);
    if (u < length) return sample(u, radius);
    if (u > length + arc) {
      const back = sample(2 * length + arc - u, -radius);
      back.yaw += Math.PI;
      return back;
    }
    const end = sample(length - 0.00001),
      angle = (u - length) / radius;
    const forward = radius * Math.sin(angle),
      right = radius * Math.cos(angle);
    return {
      x: end.x + forward * Math.cos(end.yaw) + right * Math.sin(end.yaw),
      z: end.z - forward * Math.sin(end.yaw) + right * Math.cos(end.yaw),
      yaw: end.yaw + angle,
    };
  }
  return { theme, length, sample, circle, connected, transit };
}

export function printDistrict({ g, X, Z, ppu, rnd }, road, plots, night, rain) {
  const { theme, sample, length } = road;
  g.save();
  g.translate(X(0), Z(0));
  g.scale(ppu, ppu);
  function line(pts, c, w, dash = []) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.setLineDash(dash);
    g.beginPath();
    for (const [x, z] of pts) g.lineTo(x, z);
    g.stroke();
    g.setLineDash([]);
  }
  function field(col, x, z, w, h) {
    g.fillStyle = col;
    g.fillRect(x - w / 2, z - h / 2, w, h);
  }
  const rural = ['farm', 'mountain'].includes(theme);
  const organic = rural || theme === 'alley';
  // Erase the default street grid only on land, preserving the shoreline.
  const base = {
    alley: '#cc9463',
    farm: '#a0ac56',
    city: '#636f78',
    mountain: '#738653',
    district: '#9fa765',
    factory: '#aa9273',
    sea: '#f2c97f',
  }[theme];
  field(base, 0, -68, 140, theme === 'sea' ? 174 : 270);
  if (theme === 'alley' || theme === 'city' || theme === 'district') {
    for (let j = -42; j < 69; j++)
      for (let k = -23; k <= 23; k++) {
        field(j % 2 ? '#e4c5a835' : '#503a2321', k * 2.85 + (j % 2) * 1.42, j * 1.08, 2.76, 0.98);
      }
  }
  for (let i = 0; i < 5100; i++)
    field(
      i % 2 ? '#ffda992f' : '#44280c23',
      rnd() * 128 - 64,
      rnd() * (theme === 'sea' ? 79 : 129) - 65,
      rnd() * 0.98 + 0.17,
      0.05 + rnd() * 0.21
    );
  if (theme === 'city') {
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8;
      line(
        [
          [0, 6],
          [Math.sin(a) * 79, 6 + Math.cos(a) * 79],
        ],
        '#acaca0',
        8.4
      );
      line(
        [
          [0, 6],
          [Math.sin(a) * 79, 6 + Math.cos(a) * 79],
        ],
        '#303f50',
        6.7
      );
      line(
        [
          [0, 6],
          [Math.sin(a) * 79, 6 + Math.cos(a) * 79],
        ],
        '#e0b572',
        0.12,
        [1.26, 1.58]
      );
    }
  }
  if (theme === 'farm') {
    const river = Array.from({ length: 150 }, (_, i) => [i - 75, 34 + 6 * Math.sin(i * 0.093) + 0.08 * (i - 75)]);
    for (const [c, w] of [
      ['#778c45', 14],
      ['#ebc677', 12],
      [cream, 10],
      ['#51a7ab', 9.4],
      ['#327d89', 7],
    ])
      line(river, c, w);
    for (const [x, z] of river) field('#b3e5cb', x, z + 4 * rnd() - 2, 0.94, 0.1);
  }
  if (theme === 'district')
    for (const [color, r] of [
      ['#b5c879', 14],
      [cream, 11.4],
      ['#dd9656', 10.9],
      ['#f0d3a7', 10.46],
      ['#94b85f', 7],
    ]) {
      g.fillStyle = color;
      g.beginPath();
      g.arc(0, 4, r, 0, tau);
      g.fill();
    }
  for (const [id, x, z, a, h] of plots) {
    if (theme === 'sea' && z > 0) continue;
    const from = [x + Math.sin(a) * 5, z + Math.cos(a) * 5];
    let best = Infinity,
      to;
    for (let s = 0; s < length; s++) {
      const p = sample(s),
        dist = Math.hypot(p.x - from[0], p.z - from[1]);
      if (dist < best) {
        best = dist;
        to = [p.x, p.z];
      }
    }
    line([from, to], cream, 3.84);
    line([from, to], '#d7a573', 3.46);
    if (!h) {
      g.save();
      g.translate(x, z);
      g.rotate(-a);
      field('#986943', 0, 0, 17.1, 12.32);
      field('#f1d4a1', 0, 0, 16.88, 12);
      g.restore();
    }
  }
  const path = Array.from({ length: 320 }, (_, i) => {
    const p = sample((length * i) / 320);
    return [p.x, p.z];
  });
  if (road.circle) path.push(path[0]);
  const width = theme === 'alley' ? 4.8 : rural ? 5.5 : 6.65;
  for (const [c, w] of [
    [organic ? '#9d734d' : '#9c9681', width + 3.6],
    [organic ? '#e5c395' : '#dbccac', width + 3.28],
    [cream, width + 0.45],
    [organic ? '#bb8150' : rain ? '#28394a' : '#475c67', width],
  ])
    line(path, c, w);
  if (!organic) line(path, '#efd991', 0.12, [1.28, 1.62]);
  for (let i = 0; i < length; i += 0.9) {
    const p = sample(i);
    g.save();
    g.translate(p.x, p.z);
    g.rotate(-p.yaw);
    for (const s of [-1, 1]) field(organic ? '#55382155' : '#fff7de80', 0, s * (width / 2 + 0.79), 0.08, 1.43);
    if (rain && i % 14 < 3.4) {
      for (let j = 0; j < 15; j++)
        field(j % 2 ? '#ffb85c78' : '#78cce483', rnd() * 1.86, rnd() * 6 - 3, 0.11 + rnd() * 0.7, 0.12);
    }
    g.restore();
  }
  if (theme === 'factory') {
    for (const z of [30, 32]) {
      line(
        [
          [-70, z + 8],
          [70, z - 8],
        ],
        ink,
        0.27
      );
      line(
        [
          [-70, z + 8.2],
          [70, z - 7.8],
        ],
        cream,
        0.08
      );
    }
  }
  g.restore();
}

function podium(b, x, z, a, h, foliage) {
  // The landing, hillside and foliage share the stairs' local axes.
  // World-aligned hedges on a rotated plot used to grow across the steps.
  const point = (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z + v * Math.cos(a) - u * Math.sin(a)];
  const steps = Math.round(h / 0.7);
  for (let j = 0; j < steps; j++) {
    const w = 10.55 + (steps - j) * 0.16,
      d = 11.4 + (steps - j) * 0.53;
    const [cx, cz] = point(0, 7.86 - d);
    const soil = ['#577249', '#7d9049', '#76944c'][j % 3];
    b.oval(soil, cx, j * 0.7 + 0.25, cz, w, d, 0.5, Math.PI / 2, a, 0, 12);
    b.oval('#bcac63', cx, j * 0.7 + 0.53, cz, w + 0.09, d + 0.09, 0.11, Math.PI / 2, a, 0, 12);
    b.oval(j % 2 ? '#8c9b4f' : '#a6b45f', cx, j * 0.7 + 0.64, cz, w + 0.13, d + 0.16, 0.12, Math.PI / 2, a, 0, 12);
  }
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const [xx, zz] = point(sign * (6.9 + j * 0.72), 4.38 - j * 3.26);
      pine(foliage, xx, zz, 4.38 + j * 0.89, h - 0.2);
    }
    for (let j = 0; j < 8; j++) {
      const u = sign * (3.72 + j * 0.66),
        v = 11.93 * Math.sqrt(1 - (u / 10.71) ** 2) - 4.07;
      const [xx, zz] = point(u, v);
      b.oval(j % 2 ? '#678936' : '#a5b853', xx, h - 0.42, zz, 1.48, 1.19, 1.27, 0, a);
    }
  }
  for (let j = 0; j < steps * 2; j++) {
    const offset = 7.84 + j * 0.52,
      y = h - j * 0.35;
    const [xx, zz] = point(0, offset);
    b.box('#845a3c', xx, y / 2, zz, 3.8, y, 0.61, 0, a);
    b.box('#e5ae73', xx, y, zz, 4.08, 0.12, 0.62, 0, a);
    for (const s of [-1, 1]) {
      const ax = xx + s * 1.8 * Math.cos(a),
        az = zz - s * 1.8 * Math.sin(a);
      if (j % 3 === 0) b.box(trim, ax, y + 0.66, az, 0.18, 1.42, 0.18);
      b.box(cream, ax, y + 1.41, az, 0.18, 0.18, 0.66, 0.59, a);
    }
  }
}

export function landmarks(shop, root, road, plots, animate, night) {
  const { theme, length, sample } = road;
  const b = shop.batch(root, 'town-square', 0, 0, 0);
  const foreground = shop.batch(root, 'street-lights', 0, 0, 0);
  for (const [, x, z, a, h] of plots) if (h) podium(b, x, z, a, h, foreground);
  for (let d = 2; d < length; d += theme === 'alley' ? 6.68 : 11.6) {
    for (const s of [-1, 1]) {
      const p = sample(d, s * (theme === 'alley' ? 3.98 : 5.26));
      if (plots.some(([, x, z]) => Math.hypot(p.x - x, p.z - z) < 9.8)) continue;
      if (theme === 'mountain') pine(foreground, p.x, p.z, 4.28 + 1.24 * Math.sin(d));
      else if (theme === 'farm') tree(foreground, p.x, 0, p.z, 0.73, 2);
      else {
        lamp(foreground, p.x, p.z);
        if (night) shop.glow(foreground.root, p.x, 4.77, p.z, '#ffb84d', 2.11);
      }
    }
  }
  if (theme === 'city' && !road.connected) {
    const b = foreground;
    // Civic island, tiled clock dial, illuminated radial fins and a copper spire.
    for (const [r, c, h] of [
      [7.84, cream, 0.26],
      [7.43, trim, 0.47],
      [6.83, '#4ca9ae', 0.58],
      [3.2, cream, 0.92],
      [2.87, trim, 1.2],
    ])
      b.oval(c, 0, h / 2, 6, r, r, h, Math.PI / 2, 0, 0, 48);
    for (let i = 0; i < 20; i++) {
      const a = (i * tau) / 20,
        h = 3 + 2.45 * Math.cos(a * 4);
      b.box(gold, 6.56 * Math.sin(a), 0.59, 6 + 6.56 * Math.cos(a), 0.28, 0.15, 0.62, 0, a);
      b.sheet(
        i % 2 ? cream : '#77daca',
        2.45 * Math.sin(a),
        1,
        6 + 2.45 * Math.cos(a),
        [
          [-0.35, 0],
          [0.35, 0],
          [0, h],
        ],
        0.14,
        -0.31,
        a
      );
    }
    b.sheet(
      gold,
      0,
      1,
      6,
      [
        [-1.18, 0],
        [1.18, 0],
        [0, 9.6],
      ],
      1.16
    );
    b.oval(cream, 0, 10.5, 6, 0.75, 0.75, 1.17);
    shop.glow(b.root, 0, 10.5, 6, '#ffbb51', 4.2);
  }
  if (theme === 'alley') {
    const b = foreground;
    for (let j = 0; j < 6; j++) {
      const z = 13 + j * 5.62;
      for (const s of [-1, 1]) b.box(ink, s * 5.36, 4.38, z, 0.18, 8.76, 0.18);
      for (let i = -6; i <= 6; i++) {
        const x = i * 0.836,
          y = 7.18 + x * x * 0.062;
        b.box(ink, x, y, z, 0.96, 0.067, 0.08, 0, 0, 0.12 * x);
        if (i % 2 === 0) {
          b.oval((i + j) % 3 ? red : gold, x, y - 0.64, z, 0.48, 0.65, 0.61);
          for (const s of [-1, 1]) b.box(gold, x, y - 0.64 + s * 0.58, z, 0.52, 0.15, 0.64);
          b.box(red, x, y - 1.51, z, 0.09, 0.57, 0.1);
          shop.glow(b.root, x, y - 0.64, z, '#ffb856', 1.45);
        }
      }
    }
  }
  if (theme === 'district' && !road.connected) {
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8;
      garden(b, 5.58 * Math.cos(a), 4 + 5.58 * Math.sin(a), 1.74, 1.42, i);
    }
    tree(foreground, 0, 0, 5, 1.35, 3);
  }
  if (theme === 'factory') {
    for (let x = -60; x < 60; x += 1.18) b.box('#674731', x, 0.068, 31 - x * 0.114, 0.38, 0.14, 3.37, 0, 0.114);
    for (const z of [30, 32]) b.box(ink, 0, 0.21, z, 122, 0.2, 0.22, 0, 0.114);
    const train = shop.batch(root, 'freight', 0, 0, 31);
    train.root.userData.cameraId = 'train';
    for (let j = 0; j < 5; j++) {
      const x = j * 8.4;
      train.box(ink, x, 0.96, 0, 8.48, 0.44, 3.6);
      train.box([trim, red, '#438888', gold, '#a04132'][j], x, 2.74, 0, 7.96, 3.2, 3.42);
      for (let i = -5; i <= 5; i++) train.box('#eccb8a', x + i * 0.69, 2.76, 1.74, 0.1, 3.08, 0.09);
      for (const s of [-1, 1]) train.oval(ink, x + s * 2.55, 0.78, 1.55, 0.62, 0.62, 0.4);
    }
    const n = train.finish();
    n.rotation.y = 0.114;
    if (animate)
      animate((t) => {
        const x = 81 - ((t * 6.85 + 76) % 201);
        n.position.set(x, 0, 31 - 0.114 * x);
      });
  }
  if (theme === 'farm') {
    for (const x of [-25, -18, -12, 0]) rice(b, x, 18.7, 5.47, 6.52);
    for (let i = 0; i < 36; i++) {
      const x = i * 1.58 - 28;
      if (Math.abs(x + 8) < 3) continue;
      const z = 34 + 6 * Math.sin((x + 75) * 0.093) + 0.08 * x;
      for (const side of [-1, 1]) {
        b.oval(i % 2 ? '#639049' : '#94b357', x, 0.42, z + side * 6.67, 1.15, 0.81, 1.06);
        if (i % 6 === 0 && side < 0) tree(b, x, 0, z + side * 6.85, 0.9, i);
      }
    }
    // A lane across the low meadows, continuing to the south bank.
    for (let j = 0; j < 35; j++) {
      const z = 12 + j * 0.98,
        h = 0.24 + 1.4 * Math.sin((Math.PI * j) / 34);
      b.box(j % 2 ? '#92553b' : '#aa674b', -8, h, z, 4.34, 0.32, 1.03);
      for (const s of [-1, 1]) {
        if (j % 3 === 0) b.box(trim, -8 + 2 * s, h + 0.78, z, 0.21, 1.69, 0.21);
        b.box(gold, -8 + 2 * s, h + 1.56, z, 0.17, 0.13, 1.05);
      }
    }
  }
  foreground.finish();
  b.finish();
}
