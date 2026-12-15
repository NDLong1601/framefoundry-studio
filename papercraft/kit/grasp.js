import { constrainHand } from './hand-motion.js';
import { Vector3 } from 'three';
import { blend, ease, mix } from './expression.js';
import { library } from './identity.js';

// Anchors use finished dimensions in the upright prop's coordinate system.
// The hinge root is unscaled, and sits directly in the scene.
export function grasping(film, handles) {
  const plans = film.props
    .filter((p) => p.grasp)
    .map((p) => {
      // offset goes from a surface contact to the palm centre in prop units.
      // Keep the resolved centre visible to camera_audit, including on seeks.
      const offset = new Vector3(...(p.grasp.offset ?? [0, 0, 0]));
      const g = { ...p.grasp, anchor: new Vector3(...p.grasp.anchor).add(offset).toArray() },
        root = handles[p.id].group;
      root.userData.grasp = g;
      const end = root.position.clone(),
        rotation = root.quaternion.clone();
      const start = end.clone().add(new Vector3(...(g.from ?? [0, 0, 0])).applyQuaternion(rotation));
      root.userData.graspRest = { start, end, rotation };
      return { g, offset, root, end, start, rotation, anchor: new Vector3(...g.anchor), index: g.hand === 'L' ? 0 : 1 };
    });

  function reach(t, states) {
    for (const { g, offset, root, start, end, rotation, index, anchor } of plans) {
      const { take, put, load = 0.35 } = g;
      root.position.copy(t < take ? start : end);
      root.quaternion.copy(rotation);
      const carried = g.carried || take === 0;
      if (t < (carried ? take : take - 0.43) || t >= put + 0.43) continue;
      const { rig, motion: m } = states.get(g.by);
      const contact = (carried ? 1 : ease(t, take - 0.43, take)) * (1 - ease(t, put, put + 0.43));
      const closed = (carried ? 1 : ease(t, take - 0.13, take)) * (1 - ease(t, put, put + 0.15));
      const lift = carried ? 1 : ease(t, take, take + 0.46);
      const lower = ease(t, put - 0.46, put);
      const free = lift * (1 - lower);
      const [drop, back, bend] = m.backdrop;
      const target = (lower ? end : start).clone().add(anchor.clone().applyQuaternion(rotation));
      // Approach from outside the contact face and withdraw before turning.
      if (g.offset && contact < 1) {
        target.addScaledVector(offset.clone().applyQuaternion(rotation), 1.8 * (1 - contact));
      }
      const local = rig.worldToLocal(target).add(new Vector3(0, drop, back * 0.52 - bend * 0.65));
      m.hands[index] = blend(m.hands[index], local.toArray(), contact * (1 - free));
      let angles = g.handAngles;
      if (!angles && g.offset) {
        const inward = offset.clone().negate().applyQuaternion(rotation)
          .transformDirection(rig.matrixWorld.clone().invert());
        angles = [-Math.asin(Math.max(-1, Math.min(1, inward.y))), Math.atan2(inward.x, inward.z), 0];
      }
      constrainHand(m, index, g.offset ? ease(contact, 0, .65) : contact, angles ?? [0, 0, index ? -1.43 : 1.43]);
      m.wrists[index] = mix(m.wrists[index], index ? -1.43 : 1.43, contact);
      m.palms[index] = mix(m.palms[index], 0, contact);
      m.grips[index] = blend(
        m.grips[index],
        blend(library.grips.open, library.grips[g.grip ?? 'pinch'], closed),
        contact
      );
      if (m.walk) (m.walk.locks ??= new Set()).add(index);
      // Counterbalance the weight on the opposite hip, then settle on release.
      m.shift += (index ? -1 : 1) * 0.086 * free * load;
      m.dip += load * (0.054 * free + 0.095 * Math.sin(Math.PI * lower) ** 2);
      root.rotateZ((index ? -1 : 1) * free * (1 - load) * 0.083 * Math.sin(5 * (t - put)));
    }
  }

  function attach(t, states) {
    for (const { g, root, index, anchor } of plans) {
      if (t < g.take || t >= g.put) continue;
      const palm = states.get(g.by).rig.userData.actor.limbs[index].hand;
      palm.getWorldPosition(root.position);
      root.position.sub(anchor.clone().applyQuaternion(root.quaternion));
    }
  }
  return { reach, attach };
}
