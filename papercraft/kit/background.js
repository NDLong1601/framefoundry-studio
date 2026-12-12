import { paperShop, cream, gold, ink, tau } from './world/stock.js';
import { ease } from './expression.js';
import { vista } from './world/vistas.js';

// Folded wings hinge at the back. The head pecks around the base of the neck.
function finch(shop, parent, index) {
  const back = index ? '#347988' : '#975842';
  const chest = index ? '#ffdb8b' : '#ed9b49';
  const root = shop.group(parent, 'finch-' + index);
  const body = shop.batch(root, 'breast', 0, 0.28, 0);
  body.oval(back, 0, 0, 0, 0.32, 0.225, 0.21);
  body.oval(chest, 0.07, -0.045, 0.08, 0.235, 0.171, 0.102);
  body.sheet(
    back,
    0,
    0,
    0,
    [
      [-0.18, 0.11],
      [-0.56, 0.19],
      [-0.48, 0.025],
      [-0.18, -0.07],
    ],
    0.14
  );
  const bird = body.finish();
  const face = shop.batch(bird, 'beak', 0.14, 0.1, 0);
  face.oval(back, 0.05, 0.095, 0, 0.18, 0.175, 0.22);
  face.sheet(
    gold,
    0,
    0,
    0,
    [
      [0.19, 0.12],
      [0.35, 0.075],
      [0.19, 0.036],
    ],
    0.13
  );
  for (const side of [-1, 1]) {
    face.oval(cream, 0.09, 0.118, side * 0.11, 0.069, 0.07, 0.026);
    face.oval(ink, 0.105, 0.12, side * 0.13, 0.043, 0.047, 0.028);
  }
  const head = face.finish();
  const legs = shop.batch(root, 'feet', 0, 0, 0);
  const wings = [-1, 1].map((s) => {
    legs.box('#aa6132', 0, 0.08, s * 0.067, 0.036, 0.16, 0.03);
    legs.box('#aa6132', 0.043, 0.023, s * 0.067, 0.14, 0.044, 0.04);
    const wing = shop.batch(bird, 'wing', -0.04, 0.105, 0.116 * s);
    wing.sheet(
      index ? '#225761' : '#693c34',
      0,
      0,
      0,
      [
        [0.125, 0],
        [-0.05, -0.22],
        [-0.45, -0.34],
        [-0.34, -0.16],
        [-0.26, -0.03],
      ],
      0.045
    );
    wing.box(cream, -0.147, -0.142, 0.025 * s, 0.23, 0.032, 0.021, 0, 0, 0.46);
    return wing.finish();
  });
  const feet = legs.finish();
  return (time, at, side) => {
    const dt = time - at - index * 0.145;
    const flight = Math.max(dt, 0);
    const u = ease(flight, 0, 0.36);
    const step = ease(dt, -0.88, -0.47);
    const peck = Math.sin(Math.PI * ease(dt, -1.37, -0.9)) ** 2;
    root.rotation.y = side < 0 ? Math.PI : 0;
    root.position.set(
      side * (index * 0.87 + 0.53 * step + 2.85 * flight * flight),
      0.22 * Math.sin(Math.PI * step) + flight * (3.32 - 0.58 * Math.min(1, flight)),
      index * 0.34 - flight * 1.16
    );
    root.scale.setScalar(index ? 0.85 : 1);
    feet.visible = dt < 0.065;
    bird.rotation.z = 0.38 * u - 0.27 * peck;
    head.rotation.z = -0.95 * peck - 0.21 * u + 0.12 * Math.sin(time * 5 + index);
    wings.forEach(
      (w, j) =>
        (w.rotation.x = (j ? 1 : -1) * (0.14 + ease(dt, -0.11, 0.08) * (1.28 + 0.93 * Math.cos(31 * dt))))
    );
  };
}

function flight(shop, H, film, shot, event) {
  const st = film.stations[shot.at];
  const local = film.world?.layout === 'districts';
  const root = shop.group(H.scene, 'birds-' + shot.id, st.x, local ? (st.y ?? 0) : 0, st.z);
  root.rotation.y = local ? (st.yaw ?? 0) : 0;
  const perch = shop.group(root, 'perch', ...event.position);
  const flock = [0, 1].map((i) => finch(shop, perch, i));
  return (t) => {
    root.visible = t >= shot.start && t < shot.end && t - shot.start < event.t + 1.98;
    if (root.visible) for (const fly of flock) fly(t - shot.start, event.t, event.side ?? 1);
  };
}

// Mount bulbs on the actual card. They inherit the material's hinge, scale,
// yaw and visibility even if the same room is revisited later in the film.
function lightUp(shop, handle, shot, event, end) {
  const root = shop.group(handle.pivot.children[0], 'lights-' + shot.id);
  const bulbs = event.points.map(([x, y, z], i) => {
    const last = i === event.points.length - 1;
    const group = shop.group(root, 'bulb', x, y, z);
    const core = shop.batch(group, 'spark', 0, 0, 0);
    const size = last ? 0.285 : 0.134;
    for (let j = 0; j < 2; j++)
      core.oval(j ? '#fffbce' : '#ffd862', 0, 0, 0.025 * j, size * (j ? 0.24 : 1), size * (j ? 1 : 0.24), 0.04);
    core.finish();
    shop.glow(group, 0, 0, 0.07, i % 3 ? '#ffd454' : '#ff9359', size * 6, false, 0.84);
    return group;
  });
  return (t) => {
    const dt = t - shot.start - event.t;
    root.visible = t >= shot.start && dt >= 0 && t < end;
    if (!root.visible) return;
    bulbs.forEach((b, i) => {
      const age = dt - (0.52 * i) / Math.max(bulbs.length - 1, 1);
      const flash = ease(age, 0, 0.1) - ease(age, 0.1, 0.33);
      b.scale.setScalar(ease(age, 0, 0.095) * (0.83 + 0.15 * Math.sin(age * 9) + 0.51 * flash));
      b.rotation.z = 0.07 * Math.sin(age * tau) + flash * 0.67;
    });
  };
}
export function background(H, film, handles) {
  const shop = paperShop(H);
  const sets = new Map();
  const actions = film.shots.flatMap((shot) =>
    (shot.background ?? []).map((e) => {
      if (e.kind === 'birds') return flight(shop, H, film, shot, e);
      if (e.kind === 'crossing') return null; // Existing boats run in world/scenery.js.
      if (e.kind !== 'lights') {
        if (!sets.has(e.kind + shot.at)) sets.set(e.kind + shot.at, vista(shop, H, film, shot, e));
        const { cues } = sets.get(e.kind + shot.at);
        // One cableway clock through cuts and later visits to the room.
        const visits = e.kind === 'cable' ? film.shots.filter(s => s.at === shot.at && s.start >= shot.start) : [shot];
        for (const visit of visits) cues.set(visit, shot.start + e.t);
        return null;
      }
      const next = film.shots.find((s) => s.start > shot.start &&
        s.background?.some((b) => b.kind === 'lights' && b.item === e.item));
      return lightUp(shop, handles[e.item], shot, e, e.persist ? (next?.start ?? film.duration) : shot.end);
    })
  ).filter(Boolean);
  return (t) => {
    if (sets.size) {
      const active = film.shots.find(s => s.start <= t && t < s.end);
      for (const { root, cues, move } of sets.values()) {
        root.visible = cues.has(active);
        if (root.visible) move(t - cues.get(active), t);
      }
    }
    for (const play of actions) play(t);
  };
}
