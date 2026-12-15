import { constrainHand } from './hand-motion.js';
import { Quaternion, Vector3 } from 'three';
import { blend, ease, mix } from './expression.js';
import { library } from './identity.js';

// Solve the wrist before the two arm segments, then mount the prop on the
// solved palm. Both passes use the film clock, including after a seek.
const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
function guide(state, index, target, amount, grip) {
  if (!amount) return;
  const { rig, motion: m } = state;
  const [drop, back, bend] = m.backdrop;
  if (target) {
    const pt = rig.worldToLocal(target).add(V(0, drop, back * 0.52 - bend * 0.65));
    m.hands[index] = blend(m.hands[index], pt.toArray(), amount);
  }
  if (m.walk) m.walk.lock = index;
  constrainHand(m,index,amount,[0,0,index ? -1.43 : 1.43]);
  m.wrists[index] = mix(m.wrists[index], index ? -1.43 : 1.43, amount);
  m.palms[index] = mix(m.palms[index], 0, amount);
  m.grips[index] = blend(m.grips[index], blend(library.grips.open, library.grips.pinch, grip), amount);
}
export function handling(film, models) {
  const plans = [];
  for (const p of film.props) {
    if (p.type !== 'adventBox') continue;
    for (const o of p.openings) {
      if (!o.by) continue;
      const cell = models.get(p.id).userData.cells.get(o.day);
      const item = o.carry ? models.get(o.carry.item) : null;
      plans.push({ cell, item, index: o.hand === 'L' ? 0 : 1 });
    }
  }
  function reach(t, states) {
    for (const {
      cell: { knob: handle, toy, opening: o },
      index,
      item,
    } of plans) {
      const dt = t - (o.close !== undefined && t >= o.close - 0.53 ? o.close : o.t);
      const arm = states.get(o.by);
      if (dt >= -0.53 && dt < 0.81) {
        const hold = ease(dt, -0.53, -0.055) - ease(dt, 0.56, 0.81);
        const grip = ease(dt, -0.14, 0) - ease(dt, 0.56, 0.69);
        const knob = handle.getWorldPosition(V());
        // Keep the back face of the palm on the knob, not its centre.
        knob.add(arm.rig.localToWorld(V(0, 0, 0.081)).sub(arm.rig.getWorldPosition(V())));
        guide(arm, index, knob, hold, grip);
      }
      if (!item) continue;
      const c = o.carry;
      if (t < c.take - 0.33 || t >= c.place + 0.43) continue;
      const actor = states.get(t < c.cut ? o.by : c.to);
      const grasp = ease(t, c.take - 0.33, c.take) - ease(t, c.take, c.take + 0.46);
      const hang = ease(t, c.place - 0.47, c.place);
      const contact = ease(t, c.take - 0.33, c.take) * (1 - ease(t, c.place, c.place + 0.43));
      const grip = ease(t, c.take - 0.13, c.take) - ease(t, c.place, c.place + 0.16);
      const m = actor.motion;
      const base = V(...m.hands[index]);
      const [drop, back, bend] = m.backdrop;
      base.add(V(0, -drop, bend * 0.65 - back * 0.52));
      const palm = actor.rig.localToWorld(base);
      if (grasp > 0) {
        const tab = toy.localToWorld(V(0, 0.53, 0.47));
        // Draw the figure clear of the lip before lifting it.
        tab.add(
          V(0, 0, 0.69 * ease(t, c.take, c.take + 0.24)).applyQuaternion(
            toy.parent.getWorldQuaternion(new Quaternion())
          )
        );
        palm.lerp(tab, grasp);
      }
      if (hang > 0) palm.lerp(item.getWorldPosition(V()), hang);
      guide(actor, index, palm, contact, grip);
    }
  }
  function attach(t, states) {
    for (const {
      cell: { opening: o },
      index,
      item,
    } of plans) {
      if (!item) continue;
      const { take, place, cut, to } = o.carry;
      const { swing, toy, hook } = item.userData.charm;
      hook.visible = t >= cut;
      swing.visible = t >= take;
      const held = t >= take && t < place;
      swing.position.set(0, 0, 0);
      if (!swing.visible) continue;
      const dt = t - take;
      // Unfold the cord as the toy clears the box. Keep its size unchanged
      // through the cut. Only the pivot changes from hand to hook.
      const lift = ease(dt, 0.21, 0.67);
      const scale = mix(0.69 / 1.31, 1, lift);
      swing.scale.setScalar(scale);
      toy.position.y = mix(-0.53 * 1.31, -1.26, lift);
      toy.position.z = mix(-0.47 * 1.31, 0, lift);
      if (held) {
        const rig = states.get(t < cut ? o.by : to).rig;
        const palm = rig.userData.actor.limbs[index].hand;
        swing.position.copy(item.worldToLocal(palm.getWorldPosition(V())));
      }
      const since = t - place;
      swing.rotation.z =
        since < 0
          ? lift * 0.14 * Math.sin(since * 6.2)
          : 0.27 * Math.sin(since * 4.1) * Math.exp(-since * 1.28);
      toy.rotation.y = 0.24 * Math.sin(4.8 * dt) * lift;
    }
  }
  return { reach, attach };
}
