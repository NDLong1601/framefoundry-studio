// Camera marks use seconds from the start of one action. A new take changes
// the lens without rewinding the actors. Evaluate from time, never from dt.
import { Vector3 } from 'three';
import { polarCameraPos } from './lib/paper-motion.js';

const vector = (v, n) => Array.isArray(v) && v.length === n && v.every(Number.isFinite);
const mix = (a, b, f) => a + (b - a) * f;

// Shape-preserving cubic Hermite. Shared velocities at internal knots prevent
// the stop-start effect of easing every pair of marks independently.
function slope(a, b, dt0, dt1) {
  if (a * b <= 0) return 0;
  const w = 2 * dt1 + dt0,
    v = dt1 + 2 * dt0;
  return (w + v) / (w / a + v / b);
}
function curve(times, values, i, u) {
  if (i + 1 === times.length) return values[i];
  const dt = times[i + 1] - times[i],
    a = values[i],
    b = values[i + 1],
    rate = (b - a) / dt;
  const before = times[i] - times[i - 1],
    after = times[i + 2] - times[i + 1];
  const m0 = i === 0 ? 0 : slope((a - values[i - 1]) / before, rate, before, dt);
  const m1 = i + 2 === times.length ? 0 : slope(rate, (values[i + 2] - b) / after, dt, after);
  return mix(a, b, u * u * (3 - 2 * u)) + dt * u * (1 - u) * ((1 - u) * m0 - u * m1);
}
function compileTake(keys) {
  const times = keys.map((k) => k.t);
  for (let i = 1; i < keys.length; i++) {
    const prev = keys[i - 1].yaw,
      d = keys[i].yaw - prev;
    keys[i].yaw = prev + Math.atan2(Math.sin(d), Math.cos(d));
  }
  const columns = ['yaw', 'pitch', 'logDist', 'fx', 'fy', 'blur', 'band', 'roll'].map((field) =>
    keys.map((k) => k[field])
  );
  return {
    start: times[0],
    sample(t, aspect, tan) {
      const i = Math.max(
        0,
        times.findLastIndex((s) => t + 1e-8 >= s)
      );
      const u = i + 1 === times.length ? 0 : Math.max(0, (t - times[i]) / (times[i + 1] - times[i]));
      const sample = (values) => curve(times, values, i, u);
      const [baseYaw, pitchDeg, logDist, fx, fy, blur, band, roll] = columns.map(sample);
      const dist = Math.exp(logDist),
        pitch = (pitchDeg * Math.PI) / 180;
      // Resolve moving nodes after the world and prop hooks have posed them.
      // Interpolating points from the same instant also keeps a moving target
      // locked when the camera changes distance, height or station.
      const aim = keys.map((k) => k.aim()),
        focal = keys.map((k, j) => (k.focus ? k.focus() : aim[j]));
      const point = (points) => [0, 1, 2].map((axis) => sample(points.map((p) => p[axis])));
      const subject = point(aim),
        focus = point(focal);
      // Use the live observer-to-subject line for reverse angles. Unwrap
      // around the first ray before interpolating across the +/-pi boundary.
      let yaw = baseYaw;
      if (keys.some((k) => k.observer)) {
        const angles = keys.map((k, j) => {
          if (!k.observer) return k.yaw;
          const eye = k.observer();
          return Math.atan2(eye[0] - aim[j][0], eye[2] - aim[j][2]) + k.offset;
        });
        for (let j = 1; j < angles.length; j++) {
          const d = angles[j] - angles[j - 1];
          angles[j] = angles[j - 1] + Math.atan2(Math.sin(d), Math.cos(d));
        }
        yaw = sample(angles);
      }
      // Offset camera and optical axis together in the image plane. A point
      // requested at (fx,fy), measured from top left, projects there exactly.
      // Rotate the framing offset with the image plane so banking the lens
      // doesn't pull an off-centre face out of its mark.
      const dx = (0.5 - fx) * 2 * dist * tan * aspect,
        dy = (fy - 0.5) * 2 * dist * tan,
        right = dx * Math.cos(roll) - dy * Math.sin(roll),
        up = dx * Math.sin(roll) + dy * Math.cos(roll);
      const tgt = [
        subject[0] + right * Math.cos(yaw) - up * Math.sin(yaw) * Math.sin(pitch),
        subject[1] + up * Math.cos(pitch),
        subject[2] - right * Math.sin(yaw) - up * Math.cos(yaw) * Math.sin(pitch),
      ];
      const pos = polarCameraPos({ target: tgt, azim: yaw, pitchDeg, dist, drift: 0 });
      return { tgt, dist, yaw, pitchDeg, pos, focus, blur, band, roll };
    },
  };
}

export function compileCamera(film, scene, handles, lens) {
  const nodes = new Map(),
    tracks = new Map();
  for (const [id, h] of Object.entries(handles)) nodes.set('prop:' + id, h.group);
  scene.traverse((n) => {
    const id = n.userData.cameraId;
    if (id) {
      if (nodes.has(id)) throw Error('Duplicate camera subject ' + id);
      nodes.set(id, n);
    }
  });
  const local = film.world?.layout === 'districts';
  for (const [idx, shot] of film.shots.entries()) {
    if (!('camera' in shot)) continue;
    const fail = (reason) => {
      throw Error('shot ' + (idx + 1) + ' camera: ' + reason);
    };
    if (!Array.isArray(shot.camera) || !shot.camera.length) fail('expected marks');
    if ('punch' in shot || 'shake' in shot) fail('use camera marks for motion');
    const takes = [];
    let keys = [],
      last = -1;
    for (const mark of shot.camera) {
      if (!mark || typeof mark !== 'object') fail('expected an object');
      const {
        t,
        dist,
        pitch,
        azim,
        roll = 0,
        frame = [0.5, 0.5],
        target = [0, 0, 0],
        blur = shot.blur ?? 7,
        band = shot.band ?? 0.36,
      } = mark;
      if (!Number.isFinite(t) || t <= last || (last === -1 && t !== 0) || t > shot.end - shot.start + 1e-7)
        fail('invalid time');
      if ('cut' in mark && typeof mark.cut !== 'boolean') fail('invalid cut');
      if (mark.cut) {
        if (!keys.length) fail('cannot cut before first mark');
        takes.push(compileTake(keys));
        keys = [];
      }
      last = t;
      if (
        ![dist, pitch, azim, blur, band].every(Number.isFinite) ||
        dist <= lens.near ||
        !Number.isFinite(roll) ||
        Math.abs(roll) > 8 ||
        pitch < -8 ||
        pitch > 85 ||
        blur < 0 ||
        blur > 32 ||
        band <= 0 ||
        band > 2
      )
        fail('invalid lens values');
      if (!vector(frame, 2) || frame.some((n) => n < 0 || n > 1) || !vector(target, 3))
        fail('invalid frame or target');
      const st = film.stations[mark.at ?? shot.at];
      if (!st || !Number.isFinite(st.x) || !Number.isFinite(st.z)) fail('unknown station');
      const a = local ? (st.yaw ?? 0) : 0;
      function resolve(id, offset) {
        const [x, y, z] = offset;
        const delta = [x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a)];
        if (id === undefined) {
          const p = [st.x + delta[0], (local ? (st.y ?? 0) : 0) + y, st.z + delta[2]];
          return () => p;
        }
        const node = nodes.get(id);
        if (!node) fail('missing subject ' + id);
        const v = new Vector3();
        return () => {
          node.getWorldPosition(v);
          return [v.x + delta[0], v.y + y, v.z + delta[2]];
        };
      }
      const primary = resolve(mark.follow, target);
      let aim = primary;
      if ('partner' in mark) {
        const weight = mark.weight ?? 0.5;
        if (!mark.follow || !mark.partner || mark.follow === mark.partner || mark.shoulder ||
            !Number.isFinite(weight) || weight <= 0 || weight >= 1) fail('invalid paired tracking');
        const partner = resolve(mark.partner, target);
        aim = () => {
          const b = partner();
          return primary().map((a, i) => mix(a, b[i], weight));
        };
      }
      let focus;
      if ('focus' in mark) {
        if (typeof mark.focus === 'string') focus = resolve(mark.focus, [0, 0, 0]);
        else if (vector(mark.focus, 3)) focus = resolve(undefined, mark.focus);
        else fail('invalid focus');
      }
      const observer = mark.shoulder ? resolve(`face:${mark.shoulder}`, [0, 0, 0]) : null;
      keys.push({
        t,
        aim,
        observer,
        offset: azim,
        focus,
        logDist: Math.log(dist),
        yaw: azim + a,
        roll: (roll * Math.PI) / 180,
        pitch,
        fx: frame[0],
        fy: frame[1],
        blur,
        band,
      });
    }
    takes.push(compileTake(keys));
    tracks.set(shot, (t) => {
      const sec = Math.max(0, t - shot.start);
      return takes
        .findLast((take) => take.start <= sec + 1e-8)
        .sample(sec, lens.aspect, Math.tan((lens.fov * Math.PI) / 360) / lens.zoom);
    });
  }
  return tracks;
}
