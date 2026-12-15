import * as THREE from 'three';

const paper = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.95 });

function slab(node, color, size, position, angle = 0) {
  const piece = new THREE.Mesh(new THREE.BoxGeometry(...size), paper(color));
  piece.position.set(...position);
  piece.rotation.z = angle;
  piece.castShadow = piece.receiveShadow = true;
  node.add(piece);
}

function phone() {
  const node = new THREE.Group();
  slab(node, '#2d3440', [0.67, 1.11, 0.11], [0, 0.56, 0]);
  slab(node, '#9bbdc4', [0.55, 0.92, 0.025], [0, 0.56, 0.062]);
  slab(node, '#e6b785', [0.40, 0.31, 0.028], [0, 0.67, 0.075]);
  slab(node, '#f6f1df', [0.34, 0.042, 0.02], [0, 0.40, 0.075]);
  return { node, height: 1.12 };
}

function foldedLayers() {
  const node = new THREE.Group();
  slab(node, '#d8d9c5', [2.35, 0.26, 1.35], [0, 0.13, 0]);
  slab(node, '#9caa91', [2.20, 0.39, 1.31], [0.09, 0.455, 0]);
  slab(node, '#53697b', [2.13, 0.42, 1.26], [-0.07, 0.86, 0]);
  for (const [y, color] of [[0.12, '#e9e7d3'], [0.51, '#bcc6a6'], [0.93, '#708493']]) {
    slab(node, color, [1.64, 0.045, 0.04], [0.03, y, 0.70]);
  }
  return { node, height: 1.1 };
}

function trousers() {
  const node = new THREE.Group();
  slab(node, '#c5a471', [1.92, 0.81, 0.19], [0, 2.76, 0]);
  slab(node, '#b99160', [0.84, 2.63, 0.18], [-0.57, 1.40, 0], -0.06);
  slab(node, '#c19c68', [0.84, 2.63, 0.18], [0.57, 1.40, 0], 0.06);
  slab(node, '#94754d', [1.93, 0.15, 0.21], [0, 3.12, 0]);
  slab(node, '#ead3a2', [0.13, 0.12, 0.03], [0, 2.91, 0.11]);
  slab(node, '#98784e', [0.44, 0.045, 0.03], [-0.61, 2.74, 0.11], 0.57);
  slab(node, '#98784e', [0.44, 0.045, 0.03], [0.61, 2.74, 0.11], -0.57);
  return { node, height: 3.2 };
}

function scooter() {
  const node = new THREE.Group();
  for (const x of [-1.13, 1.18]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.30, 24), paper('#2b3538'));
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(x, 0.57, 0);
    node.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.32, 16), paper('#bea784'));
    hub.rotation.x = Math.PI / 2;
    hub.position.copy(wheel.position);
    node.add(hub);
  }
  slab(node, '#69a29b', [2.68, 0.29, 0.56], [0, 0.96, 0]);
  slab(node, '#69a29b', [1.64, 0.65, 0.73], [-0.74, 1.24, 0]);
  slab(node, '#3f4149', [1.53, 0.21, 0.66], [-0.7, 1.64, 0]);
  slab(node, '#69a29b', [0.27, 1.68, 0.38], [1.02, 1.50, 0], 0.22);
  slab(node, '#f3d8a8', [0.27, 0.28, 0.46], [1.06, 2.05, 0]);
  slab(node, '#3f4149', [0.20, 0.15, 1.0], [0.83, 2.40, 0]);
  return { node, height: 2.5 };
}

function displayStand({ baseColor = '#729594', midColor = '#b1826a', width = 2.2 }) {
  const node = new THREE.Group();
  slab(node, baseColor, [width, 0.18, 1.09], [0, 0.09, 0]);
  slab(node, midColor, [width * 0.81, 1.40, 0.8], [0, 0.79, 0]);
  slab(node, '#e6cfaa', [width, 0.19, 1.12], [0, 1.64, 0]);
  slab(node, '#d4a16c', [width * 0.66, 0.07, 0.04], [0, 1.30, 0.415]);
  return { node, height: 1.735 };
}

export function makeNodes() {
  return { phone, foldedLayers, trousers, scooter, displayStand };
}
