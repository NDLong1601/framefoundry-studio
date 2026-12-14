// Opt-in continuous neighbourhood. V2 still paints isolated stages when the
// "world" block is absent. Stations here are just points on the shared map.
import { paperShop } from './world/stock.js';
import { cafe, clockTower, gym, house } from './world/buildings.js';
import { ground, horizon, park, streets, canal } from './world/scenery.js';

import { plotsFor, roadPlan } from './world/routes.js';
import { terrain } from './world/terrain.js';
import { place } from './world/places.js';
import { activity, weather, crossRooms } from './world/life.js';
const catalog = await (await fetch(new URL('./world/catalog.json', import.meta.url))).json();

// Angles are evaluated from absolute time, including after a capture restart.
// This avoids accumulating errors when a film is rendered in separate chunks.
export function hingeAmount(keys, time) {
  let start = 0,
    from = 0;
  for (const [end, to] of keys) {
    if (time < end) {
      const f = Math.max(0, (time - start) / (end - start));
      return from + (to - from) * f * f * (3 - 2 * f);
    }
    from = to;
    start = end;
  }
  return from;
}

export function buildWorld(H, config, duration, shots, acting = false) {
  if (!Object.hasOwn(catalog.maps, config.kind)) throw new Error('Unknown world.kind: ' + config.kind);
  if (!Number.isFinite(duration) || duration <= 1) throw new Error('Invalid duration');
  if ('gym' in config && (!config.gym || typeof config.gym !== 'object' || Array.isArray(config.gym))) {
    throw new Error('world.gym must be an object');
  }
  if ('sceneryOnly' in config && typeof config.sceneryOnly !== 'boolean') {
    throw new Error('world.sceneryOnly must be a boolean');
  }
  if ('seed' in config && !Number.isSafeInteger(config.seed)) throw new Error('world.seed must be a safe integer');
  for (const [field, choices] of Object.entries({
    layout: ['classic', 'districts'],
    style: catalog.styles,
    life: ['off', 'quiet', 'full'],
    time: ['day', 'sunset', 'night'],
    weather: ['clear', 'rain'],
  }))
    if (field in config && !choices.includes(config[field])) throw Error('Invalid world.' + field);
  if ('gym' in config && config.kind !== 'pho-nang') throw Error('world.gym requires pho-nang');
  const detailed = config.layout === 'districts';
  const shop = paperShop(H, detailed);
  const root = shop.group(H.scene, config.kind);
  const map = catalog.maps[config.kind],
    original = map.theme === 'canal';
  const sites = 'sites' in config ? config.sites : map.defaults;
  if (
    !Array.isArray(sites) ||
    sites.length !== map.plots.length ||
    new Set(sites).size !== sites.length ||
    sites.some((id) => !Object.hasOwn(catalog.places, id) || (original && Object.hasOwn(catalog.canalAnchors, id)))
  )
    throw Error('Invalid world.sites');
  if (
    'linkRooms' in config &&
    (typeof config.linkRooms !== 'boolean' ||
      (config.linkRooms && (!detailed || config.kind !== 'khu-dan-cu' || !sites.every((s) => catalog.domestic.includes(s)))))
  )
    throw Error('Invalid world.linkRooms');
  for (const shot of shots) {
    if ('openSite' in shot && !sites.includes(shot.openSite)) throw Error('Invalid shot.openSite');
    if (
      'crossRooms' in shot &&
      (typeof shot.crossRooms !== 'boolean' || (shot.crossRooms && (!config.linkRooms || shot.at !== sites[1])))
    )
      throw Error('Invalid shot.crossRooms');
    if ('quiet' in shot && typeof shot.quiet !== 'boolean') throw Error('Invalid shot.quiet');
    if ('reveal' in shot && (!Number.isFinite(shot.reveal) || shot.reveal <= 0 || shot.reveal > shot.end - shot.start))
      throw Error('Invalid shot.reveal');
  }
  if (shots.filter((s) => s.crossRooms).length > 1) throw Error('Only one shot.crossRooms per film');
  const plots = plotsFor(config, catalog);
  const road = detailed && !original ? roadPlan(map.theme, config.linkRooms) : null;
  const frames = [];
  const animate = (fn) => frames.push(fn);
  const living = config.life !== 'off',
    night = config.time === 'night';
  const seed = Math.abs(config.seed ?? 19);
  let hinges = {};
  const panorama = original && shots.some(s => s.background?.some(e => e.kind === 'rail'));
  const rnd = H.P2.rng(config.seed ?? 19);
  H.scene.background.set(
    night ? '#183354' : config.weather === 'rain' ? '#8699a1' : config.time === 'sunset' ? '#f4b47f' : '#93c9d6'
  );
  horizon(shop, root, rnd, ['city', 'district', 'canal', 'factory'].includes(map.theme), night, living ? animate : null);
  if (original) {
    H.printGround(ground, { ppu: 22 });

    for (const side of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const index = i + (side === 1 ? 3 : 0);
        house(shop, root, side * (7.22 + 7.56 * i), -26, 7.25, 6.8, 2 + (index % 3 === 1 ? 1 : 0), index);
        house(shop, root, side * (26.7 + 7.5 * i), -9.65, 7.24, 8, 2 + (index % 2), index + 2);
      }
    }
    for (let i = 0; i < 5; i++) {
      if (i >= 3) house(shop, root, 7.88 + i * 7.48, 14.9, 7.08, 6.98, 2 + (i % 2), i + 3);
      house(shop, root, -26.8 - i * 7.48, 15.6, 7.24, 7.2, 2 + ((i + 1) % 2), i);
    }
    clockTower(shop, root);
    streets(shop, root, rnd);
    park(shop, root);
    cafe(shop, root);
    canal(shop, root, living ? animate : null);
    hinges = gym(shop, root, panorama);
  } else terrain(H, shop, root, map, plots, rnd, living ? animate : null, night, road, config.weather === 'rain');
  for (const [id, x, z, angle, h] of plots) {
    const mount = shop.group(root, 'lot-' + id, x, h, z);
    mount.rotation.y = angle;
    const options = {
      ...config,
      acting,
      detailed,
      cutaway: config.linkRooms && shots.some((s) => s.camera && s.crossRooms),
      index: sites.indexOf(id),
      theme: map.theme,
      style: config.style ?? catalog.styles[seed % 5],
    };
    const fold = place(shop, mount, id, 0, 0, map.palette, seed % 37, animate, living, !!map.waterfront?.[id], options);
    if (fold)
      animate((t, shot) => {
        const active = shot.at === id || shot.openSite === id || (config.linkRooms && sites.includes(shot.at));
        const progress = active ? (shot.reveal ? Math.min(1, Math.max(0, (t - shot.start) / shot.reveal)) : 1) : 0;
        fold(progress * progress * (3 - 2 * progress));
      });
  }
  if (living) {
    activity(
      shop,
      root,
      animate,
      map.theme,
      original ? [...plots, ['cafe', -11, -10], ['park', -12.9, 16.92]] : plots,
      config.life === 'quiet',
      seed,
      road,
      acting
    );
    const walk = shots.filter((s) => s.crossRooms);
    if (walk.length) crossRooms(shop, root, animate, plots, walk[0], acting);
    weather(shop, root, animate, map.theme, rnd, config.weather, night);
  }
  if (night || (detailed && config.time === 'sunset')) {
    for (const x of [-10, 10]) H.lamp(x, 5, 2, 2.2, 14, '#ffac53');
    for (const [id, x, z, a, h] of plots)
      H.lamp(x + 2 * Math.sin(a), h + 6.7, z + 2 * Math.cos(a), 3.75, 16, id === 'pharmacy' ? '#dcfff5' : '#ffe0a8');
  }
  if (detailed) {
    for (const [id, x, z, a, h] of plots) {
      if (
        !catalog.domestic.includes(id) &&
        !['pharmacy', 'hospital', 'clinic', 'office', 'school', 'store', 'supermarket'].includes(id)
      )
        continue;
      const fire = id === 'cabin',
        lamp = id === 'bedroom' && ['timber', 'loft', 'heritage'].includes(config.style ?? catalog.styles[seed % 5]);
      const light = new H.THREE.PointLight(
        fire ? '#ff8123' : catalog.domestic.includes(id) ? '#ffc67e' : '#f3ffff',
        0,
        fire || lamp ? 8 : 14,
        1.25
      );
      const dx = fire ? -3.5 : lamp ? 2.59 : 0,
        dz = fire ? -1.47 : lamp ? -3.23 : 1;
      light.position.set(
        x + dx * Math.cos(a) + dz * Math.sin(a),
        h + (fire ? 2 : lamp ? 3.38 : 6),
        z + dz * Math.cos(a) - dx * Math.sin(a)
      );
      root.add(light);
      animate((t, shot) => {
        light.intensity =
          shot.at === id || (config.linkRooms && sites.includes(shot.at))
            ? fire
              ? 9 + (living ? 1.3 * Math.sin(13 * t) + Math.sin(21 * t) : 0)
              : lamp
                ? 5
                : night
                  ? 17
                  : 6
            : 0;
      });
    }
  }
  const boulevard = root.getObjectByName('boulevard'),
    palms = root.getObjectByName('shore-palms');
  const windTrees = root.children.filter((n) => n.name === 'wind-tree');
  const streetLights = root.getObjectByName('street-lights');
  const traffic = root.getObjectByName('traffic'),
    residents = root.getObjectByName('residents');
  const extras = root.children.filter((node) => node.name.startsWith('extras-'));
  const tracks = Object.entries(config.gym ?? {}).map(([part, keys]) => {
    if (!Object.hasOwn(hinges, part) || !Array.isArray(keys)) throw new Error('Unknown gym track: ' + part);
    let last = -1;
    for (const key of keys) {
      if (
        !Array.isArray(key) ||
        key.length !== 2 ||
        !key.every(Number.isFinite) ||
        key[0] < 0 ||
        key[0] <= last ||
        key[0] > duration ||
        key[1] < 0 ||
        key[1] > 1
      ) {
        throw new Error('world.gym.' + part + ' expects increasing [seconds, amount in 0..1]');
      }
      last = key[0];
    }
    return { pivots: hinges[part], keys };
  });
  function pose(t) {
    const shot = shots.findLast((s) => s.start <= t) ?? shots[0];
    const inside = sites.includes(shot.at);
    if (detailed) {
      for (const node of windTrees) node.visible = !inside;
      if (boulevard) boulevard.visible = ['plaza', 'street', 'clock'].includes(shot.at);
      if (palms) palms.visible = !inside || ['beach', 'port'].includes(shot.at);
    }
    if (streetLights) streetLights.visible = !inside;
    if (traffic) {
      // While a site folds open (shot.reveal) the camera is still outside, so
      // people and traffic keep moving on the street below until the room is
      // open; by then the camera has come in and the street is out of frame.
      // Lamps and trees stay hidden: they stand between the camera and the room.
      const outside = shot.reveal && shot.quiet !== true && t < shot.start + shot.reveal;
      const focus = shot.quiet === true || (inside && !outside && shot.at !== 'park');
      traffic.visible = residents.visible = !focus;
      for (const node of extras) node.visible = !shot.quiet;
    }
    for (const fn of frames) fn(t, shot);
    for (const { pivots, keys } of tracks) {
      const amount = hingeAmount(keys, t);
      for (const [node, axis, max] of pivots) {
        node.rotation[axis] = max * amount;
        if (panorama && pivots === hinges.roof) node.visible = amount < 1;
      }
    }
  }
  H.onStep(pose);
  H.onRestart(() => pose(0));
  pose(0);
  return root;
}
