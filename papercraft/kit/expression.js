import * as T from 'three';

// Brow height / inner lift, lid opening, lip curvature, jaw, blush, surprise.
// The last channel shifts the mouth corners and raises one eyebrow.
export const moods = {
  unsure: [0.019, 0.043, 0.86, -0.18, 0.025, 0.39, 0, 0.87],
  forcedSmile: [-0.035, 0.063, 0.78, 0.45, 0, 0.86, 0, -0.91],
  sheepish: [-0.02, 0.073, 0.65, -0.12, 0.02, 0.98, 0, 0.59],
  resolve: [-0.038, -0.053, 0.91, 0.21, 0, 0.32, 0, -0.27],
  relieved: [0.008, 0.025, 0.48, 0.88, 0.34, 0.78, 0, 0.15],
  delight: [0.048, 0.012, 1.13, 0.93, 0.84, 0.8, 0.12, 0.08],
  happy: [0, 0, 1, 1, 0, 0.45, 0],
  worried: [0.018, 0.071, 1.06, -0.56, 0.146, 0.36, 0.13],
  calm: [0, 0, 0.95, 0.38, 0, 0.28, 0],
  curious: [0.038, 0.018, 1.1, 0.1, 0.18, 0.34, 0.15],
  sad: [-0.018, 0.065, 0.91, -0.8, 0, 0.24, 0],
  pain: [-0.05, 0.045, 0.03, -0.76, 0.25, 0.6, 0.12],
  oily: [-0.015, 0.05, 0.9, -0.57, 0.08, 0.66, 0],
  shock: [0.09, 0.012, 1.29, 0, 0.99, 0.42, 1],
  shy: [-0.02, 0.044, 0.68, 0.48, 0.05, 1, 0],
  glow: [0.018, 0, 0, 1, 0.6, 0.8, 0],
};

for (const state of Object.values(moods)) if (state.length === 7) state.push(0);

export const mix = (a, b, f) => a + (b - a) * f;
export function ease(t, a, b) {
  const f = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return f * f * (3 - 2 * f);
}
export const blend = (a, b, f) => a.map((v, i) => mix(v, b[i], f));

// Only the ink is repainted. All facial poses share one paper head, hair and grain.
export function expression(head, seed, profile = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 256;
  const pen = canvas.getContext('2d');
  pen.setTransform(256, 0, 0, -256, 192, 128);
  pen.lineCap = 'round';
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.generateMipmaps = false;
  map.minFilter = T.LinearFilter;
  const face = new T.Mesh(
    new T.PlaneGeometry(1.5, 1),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  );
  face.name = 'expression';
  face.position.set(0, -0.04, 0.385);
  head.add(face);
  const ink = '#37222a',
    blush = '#f57365';
  function oval(x, y, w, h, color) {
    pen.beginPath();
    pen.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    pen.fillStyle = color;
    pen.fill();
  }
  function arc(x, y, cx, cy, ex, ey, width, color = ink) {
    pen.beginPath();
    pen.moveTo(x, y);
    pen.quadraticCurveTo(cx, cy, ex, ey);
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.stroke();
  }
  return (t, mood, [dx, dy], voice = 0, blink = 0) => {
    const [brow, tilt, lid, smile, jaw, flush, startle, skew = 0] =
      typeof mood === 'string' ? moods[mood] : mood;
    const beat = (t + (seed % 73) * 0.037) % (3.69 + (seed % 11) * 0.13);
    const shut = Math.max(blink, (ease(beat, 0.73, 0.79) - ease(beat, 0.81, 0.91)) * (1 - startle));
    const open = lid * (1 - shut);
    pen.clearRect(-0.75, -0.5, 1.5, 1);
    for (const s of [-1, 1]) {
      pen.globalAlpha = flush * 0.82;
      oval(0.481 * s, -0.115, 0.129, 0.073, blush);
      pen.globalAlpha = 1;
      if (flush > 0.62)
        for (let i = -1; i <= 1; i++)
          arc(
            0.46 * s + 0.04 * i,
            -0.136,
            0.47 * s + 0.04 * i,
            -0.115,
            0.48 * s + 0.04 * i,
            -0.094,
            0.011,
            '#bd5454'
          );
      if (profile.mark === 'freckles')
        for (let i = 0; i < 3; i++)
          oval(s * (0.391 + 0.049 * i), -0.105 - 0.035 * (i % 2), 0.013, 0.012, '#9a4a37');
      if (profile.mark === 'brow' && s > 0) oval(0.51, 0.166, 0.018, 0.018, ink);
      const x = 0.286 * s,
        y = 0.077,
        b = 0.289 + brow + s * dx * 0.023 + skew * s * 0.048;
      arc(x - s * 0.107, b + tilt, x, b + 0.06, x + s * 0.117, b - tilt, 0.039);
      if (open < 0.145) {
        arc(x - 0.105, y - 0.02, x, y - 0.02 + 0.114 * smile, x + 0.105, y - 0.02, 0.041);
      } else {
        const r = 0.132 * open * (1 + 0.16 * s * skew);
        oval(x, y, 0.124, r, '#fff5df');
        pen.save();
        pen.clip();
        const cx = x + dx * 0.046,
          cy = y + dy * r * 0.3;
        oval(cx, cy, 0.094 - startle * 0.02, r * 0.86, ink);
        oval(cx, cy - r * 0.46, 0.058, r * 0.26, profile.iris || '#864838');
        oval(cx - 0.031, cy + r * 0.36, 0.03, r * 0.23, '#fffceb');
        oval(cx + 0.039, cy - r * 0.28, 0.014, r * 0.096, '#fffceb');
        pen.restore();
        arc(x - 0.116, y + r * 0.39, x, y + r * 1.65, x + 0.116, y + r * 0.39, 0.023);
      }
    }
    const gap = Math.max(jaw, voice * 0.82);
    const w = 0.128 + 0.042 * Math.abs(smile) - 0.045 * startle,
      y = -0.225;
    if (gap < 0.064)
      arc(
        -w,
        y + 0.045 * smile - skew * 0.037,
        skew * 0.046,
        y - 0.112 * smile,
        w,
        y + 0.045 * smile + skew * 0.037,
        0.04
      );
    else {
      pen.beginPath();
      pen.moveTo(-w, y + 0.04 * smile);
      pen.quadraticCurveTo(0, y + 0.148 * gap - 0.072 * smile, w, y + 0.04 * smile);
      pen.bezierCurveTo(
        w,
        y - 0.2 * gap - 0.08 * smile,
        -w,
        y - 0.2 * gap - 0.08 * smile,
        -w,
        y + 0.04 * smile
      );
      pen.closePath();
      pen.fillStyle = '#702938';
      pen.fill();
      pen.strokeStyle = ink;
      pen.lineWidth = 0.022;
      pen.stroke();
      pen.save();
      pen.clip();
      oval(0, y - 0.167 * gap - 0.046 * smile, w * 0.77, 0.078 * gap, '#f7847b');
      pen.restore();
    }
    map.needsUpdate = true;
  };
}
