import * as THREE from 'three';

const ease = (t, a, b) => THREE.MathUtils.smoothstep(t, a, b);
const lerp = THREE.MathUtils.lerp;
const tint = {
  paper: '#f4dfbc', trim: '#9d6746', teal: '#6e9ba4', blue: '#badbe0',
  dark: '#292d36', rim: '#55525a', coffee: '#825035', ice: '#a5e2eb',
};
const materials = new Map();
function mat(color) {
  if (!materials.has(color)) {
    materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.96 }));
  }
  return materials.get(color);
}
function solid(parent, geometry, color, x, y, z) {
  const part = new THREE.Mesh(geometry, mat(color));
  part.position.set(x, y, z);
  part.castShadow = part.receiveShadow = true;
  parent.add(part);
  return part;
}
const box = (parent, color, x, y, z, w, h, d) =>
  solid(parent, new THREE.BoxGeometry(w, h, d), color, x, y, z);
const tube = (parent, color, x, y, z, top, bottom, height, open = false) =>
  solid(parent, new THREE.CylinderGeometry(top, bottom, height, 24, 1, open), color, x, y, z);

function cup(parent, x, y, z, scale = 1) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.scale.setScalar(scale);
  parent.add(group);
  tube(group, tint.dark, 0, .55, 0, .47, .34, 1.08, true);
  tube(group, tint.coffee, 0, .94, 0, .425, .425, .045);
  tube(group, tint.rim, 0, 1.07, 0, .48, .47, .08);
  tube(group, '#1a1c24', 0, .065, 0, .357, .34, .13);
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    const fold = box(group, '#3c3f48', Math.sin(a) * .355, .26, Math.cos(a) * .355, .065, .27, .044);
    fold.rotation.y = a;
  }
  const lid = new THREE.Group();
  lid.position.set(0, 1.115, -.34);
  group.add(lid);
  tube(lid, tint.dark, 0, .055, .34, .46, .48, .14);
  tube(lid, '#3f4652', 0, .145, .34, .40, .45, .06);
  box(lid, '#858e99', 0, .185, .55, .24, .036, .12);
  return {group, lid};
}

function counter({ office = false, width = 5.1 } = {}) {
  const node = new THREE.Group();
  box(node, tint.trim, 0, 2.04, 0, width, .25, 1.82);
  box(node, tint.paper, 0, 2.19, 0, width + .11, .075, 1.88);
  box(node, office ? '#456e77' : '#729a89', 0, 1.78, .76, width - .3, .3, .13);
  for (const x of [-width / 2 + .22, width / 2 - .22]) {
    for (const z of [-.66, .66]) box(node, tint.trim, x, .99, z, .24, 1.98, .24);
  }
  if (office) {
    const screen = box(node, '#526875', -1.3, 2.59, -.22, 1.59, .78, .09);
    screen.rotation.x = -.22;
    box(node, '#526875', -1.3, 2.26, .04, 1.6, .09, .68);
    box(node, '#dba861', 1.24, 2.285, .11, 1.06, .11, .76);
  }
  return { node, height: office ? 3 : 2.23 };
}

function fridge() {
  const node = new THREE.Group();
  const w = 2.95, h = 4.8, d = 1.65;
  for (const x of [-1.36, 1.36]) box(node, tint.teal, x, h / 2, 0, .23, h, d);
  for (const y of [.14, 4.67]) box(node, tint.blue, 0, y, 0, w, .23, d);
  box(node, '#8ebdc8', 0, 2.40, -.75, 2.64, 4.37, .14);
  for (const y of [1.20, 2.42, 3.53]) box(node, '#eff0e5', 0, y, 0, 2.55, .085, 1.47);
  for (const [x,y,c] of [[-.78,1.44,'#d39953'],[.73,3.79,'#b16557'],[.16,3.75,'#e7d2ac']]) {
    tube(node, c, x, y, -.33, .21, .24, .4);
    tube(node, tint.paper, x, y + .22, -.33, .22, .22, .06);
  }
  const door = new THREE.Group();
  door.position.set(-1.47, 0, .85);
  node.add(door);
  box(door, tint.teal, 1.47, 2.38, .08, 2.96, 4.69, .2);
  box(door, tint.blue, 1.47, 2.40, .188, 2.74, 4.47, .08);
  box(door, '#84adb7', 1.47, 3.2, .237, 2.7, .085, .07);
  box(door, '#425b66', 2.55, 2.69, .31, .14, .66, .17);
  box(door, tint.paper, .71, 3.81, .25, .45, .55, .05).rotation.z = .14;
  const drink = cup(node, 0, 2.46, .20, .81);
  node.userData.tick = (t) => {
    const first = ease(t, 1.79, 2.24) - ease(t, 3.16, 3.69);
    const morning = ease(t, 4.57, 5.01) - ease(t, 5.85, 6.31);
    const cutaway = .72 * (ease(t, 11.42, 11.83) - ease(t, 12.89, 13.43));
    door.rotation.y = -(first + morning + cutaway) * 1.87;
    drink.group.visible = t >= 2.20 && (t < 5.61 || t >= 11.44);
    drink.group.position.z = lerp(1.41, .20, ease(t, 2.20, 2.87)) + .92 * ease(t, 5.0, 5.58) * (t < 5.61);
  };
  return {node, height: 4.8};
}

function brew({mode}) {
  const node = new THREE.Group();
  const drink = cup(node, 0, 0, 0);
  const jug = new THREE.Group();
  node.add(jug);
  if (mode === 'first' || mode === 'hot') {
    tube(jug, '#a45b42', 0, .42, 0, .42, .31, .81);
    tube(jug, tint.paper, 0, .81, 0, .44, .42, .09);
    box(jug, '#a45b42', -.46, .49, 0, .28, .11, .16);
    box(jug, '#a45b42', -.56, .35, 0, .10, .30, .16);
    box(jug, '#a45b42', -.46, .20, 0, .28, .11, .16);
    const spout = box(jug, '#bc785e', .36, .76, 0, .34, .13, .27);
    spout.rotation.z = .35;
  }
  const stream = tube(node, '#915133', 0, 1.38, 0, .064, .083, .66);
  const cubes = Array.from({length: 3}, () => box(node, tint.ice, 0, 0, 0, .32, .29, .33));
  const wisps = Array.from({length: 4}, (_, i) => {
    return tube(node, ['#f6e8d3','#e7d4bd'][i % 2], 0, 0, 0, .055, .085, .28);
  });
  node.userData.tick = (t) => {
    const opening = mode === 'first' ? 1 - ease(t, 1.13, 1.50)
      : mode === 'morning' ? ease(t, 5.11, 5.50)
      : mode === 'hot' ? 1 - ease(t, 17.26, 17.56)
      : mode === 'ice' ? 1 : 0;
    drink.lid.rotation.x = -1.79 * opening;
    const starts = mode === 'first' ? .12 : 16.57;
    const ends = mode === 'first' ? .97 : 17.13;
    const tilt = ease(t, starts - .11, starts + .15) - ease(t, ends - .08, ends + .22);
    jug.visible = (mode === 'first' || mode === 'hot') && t < ends + .33;
    jug.position.set(lerp(-1.05, -.54, tilt), lerp(1.29, 1.05, tilt), .01);
    jug.rotation.z = -.79 * tilt;
    stream.visible = jug.visible && tilt > .60;
    const officeSip = mode === 'office' ? ease(t, 17.90, 18.31) - ease(t, 18.50, 18.88) : 0;
    drink.group.position.set(-.52 * officeSip, .78 * officeSip, -.12 * officeSip);
    drink.group.rotation.z = .42 * officeSip;
    for (const [i, cube] of cubes.entries()) {
      const age = (t - 14.78 - .13 * i) / .42;
      cube.visible = mode === 'ice' && age >= 0 && age <= 1;
      cube.position.set((i - 1) * .24 + .27 * (1 - age), 1.01 + 1.49 * (1 - age ** 2), .14 + .04 * i);
      cube.rotation.set(age * 2 + i, i + age * 2, -.62 * i + age * 3);
    }
    for (const [i, wisp] of wisps.entries()) {
      const u = (t * .85 + .23 * i) % 1;
      wisp.visible = (mode === 'hot' || mode === 'first') && t > starts + .19 && opening > .37;
      wisp.position.set(.13 * Math.sin(i + u * 4), 1.31 + .82 * u, -.03 + i * .045);
      wisp.rotation.z = .44 * Math.sin(u * 4 + i);
      wisp.scale.setScalar(.4 + .55 * Math.sin(Math.PI * u));
    }
  };
  return {node, height: 2.5};
}

function insulation() {
  const node = new THREE.Group();
  cup(node, 0, 0, 0, 2.35);
  const rays = new THREE.Group();
  node.add(rays);
  const arrows = [];
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const arrow = new THREE.Group();
      rays.add(arrow);
      const color = sign > 0 ? '#d37e51' : '#6ab7ce';
      box(arrow, color, 0, 0, 0, .48, .13, .08);
      box(arrow, color, -sign * .19, .092, 0, .31, .12, .075).rotation.z = sign * .68;
      box(arrow, color, -sign * .19, -.092, 0, .31, .12, .075).rotation.z = -sign * .68;
      arrows.push({arrow, sign, i});
    }
    box(node, tint.paper, sign * 1.24, 1.28, .06, .105, 1.58, .10);
  }
  node.userData.tick = (t) => {
    for (const {arrow, sign, i} of arrows) {
      const u = (t * 1.23 + i * .18) % 1;
      arrow.position.set(sign * lerp(2.39, 1.74, u), .75 + .48 * i, .33);
      arrow.scale.setScalar(.62 + .38 * Math.sin(Math.PI * u));
    }
  };
  return {node, height: 3.0};
}

export function makeNodes() {
  return {
    coffeeCounter: p => counter(p),
    coffeeFridge: fridge,
    coffeeBrew: brew,
    coffeeInsulation: insulation,
  };
}

