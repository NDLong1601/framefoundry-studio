import { cream, red, gold, trim } from './world/stock.js';

const response = await fetch(new URL('./cast.json', import.meta.url));
if (!response.ok) throw Error('Cannot load kit/cast.json');
export const library = await response.json();

// Appearance stays attached to the character when the station and outfit change.
export function identity(options) {
  const profile = library.profiles[options.profile];
  if (options.profile && !profile) throw Error('Unknown profile ' + options.profile);
  const p = { skin: '#ffca99', width: 1, head: 1, ...profile, ...options };
  p.outfit =
    options.outfit || (p.role === 'gymer' ? 'gymer' : p.role === 'doctor' ? 'coat' : profile?.outfit || 'casual');
  return p;
}

export function hairLayers(h, p, hair) {
  const girl = p.type === 'girl';
  const style = p.cut || (girl ? 'bun' : 'part');
  const ends = style === 'bob' || style === 'twins' || style === 'bun';
  const accent = p.mark === 'glasses' ? '#ded0bd' : girl ? '#965250' : '#674249';
  if (ends)
    for (const s of [-1, 1]) {
      h.oval(hair, s * 0.666, -0.19, -0.106, 0.239, style === 'bob' ? 0.643 : 0.554, 0.49, 0, 0, s * 0.19);
      if (style === 'twins') {
        h.oval(hair, s * 0.919, -0.218, -0.161, 0.225, 0.418, 0.37, 0, 0, s * 0.32);
        h.oval(red, s * 0.842, 0.043, 0.09, 0.18, 0.07, 0.1, 0, 0, s * 0.31);
      }
    }
  if (style === 'bun' || style === 'ponytail') {
    const bun = style === 'bun',
      x = bun ? 0.47 : 0.766;
    h.oval(hair, x, 0.755, -0.27, 0.394, 0.353, 0.44);
    if (!bun) h.oval(hair, 0.92, 0.361, -0.31, 0.267, 0.674, 0.45, 0, 0, 0.304);
    h.oval(p.color, x, 0.608, -0.036, 0.279, 0.1, 0.101, 0, 0, 0.61);
  }
  if (style === 'curls') {
    for (let j = -3; j <= 3; j++) {
      const y = 0.74 - 0.037 * j * j;
      h.oval(hair, j * 0.217, y, 0.313, 0.224, 0.227, 0.31);
      h.oval(accent, j * 0.217 - 0.04, y + 0.15, 0.473, 0.077, 0.023, 0.018, 0, 0, 0.35);
    }
  } else if (style === 'crop') {
    h.oval(hair, 0, 0.685, 0.262, 0.784, 0.259, 0.349);
    for (const s of [-1, 1]) h.oval(hair, s * 0.679, 0.454, 0.267, 0.149, 0.316, 0.22, 0, 0, s * 0.35);
    for (const j of [-1, 0, 1]) h.oval(accent, j * 0.17, 0.764, 0.446, 0.031, 0.075, 0.022, 0, 0, -0.31);
  } else {
    const lift = style === 'quiff' ? 0.107 : 0;
    h.oval(hair, -0.314, 0.578 + lift, 0.34, 0.51, 0.214 + lift, 0.2, 0, 0, 0.331);
    h.oval(hair, 0.437, 0.559, 0.331, 0.406, 0.203, 0.21, 0, 0, -0.382);
    if (lift)
      h.sheet(
        hair,
        0,
        0,
        0.219,
        [
          [-0.606, 0.691],
          [-0.466, 1.13],
          [-0.184, 0.856],
          [0.207, 1.055],
          [0.27, 0.708],
        ],
        0.245
      );
    for (const s of [-1, 1]) h.oval(hair, s * 0.721, 0.308, 0.29, 0.064, 0.244, 0.19, 0, 0, s * 0.2);
    h.oval(accent, -0.379, 0.646 + lift, 0.446, 0.178, 0.033, 0.025, 0, 0, 0.343);
  }
  if (p.outfit === 'gymer') {
    h.box(red, 0, 0.494, 0.469, 1.569, 0.161, 0.076);
    h.box(cream, 0, 0.531, 0.512, 1.567, 0.027, 0.022);
  }
  if (p.mark === 'flower') {
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5;
      h.oval(cream, 0.626 + 0.097 * Math.cos(a), 0.462 + 0.097 * Math.sin(a), 0.544, 0.076, 0.072, 0.048);
    }
    h.oval(gold, 0.626, 0.462, 0.579, 0.067, 0.064, 0.056);
  } else if (!p.cut && girl && p.outfit !== 'gymer') {
    for (const s of [-1, 1]) h.oval(gold, 0.616, 0.476, 0.475, 0.122, 0.036, 0.043, 0, 0, s * 0.79);
  } else if (!p.cut && p.outfit !== 'gymer') h.oval(hair, -0.117, 0.869, 0, 0.214, 0.07, 0.28, 0, 0, -0.66);
  if (p.mark === 'glasses') {
    // Cut annuli from narrow paper strips so the eyes can move behind the frames.
    for (const s of [-1, 1]) {
      for (let i = 0; i < 28; i++) {
        const a = (Math.PI * 2 * i) / 28;
        h.box(
          '#61362c',
          s * 0.292 + 0.219 * Math.cos(a),
          0.041 + 0.197 * Math.sin(a),
          0.432,
          0.034,
          0.054,
          0.047,
          0,
          0,
          a
        );
      }
      h.box('#61362c', s * 0.593, 0.073, 0.425, 0.181, 0.032, 0.035);
      h.oval(gold, s * 0.532, 0.082, 0.459, 0.033, 0.033, 0.019);
    }
    h.box('#61362c', 0, 0.064, 0.433, 0.163, 0.032, 0.033);
  }
  if (p.mark === 'moustache')
    for (const s of [-1, 1]) h.oval(hair, s * 0.109, -0.165, 0.411, 0.134, 0.052, 0.045, 0, 0, -s * 0.28);
}

export function outfit(body, p) {
  const cloth = p.outfit;
  if (cloth === 'runner' || cloth === 'varsity' || cloth === 'cardigan') {
    body.box(cream, 0, 1.484, 0.306, 0.044, 0.65, 0.048);
    body.box(cream, 0, 1.192, 0.306, 0.954, 0.044, 0.04);
    for (const s of [-1, 1]) {
      body.box(cream, s * 0.327, 1.385, 0.302, 0.167, 0.039, 0.038, 0, 0, 0.317 * s);
      if (cloth === 'cardigan') body.oval(gold, s * 0.15, 1.75, 0.335, 0.039, 0.039, 0.051);
    }
    if (cloth !== 'cardigan') {
      body.oval(cream, 0.293, 1.614, 0.324, 0.125, 0.124, 0.043, 0, 0, 0, 6);
      body.oval(cloth === 'runner' ? gold : red, 0.293, 1.614, 0.36, 0.081, 0.079, 0.04, 0, 0, 0, 6);
    }
  }
  if (cloth === 'apron' || cloth === 'overalls') {
    const bib = cloth === 'apron' ? '#e9b864' : '#355678';
    body.box(bib, 0, 1.349, 0.326, 0.903, 0.616, 0.068);
    for (const s of [-1, 1]) {
      body.box(bib, s * 0.323, 1.808, 0.304, 0.138, 0.432, 0.069, 0, 0, -0.16 * s);
      body.oval(cream, s * 0.312, 1.595, 0.375, 0.045, 0.046, 0.039);
    }
    body.box(cream, 0, 1.312, 0.38, 0.451, 0.23, 0.038);
    body.oval(red, 0, 1.323, 0.414, 0.077, 0.074, 0.04, 0, 0, 0, 6);
  }
  if (cloth === 'sailor') {
    body.box(cream, 0, 1.175, 0.296, 0.974, 0.068, 0.042);
    for (const s of [-1, 1]) body.oval(trim, s * 0.132, 1.776, 0.344, 0.145, 0.099, 0.048, 0, 0, s * 0.229);
    body.oval(gold, 0, 1.774, 0.377, 0.073, 0.076, 0.052);
  }
}
