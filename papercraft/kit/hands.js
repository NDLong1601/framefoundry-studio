import { library } from './identity.js';

// The palm origin is the attachment point (and stays fixed while the fingers curl).
// Four fingers with two hinges each and an opposing thumb share the wrist frame.
export function fingers(shop, hand, s, p) {
  const joints = [];
  const shade = '#ac5943';
  const sizes = [0.177, 0.202, 0.184, 0.146];
  for (let i = 0; i < 5; i++) {
    const thumb = i === 0;
    const length = thumb ? 0.15 : sizes[i - 1];
    const x = thumb ? -0.127 * s : (i - 2.5) * 0.079 * s;
    const a = shop.batch(hand, thumb ? 'thumb' : 'finger-' + i, x, thumb ? -0.041 : 0.087, thumb ? 0.024 : 0);
    const w = thumb ? 0.054 : 0.038;
    a.oval(p.skin, 0, length * 0.248, 0, w, length * 0.454, w * 1.71);
    const b = shop.batch(a.root, 'tip-' + i, 0, length * 0.53, 0);
    b.oval(p.skin, 0, length * 0.17, 0, w * 0.96, length * 0.365, w * 1.68);
    b.box(shade, 0, 0.002, w * 0.82, w * 0.96, 0.007, 0.007);
    joints.push([a.finish(), b.finish()]);
  }
  function flex(grip, roll, lifting = false) {
    const angles = typeof grip === 'string' ? library.grips[grip] : grip;
    hand.rotation.z = roll;
    joints.forEach(([base, tip], i) => {
      const amount = angles[i];
      // With a padded grip the knuckles sit around the rim and curl in
      // front of the shaft. Restore the bare-hand pivots after release.
      base.position.y = lifting ? (i ? 0.127 : -0.089) : (i ? 0.087 : -0.041);
      base.position.z = lifting ? (i ? 0.143 : 0.156) : (i ? 0 : 0.024);
      if (i === 0) {
        base.rotation.set(0.18 + amount * 0.748, -s * 0.31, s * (0.99 - 1.517 * amount), 'ZXY');
        tip.rotation.set(0.32 * amount, 0, -s * 0.851 * amount);
      } else {
        base.rotation.set(0.075 + amount * 1.62, 0, -s * (i - 2.5) * 0.125 * (1 - amount), 'ZXY');
        tip.rotation.x = 0.04 + amount * 1.433;
      }
    });
  }
  return { flex, joints };
}
