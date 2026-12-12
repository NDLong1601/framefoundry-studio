// Default paper lighting. An author's film or shot mood takes precedence.
export function daylight({ time, weather }) {
  const night = time === 'night',
    wet = weather === 'rain',
    late = time === 'sunset';
  const mood = {
    key: '#ffebc6',
    ki: 3.15,
    dir: [-0.74, 1.04, 0.47],
    fill: '#daefff',
    fi: 1.12,
    sky: '#fff4e1',
    skyG: '#cab797',
    si: 0.69,
    leak: '#8a6548',
    wrap: 0.28,
    lamp: 0,
    post: {
      exposure: 0.94,
      saturation: 0.92,
      contrast: 1.045,
      haze: '#f2dfca',
      hazeStart: 15,
      hazeEnd: 84,
      hazeAmount: 0.55,
      vignette: 0.045,
      shadowTint: '#463645',
      shadowLift: 0.025,
    },
  };
  if (late) {
    Object.assign(mood, { key: '#ffbe81', ki: 3.37, dir: [-0.91, 0.59, 0.41], sky: '#ffdbac', fill: '#b1c7fd', lamp: 1.3 });
    mood.post.haze = '#ffc08e';
  }
  if (wet) {
    Object.assign(mood, { key: '#c8dded', ki: 2.2, sky: '#bed3dc', fill: '#adc5e4', lamp: 2 });
    Object.assign(mood.post, { haze: '#a7c0d0', hazeEnd: 66, saturation: 0.83 });
  }
  if (night) {
    Object.assign(mood, {
      key: '#96b7ff',
      ki: 1.44,
      dir: [0.73, 0.79, -0.62],
      sky: '#7591cd',
      skyG: '#525783',
      fill: '#9cb4ff',
      fi: 0.91,
      leak: '#373263',
      lamp: 5.4,
    });
    Object.assign(mood.post, { haze: '#3f5181', exposure: 1.02, shadowTint: '#243556', vignette: 0.13 });
  }
  return mood;
}
