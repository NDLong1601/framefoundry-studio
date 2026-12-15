import { constrainHand } from './hand-motion.js';
import { Vector3 } from 'three';
import { blend, ease, mix } from './expression.js';
import { library } from './identity.js';
import { cream, gold, red, trim } from './world/stock.js';

function parcel(shop, scene, e) {
  const b = shop.batch(scene, 'exchange-' + e.id, 0, 0, 0);
  if (e.item === 'wallet') {
    b.box('#7c2c38', 0, 0, 0, 1.025, 0.678, 0.217);
    b.box(cream, 0, 0.287, 0, 0.938, 0.096, 0.202);
    b.box(red, 0, -0.039, 0.12, 0.999, 0.553, 0.079);
    b.sheet(
      '#e96447',
      0,
      0.327,
      0.184,
      [
        [-0.51, 0],
        [0.51, 0],
        [0.49, -0.223],
        [0, -0.43],
        [-0.49, -0.223],
      ],
      0.071
    );
    b.oval(gold, 0, -0.056, 0.253, 0.105, 0.1, 0.044, 0, 0, 0, 8);
    b.oval('#744031', 0, -0.056, 0.287, 0.037, 0.038, 0.032);
    for (let i = -5; i <= 5; i++) b.box('#ffb260', i * 0.076, -0.242, 0.17, 0.045, 0.018, 0.023);
  } else {
    b.box(trim, 0, 0, 0, 1.006, 0.784, 0.58);
    b.box('#449c97', 0, 0.316, 0, 1.08, 0.238, 0.633);
    b.box(gold, 0, 0, 0, 0.137, 0.898, 0.664);
    for (const s of [-1, 1]) b.oval(gold, s * 0.12, 0.512, 0, 0.167, 0.086, 0.131, 0, 0, s * 0.36);
    b.oval(red, 0, 0.485, 0, 0.094, 0.096, 0.233);
  }
  const node = b.finish();
  node.userData.cameraId = 'exchange:' + e.id;
  return node;
}

// One physical item and two opposing anchors. The recipient closes the hand
// before the giver releases. Compute both targets before posing either actor.
export function exchanges(H, shop, film) {
  const transfers = (film.exchanges || []).map((e) => {
    const item = parcel(shop, H.scene, e);
    const prop = film.props.find((p) => p.id === e.from);
    const station = film.stations[prop.at];
    const yaw = film.world?.layout === 'districts' ? (station.yaw ?? 0) : 0;
    item.rotation.y = yaw;
    const axis = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw)).multiplyScalar(e.reverse ? -0.51 : 0.51);
    const next = film.shots.find((s) => s.match?.keep?.exchange === e.id);
    return { e, item, axis, next };
  });
  return (t, states, handles) => {
    for (const { e, item, axis, next } of transfers) {
      const continued = next && t >= next.start && t < next.end;
      const from = states.get(e.from),
        to = states.get(continued ? next.match.to.split(':')[1] : e.to),
        r = e.reverse ? 0 : 1,
        l = 1 - r;
      const approach = ease(t, e.t - 0.51, e.t - 0.12),
        leave = ease(t, e.t + 0.12, e.t + 0.51);
      const weight = ease(t, e.t - 0.12, e.t + 0.12);
      function offset(state) {
        const [drop, back, bend] = state.motion.backdrop;
        return new Vector3(0, -drop, bend * 0.65 - back * 0.52);
      }
      function palm(state, i) {
        return state.rig.localToWorld(new Vector3(...state.motion.hands[i]).add(offset(state)));
      }
      const source = palm(from, r).add(axis),
        dest = palm(to, l).sub(axis);
      const center = source.lerp(dest, weight);
      const mount = new Vector3(0, 0, e.item === 'wallet' ? 0.19 : 0.321).applyEuler(item.rotation);
      let release = 0;
      if (continued) {
        const { surface, put } = next.match.keep;
        const dt = t - next.start - put;
        // Use the same box and grip until the bottom actually meets the seat.
        const rest = handles[surface].pivot.children[0].localToWorld(new Vector3(0, 1.031, 0));
        rest.y += 0.392;
        center.lerp(rest.add(mount), ease(dt, -0.48, 0));
        release = ease(dt, 0, 0.32);
      }
      item.position.copy(center).sub(mount);
      const owner = weight < 0.5 ? from : to;
      item.visible = (continued || (t >= (e.start ?? 0) && t < (e.end ?? film.duration))) && owner.rig.visible;
      owner.rig.traverseAncestors((parent) => {
        if (!parent.visible) item.visible = false;
      });
      if (!item.visible) continue;
      function attach(state, i, amount, close, side) {
        if (!amount) return;
        const m = state.motion;
        const point = state.rig.worldToLocal(center.clone().addScaledVector(axis, side)).sub(offset(state));
        m.hands[i] = blend(m.hands[i], point.toArray(), amount);
        m.grips[i] = blend(m.grips[i], library.grips.pinch, close);
        constrainHand(m,i,amount,[0,0,i ? -1.39 : 1.39]);
        m.wrists[i] = mix(m.wrists[i], (i ? -1 : 1) * 1.39, amount);
        if (m.walk) m.walk.lock = i;
      }
      attach(from, r, 1 - leave, 1 - ease(t, e.t + 0.036, e.t + 0.173), -1);
      attach(to, l, approach * (1 - release), ease(t, e.t - 0.177, e.t - 0.029) * (1 - release), 1);
    }
  };
}
