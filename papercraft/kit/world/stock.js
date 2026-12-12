// Flat sheets of dyed stock. Bake immobile parts together, but keep one local
// coordinate system per moving hinge. The same paper and lighting as V2.
import * as T from 'three';
import { paperMaterial } from '../lib/paperkit-3d.js';

export const cream = '#fff0c9',
  ink = '#263945',
  trim = '#225761',
  red = '#c44732',
  gold = '#efb144';
export const tau = Math.PI * 2;
export const ring = (rx, ry, n = 24, phase = 0) =>
  Array.from({ length: n }, (_, i) => [rx * Math.cos((i * tau) / n + phase), ry * Math.sin((i * tau) / n + phase)]);

// Three small repeating prints overlay the existing paper normal map.
// Keep them in object space so that folded panels carry the print with them.
function printStock(H, kind) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const g = canvas.getContext('2d'),
    rnd = H.P2.rng(56);
  g.drawImage(H.paper.sheet, 0, 0, 512, 512);
  g.strokeStyle = '#75442722';
  g.lineWidth = 0.9;
  for (let j = 0; j < 1800; j++) {
    const x = rnd() * 512,
      y = rnd() * 512;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 14 * rnd(), y + 8 * rnd() - 4);
    g.stroke();
  }
  for (let i = 0; i < 64; i++) {
    const y = i * 8;
    if (kind === 'grain') {
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 512; x += 4)
        g.lineTo(x, y + 3.8 * Math.sin((x * Math.PI) / 128 + i * 0.16) + Math.sin((x * Math.PI) / 32 + i) * 1.5);
      g.strokeStyle = i % 4 ? '#7c431d2b' : '#97512166';
      g.lineWidth = 0.86 + rnd() * 2;
      g.stroke();
    } else if (kind === 'weave') {
      g.fillStyle = '#693d2937';
      g.fillRect(y, 0, 1, 512);
      g.fillRect(0, y, 512, 1);
    } else {
      for (let j = 0; j < 32; j++) {
        g.fillStyle = '#7f45252e';
        g.fillRect(j * 16 + (i % 2) * 8, y, 2.5, 2.5);
      }
    }
  }
  const tex = new T.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.colorSpace = T.SRGBColorSpace;
  tex.repeat.setScalar(kind === 'grain' ? 0.27 : 0.4);
  return paperMaterial({ map: tex, normalMap: H.paper.normalMap, normalScale: 0.58, vertexColors: true });
}
export function paperShop(H, detailed = false) {
  const paper = H.paper;
  const stock = paperMaterial({ map: paper.map, normalMap: paper.normalMap, normalScale: 0.48, vertexColors: true });
  const prints = detailed ? Object.fromEntries(['grain', 'weave', 'dots'].map((k) => [k, printStock(H, k)])) : {};
  const discCanvas = document.createElement('canvas');
  discCanvas.width = discCanvas.height = 96;
  const pen = discCanvas.getContext('2d'),
    gradient = pen.createRadialGradient(48, 48, 1, 48, 48, 48);
  for (const [t, a] of [
    [0, 1],
    [0.23, 0.64],
    [0.62, 0.18],
    [1, 0],
  ])
    gradient.addColorStop(t, 'rgba(255,255,255,' + a + ')');
  pen.fillStyle = gradient;
  pen.fillRect(0, 0, 96, 96);
  const soft = new T.CanvasTexture(discCanvas);
  function glow(parent, x, y, z, color, size, flat = false, opacity = 0.62) {
    const opts = { map: soft, color, depthWrite: false, transparent: true, opacity, blending: T.AdditiveBlending };
    const node = flat
      ? new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial(opts))
      : new T.Sprite(new T.SpriteMaterial(opts));
    if (flat) node.rotation.x = -Math.PI / 2;
    node.scale.set(size, flat ? size * 0.61 : size, 1);
    node.position.set(x, y, z);
    node.name = 'warm-pool';
    parent.add(node);
    return node;
  }
  const cube = new T.BoxGeometry().toNonIndexed();
  const colors = new Map();
  const disc = new Map();

  function group(parent, name, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.name = name;
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }

  // A batch is a small block or building. Local-space UVs are measured in
  // world units so that a narrow window frame and a large roof have equal grain.
  function batch(parent, name, x, y, z) {
    const root = group(parent, name, x, y, z);
    const pos = [],
      normal = [],
      uv = [],
      tint = [];
    const p = new T.Vector3(),
      n = new T.Vector3(),
      rot = new T.Euler();
    function stamp(geometry, color, x, y, z, w, h, d, ax, ay, az) {
      if (!colors.has(color)) colors.set(color, new T.Color(color));
      const c = colors.get(color);
      const att = geometry.attributes;
      rot.set(ax, ay, az, 'YXZ');
      for (let i = 0; i < att.position.count; i++) {
        p.fromBufferAttribute(att.position, i);
        p.x *= w;
        p.y *= h;
        p.z *= d;
        n.fromBufferAttribute(att.normal, i);
        n.set(n.x / w, n.y / h, n.z / d).normalize();
        const side = Math.abs(n.z) < 0.5;
        const edge = side && (geometry !== cube || Math.min(w, h, d) === d) ? 0.77 : 1;
        tint.push(c.r * edge, c.g * edge, c.b * edge);
        uv.push((Math.abs(n.x) > 0.7 ? p.z : p.x) + x, (Math.abs(n.y) > 0.7 ? p.z : p.y) + y);
        p.applyEuler(rot);
        n.applyEuler(rot);
        pos.push(p.x + x, p.y + y, p.z + z);
        normal.push(n.x, n.y, n.z);
      }
    }
    function box(c, x, y, z, w, h, d, ax = 0, ay = 0, az = 0) {
      stamp(cube, c, x, y, z, w, h, d, ax, ay, az);
    }
    function cut(points) {
      const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
      return new T.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
    }
    function sheet(c, x, y, z, pts, depth = 0.08, ax = 0, ay = 0, az = 0) {
      const geo = cut(pts);
      stamp(geo, c, x, y, z, 1, 1, depth, ax, ay, az);
      geo.dispose();
    }
    function oval(c, x, y, z, rx, ry, depth = 0.08, ax = 0, ay = 0, az = 0, sides = 20) {
      if (!disc.has(sides)) disc.set(sides, cut(ring(1, 1, sides)));
      stamp(disc.get(sides), c, x, y, z, rx, ry, depth, ax, ay, az);
    }
    function finish(cast = true) {
      if (!pos.length) return root;
      const geo = new T.BufferGeometry();
      for (const [attr, values, size] of [
        ['position', pos, 3],
        ['normal', normal, 3],
        ['uv', uv, 2],
        ['color', tint, 3],
      ]) {
        geo.setAttribute(attr, new T.Float32BufferAttribute(values, size));
        values.length = 0;
      }
      geo.computeBoundingSphere();
      const finish = /floor|timber|bridge|deck|wood|cargo/.test(name)
        ? 'grain'
        : /cloth|curtain|shirt|quilt|rug|sails/.test(name)
          ? 'weave'
          : /house|interior|folding|hills|cafe|wall/.test(name)
            ? 'dots'
            : '';
      const mesh = new T.Mesh(geo, prints[finish] ?? stock);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      root.add(mesh);
      return root;
    }
    return { root, box, sheet, oval, finish };
  }

  function sign(parent, text, x, y, z, w, h, bg, fg = cream, border = gold) {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = Math.round((768 * h) / w);
    const g = canvas.getContext('2d'),
      W = canvas.width,
      Ht = canvas.height;
    g.fillStyle = bg;
    g.fillRect(0, 0, W, Ht);
    g.strokeStyle = border;
    g.lineWidth = Ht * 0.032;
    g.strokeRect(9, 9, W - 18, Ht - 18);
    g.fillStyle = fg;
    g.font = '900 ' + Math.round(Ht * 0.64) + 'px BVP, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, W / 2, Ht * 0.525, W * 0.89);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = g.createPattern(paper.sheet, 'repeat');
    g.fillRect(0, 0, W, Ht);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = Math.min(8, H.renderer.capabilities.getMaxAnisotropy());
    const face = new T.Mesh(new T.PlaneGeometry(w, h), paperMaterial({ map }));
    face.position.set(x, y, z);
    face.receiveShadow = true;
    parent.add(face);
  }
  return { group, batch, sign, glow };
}
