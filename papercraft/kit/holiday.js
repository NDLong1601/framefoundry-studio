import { Group } from 'three';
import { paperShop, cream, red, gold, ink, trim } from './world/stock.js';
import { ease } from './expression.js';

// The same small figure is seen inside the box and later hanging by its cord.
function calf(shop, parent, hat) {
  const b = shop.batch(parent, 'woolly-calf', 0, 0, 0);
  const fur = '#bc5b2d',
    honey = '#e38a3d';
  b.oval(fur, 0, -0.21, 0, 0.26, 0.23, 0.31);
  for (const s of [-1, 1]) {
    b.oval(ink, 0.145 * s, -0.4, 0, 0.085, 0.074, 0.22);
    b.oval(honey, 0.31 * s, 0.104, 0, 0.13, 0.086, 0.14, 0, 0, s * 0.26);
    b.sheet(
      cream,
      0,
      0,
      0.06,
      [
        [s * 0.22, 0.21],
        [s * 0.48, 0.41],
        [s * 0.416, 0.216],
        [s * 0.24, 0.118],
      ],
      0.09
    );
  }
  b.oval(fur, 0, 0.085, 0.1, 0.33, 0.29, 0.21);
  b.box(hat, 0, -0.171, 0.21, 0.49, 0.108, 0.074);
  b.box(hat, 0.16, -0.27, 0.21, 0.11, 0.21, 0.073, 0, 0, 0.22);
  b.oval('#ffbc79', 0, -0.018, 0.245, 0.218, 0.132, 0.091);
  for (const s of [-1, 1]) {
    b.oval('#753922', s * 0.078, -0.016, 0.306, 0.024, 0.033, 0.032);
    b.oval('#301e29', s * 0.176, 0.117, 0.22, 0.041, 0.059, 0.06);
    b.oval('#ffffff', s * 0.176 - 0.009, 0.137, 0.255, 0.013, 0.014, 0.016);
  }
  for (let i = -2; i <= 2; i++)
    b.oval(i % 2 ? honey : '#f19b4a', i * 0.092, 0.236, 0.234, 0.065, 0.136, 0.04, 0, 0, 0.24 * i);
  b.sheet(
    hat,
    0,
    0.26,
    0.26,
    [
      [-0.242, 0],
      [-0.12, 0.237],
      [0.12, 0.297],
      [0.32, 0.1],
      [0.153, 0.132],
      [0.205, 0],
    ],
    0.106
  );
  b.oval(cream, 0.315, 0.357, 0.32, 0.073, 0.076, 0.08);
  b.oval(cream, 0, 0.274, 0.324, 0.256, 0.054, 0.06);
  return b.finish();
}
export function holiday(H) {
  const shop = paperShop(H);
  function adventBox(p) {
    const node = new Group();
    const box = shop.batch(node, 'calendar', 0, 0, 0);
    const navy = '#103653';
    box.box(navy, 0, 1.87, -0.16, 5.46, 3.74, 0.34);
    box.box(gold, 0, 1.87, 0.02, 5.35, 3.61, 0.05);
    box.box('#402b32', 0, 1.87, 0.06, 5.27, 3.53, 0.06);
    if (p.legs) {
      box.box('#955433', 0, -0.08, 0.08, 5.72, 0.16, 0.99);
      for (const side of [-1, 1]) box.box('#693924', 2.32 * side, -0.32, 0.08, 0.29, 0.39, 0.68);
    }
    const doors = [];
    node.userData.cells = new Map();
    for (let i = 0; i < 24; i++) {
      const x = ((i % 6) - 2.5) * 0.87,
        y = 1.87 + (1.5 - Math.floor(i / 6)) * 0.87;
      const panel = shop.batch(node, 'door-' + (i + 1), x - 0.42, y, 0.53);
      panel.box(i % 3 ? navy : trim, 0.42, 0, 0, 0.837, 0.84, 0.054);
      const opening = p.openings.find((k) => k.day === i + 1);
      const bottom = opening?.hinge === 'bottom';
      const knobX = bottom ? 0.42 : 0.739,
        knobY = bottom ? 0.346 : 0;
      panel.oval(gold, knobX, knobY, 0.038, 0.039, 0.039, 0.045);
      if (opening?.by) {
        panel.oval(ink, knobX, knobY, 0.084, 0.046, 0.046, 0.098);
        panel.oval(gold, knobX, knobY, 0.153, 0.076, 0.076, 0.06);
      }
      const door = panel.finish();
      shop.sign(door, String(i + 1), 0.385, 0, 0.034, 0.551, 0.516, i % 3 ? navy : trim, cream, gold);
      if (!opening) continue;
      const toy = calf(shop, node, opening.carry ? red : [red, trim, '#962238'][i % 3]);
      toy.scale.setScalar(0.69);
      toy.position.set(x, y, 0.16);
      const hinge = bottom ? shop.group(node, 'hinge', x, y - 0.42, 0.53) : door;
      if (bottom) {
        hinge.add(door);
        door.position.set(-0.42, 0.42, 0);
      }
      const knob = shop.group(door, 'knob', knobX, knobY, 0.183);
      const cell = { door, hinge, knob, toy, opening };
      node.userData.cells.set(i + 1, cell);
      doors.push(cell);
    }
    box.finish();
    node.userData.tick = (time) => {
      for (const { door, hinge, toy, opening } of doors) {
        const dt = time - opening.t;
        if (opening.by) {
          const u = ease(dt, 0, 0.56) - (opening.close === undefined ? 0 : ease(time - opening.close, 0, 0.56));
          if (hinge === door) door.rotation.y = -2.42 * u;
          else hinge.rotation.x = 2.31 * u;
          toy.visible = !opening.carry || time < opening.carry.take;
          continue;
        }
        door.rotation.y = -1.76 * ease(dt, 0, 0.39);
        const out = ease(dt, 0.27, 0.72);
        toy.position.z = 0.16 + 0.97 * out;
        toy.rotation.y = 0.16 * Math.sin(dt * 5) * out * Math.exp(-Math.max(0, dt - 1));
      }
    };
    return { node, height: 3.74 };
  }
  function treeCharm() {
    const node = new Group();
    const peg = shop.batch(node, 'hook', 0, 0, 0);
    peg.oval(gold, 0, 0, 0, 0.065, 0.065, 0.06);
    const hook = peg.finish();
    const cord = shop.batch(node, 'swing', 0, 0, 0);
    for (const s of [-1, 1]) cord.box(gold, s * 0.069, -0.36, 0, 0.027, 0.746, 0.032, 0, 0, -s * 0.185);
    const swing = cord.finish();
    const toy = calf(shop, swing, red);
    toy.position.y = -1.26;
    toy.scale.setScalar(1.31);
    node.userData.charm = { hook, swing, toy };
    node.userData.tick = (t) => {
      swing.rotation.z = 0.238 * Math.sin(3.12 * t);
      toy.rotation.y = 0.32 * Math.sin(2.46 * t);
    };
    return { node, height: 1.92 };
  }
  function stool() {
    const node = new Group();
    const seat = shop.batch(node, 'stool', 0, 0, 0);
    for (const side of [-1, 1]) {
      for (const z of [-0.29, 0.29])
        seat.box('#874129', side * 0.51, 0.47, z, 0.14, 0.95, 0.14, 0, 0, side * 0.1);
      seat.box(gold, side * 0.53, 0.27, 0, 0.09, 0.09, 0.66);
    }
    seat.box(ink, 0, 0.855, 0, 1.51, 0.15, 0.88);
    seat.box('#df9140', 0, 0.966, 0, 1.62, 0.13, 0.96);
    seat.finish();
    return { node, height: 1.031 };
  }
  return { adventBox, treeCharm, stool };
}
