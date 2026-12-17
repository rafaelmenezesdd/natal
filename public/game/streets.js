import {
  T,
  PI,
  group,
  put,
  box,
  cylinder,
  ring,
  star,
  oval,
  material,
  pine,
  red,
  snow,
  wood,
  dark,
  gold,
  lamp,
  halo,
  shade,
  batch,
} from './shapes.js';
import { sky, lighting, blizzard } from './world.js';
import { mission, randomSource } from './map.js';
import { cityPlan, cityGrounds } from './city.js';
import { fir, sleigh, lantern, parcel } from './props.js';
import { pack, facade, signBook } from './architecture.js';

const sides = [-1, 1];
function streetLamp(root, { x, z, horizontal, vertical }, sign) {
  const post = group(root, x, 0, z);
  cylinder(post, dark, 0, 2.326, 0, 0.078, 0.12, 4.652, 8);
  cylinder(post, dark, 0, 0.402, 0, 0.191, 0.287, 0.804, 8);
  cylinder(post, gold, 0, 0.85, 0, 0.193, 0.193, 0.107, 8);
  cylinder(post, dark, 0, 4.608, 0, 0.363, 0.198, 0.214, 8);
  cylinder(post, lamp, 0, 4.99, 0, 0.361, 0.292, 0.628, 8);
  cylinder(post, dark, 0, 5.447, 0, 0.082, 0.527, 0.342, 8);
  cylinder(post, 0xf3f5ff, 0, 5.563, 0, 0.031, 0.432, 0.251, 8);
  for (const s of sides)
    for (const j of sides) box(post, dark, s * 0.231, 4.99, j * 0.231, 0.054, 0.722, 0.054);
  for (const [a, name, y] of [
    [0, horizontal, 3.896],
    [PI / 2, vertical, 3.072],
  ]) {
    const arm = group(post, 0, y, 0);
    arm.rotation.y = a;
    box(arm, dark, 0, 0, 0, 3.956, 0.811, 0.209);
    box(arm, 0xf1f9ff, 0, 0.442, 0, 4.011, 0.092, 0.267);
    sign(arm, name, 0, 0, 0.111, 3.897, 0.752, 'street');
    sign(arm, name, 0, 0, -0.111, 3.897, 0.752, 'street', PI);
  }
}

function car(root, c) {
  const h = group(root, c.x, 0, c.z);
  h.rotation.y = c.vertical ? PI / 2 : 0;
  const color = [0x9e2945, 0x346582, 0x247366, 0xf6a539, 0x484e68][c.color];
  box(h, color, 0, 0.682, 0, 3.84, 0.826, 1.744, 0.212);
  box(h, 0x19273d, 0, 0.368, 0, 3.948, 0.2, 1.776, 0.097);
  box(h, 0x224967, 0.139, 1.296, 0, 2.393, 0.91, 1.583, 0.227);
  box(h, color, 0.139, 1.749, 0, 2.39, 0.148, 1.676, 0.071);
  box(h, 0xf4f9ff, 0.139, 1.848, 0, 2.361, 0.139, 1.662, 0.061);
  box(h, 0xe4efff, -1.401, 1.098, 0, 0.807, 0.111, 1.597, 0.054);
  for (const s of sides) {
    box(h, color, 0.044, 1.337, s * 0.784, 0.133, 0.712, 0.081);
    box(h, lamp, -1.906, 0.794, s * 0.528, 0.093, 0.242, 0.391);
    box(h, red, 1.906, 0.808, s * 0.528, 0.092, 0.217, 0.453);
    for (const j of sides) {
      cylinder(h, 0x10152a, j * 1.268, 0.436, s * 0.826, 0.407, 0.407, 0.229, 12).rotation.x = PI / 2;
      cylinder(h, 0x99a5af, j * 1.268, 0.436, s * 0.95, 0.214, 0.214, 0.043, 10).rotation.x = PI / 2;
    }
  }
}
function pavement(root, layout) {
  const {
    bounds: [x0, x1, z0, z1],
    rows,
    cols,
    width,
  } = layout;
  const road = 0x425476;
  const paint = 0xbfcadb;
  const mid = (x0 + x1) / 2;
  const center = (z0 + z1) / 2;
  box(root, 0x9cbae0, mid, -0.2, center, x1 - x0 + 50, 0.31, z1 - z0 + 50);
  for (const v of cols) box(root, road, v.at, -0.091, center, width, 0.173, z1 - z0 - 2);
  for (const h of rows) box(root, road, mid, -0.088, h.at, x1 - x0 - 2, 0.174, width);
  for (const { x, z, w, d } of layout.plots) {
    box(root, 0xb9cae2, x, -0.087, z, w, 0.215, d);
    box(root, 0xd7e6f5, x, -0.061, z, w - 4.41, 0.18, d - 4.41);
    for (const s of sides) {
      for (let i = 0; i < Math.round(w / 1.31); i++)
        box(
          root,
          0xe3ecf9,
          x - w * 0.5 + ((i + 0.5) * w) / Math.round(w / 1.31),
          0.019,
          z + s * (d * 0.5 - 0.129),
          w / Math.round(w / 1.31) - 0.047,
          0.056,
          0.279,
        );
      for (let j = 0; j < Math.round(d / 1.31); j++)
        box(
          root,
          0xe3ecf9,
          x + s * (w * 0.5 - 0.129),
          0.019,
          z - d * 0.5 + ((j + 0.5) * d) / Math.round(d / 1.31),
          0.277,
          0.056,
          d / Math.round(d / 1.31) - 0.047,
        );
    }
  }
  for (const vertical of [false, true]) {
    const lanes = vertical ? cols : rows,
      crosses = vertical ? rows : cols;
    for (const lane of lanes) {
      const strip = group(root, vertical ? lane.at : 0, 0, vertical ? 0 : lane.at);
      strip.rotation.y = vertical ? -PI / 2 : 0;
      for (let i = 0; i < crosses.length - 1; i++) {
        const start = crosses[i].at + width / 2,
          length = crosses[i + 1].at - crosses[i].at - width;
        for (const s of sides) {
          box(strip, paint, start + length / 2, 0.004, s * (width / 2 - 0.39), length, 0.006, 0.094);
          for (let k = 0; k < 9; k++)
            box(
              strip,
              paint,
              start + length / 2 + s * (length / 2 - 1.62),
              0.009,
              ((k - 4) * width) / 10,
              1.973,
              0.006,
              width / 18,
            );
        }
        for (let k = 4; k < length - 3; k += 3.8)
          box(strip, 0xe5ce91, start + k, 0.006, 0, 1.769, 0.01, 0.139);
      }
    }
  }
  for (const h of layout.homes) {
    const path = group(root, h.x, 0, h.z);
    path.rotation.y = h.angle;
    for (let i = 0; i < 4; i++)
      box(path, 0x90a4bc, 0, 0.033, h.deep / 2 + 0.61 + i * 0.562, 2.409, 0.017, 0.53);
  }
}

export function cityScene(config, overview = false) {
  const layout = cityPlan(config);
  const rng = randomSource(config.seed);
  const scene = new T.Scene();
  scene.background = new T.Color(0x162c50);
  const key = lighting(scene, false);
  key.intensity = 1.74;
  scene.add(key.target);
  const horizon = group(scene),
    flakes = group(scene);
  if (!overview) {
    sky(horizon, rng);
    scene.fog = new T.FogExp2(
      0x485f8f,
      config.weather === 'storm' ? 0.0245 : config.weather === 'clear' ? 0.011 : 0.0157,
    );
  }
  const snowing = overview ? () => {} : blizzard(flakes, rng, config.weather);
  const {
    bounds: [x0, x1, z0, z1],
  } = layout;
  const streets = group(scene),
    square = group(scene),
    signs = signBook();
  pavement(streets, layout);
  for (const carInfo of layout.cars) car(streets, carInfo);
  for (const info of layout.lamps) streetLamp(streets, info, signs.sign);
  for (const [x, z, h] of layout.trees) {
    cylinder(streets, wood, x, 0.47, z, 0.126, 0.177, 0.942, 8);
    for (let i = 0; i < 4; i++) {
      const y = h * (0.288 + 0.182 * i),
        r = h * (0.243 - 0.045 * i);
      const shrub = cylinder(streets, 0x0d594e, x, y, z, 0.061, 1, 1, 10);
      shrub.scale.set(r, h * 0.421, r);
      const cap = cylinder(streets, 0xe7f2ff, x, y + 0.28, z, 0.046, 1, 1, 10);
      cap.scale.set(r * 0.87, h * 0.398, r * 0.87);
    }
  }
  for (const [x, z] of layout.benches) {
    for (const s of sides) {
      box(streets, dark, x + s * 1.091, 0.359, z, 0.132, 0.723, 0.91);
      box(streets, dark, x + s * 1.091, 1.034, z - 0.452, 0.142, 1.02, 0.115);
    }
    for (let j = 0; j < 3; j++) {
      box(streets, wood, x, 0.711, z - 0.266 + j * 0.273, 3.11, 0.128, 0.251);
      box(streets, wood, x, 1.001 + j * 0.216, z - 0.455, 3.11, 0.19, 0.152);
    }
    box(streets, snow, x, 1.586, z - 0.452, 3.18, 0.159, 0.247, 0.067);
  }
  // Forest and mountain rim beyond the outer roads.
  for (let i = 0; i < 52; i++) {
    const a = (i * PI) / 26;
    const x = (x1 + x0) / 2 + Math.sin(a) * (x1 - x0) * 0.837,
      z = (z0 + z1) / 2 + Math.cos(a) * (z1 - z0) * 0.837;
    const hill = cylinder(streets, 0x526b96, x, 0, z, 0.049, 1, 1, 8);
    hill.scale.set(18, 13 + rng() * 48, 18);
  }
  for (const s of sides) {
    for (let i = 0; i < 33; i++) {
      const h = rng() * 5 + 5;
      for (const [x, z] of [
        [s < 0 ? x0 - 3 : x1 + 3, z0 + (i * (z1 - z0)) / 32],
        [x0 + (i * (x1 - x0)) / 32, s < 0 ? z0 - 3 : z1 + 3],
      ]) {
        cylinder(streets, 0x1e5462, x, h * 0.36, z, 0.061, 1, 1, 9).scale.set(2.81, h, 2.81);
        cylinder(streets, 0xc7defb, x, h * 0.63, z, 0.041, 1, 1, 9).scale.set(1.95, h * 0.712, 1.95);
      }
    }
    for (const z of [-7, 5.55]) lantern(square, s * 3.35, z);
  }
  for (let i = 0; i < 38; i++) {
    for (let j = 0; j < 4; j++) {
      box(
        streets,
        i % 3 ? 0x8da5c3 : 0x9bb0d2,
        (j - 1.5) * 0.923,
        0.018,
        -14.01 + i * 0.735,
        0.901,
        0.042,
        0.703,
      );
      if (i < 14)
        box(streets, 0x97a9c6, -12.592 + i * 1.922, 0.018, -4.74 + j * 0.711, 1.891, 0.043, 0.69);
    }
  }
  const [ix, iz, iw, ih] = mission.ice;
  oval(square, material(0x68cbea, 'metal'), ix, 0.019, iz, iw, 0.037, ih, 32);
  for (let i = 0; i < 26; i++) {
    const a = (2 * PI * i) / 26;
    oval(square, snow, ix + Math.cos(a) * iw, 0.02, iz + Math.sin(a) * ih, 0.575, 0.176, 0.422, 9);
  }
  fir(square, -6.521, 1.153, 7.66, true);
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3;
    parcel(square, [red, pine, 0x475da1][i % 3]).position.set(
      -6.52 + 1.914 * Math.cos(a),
      0.351,
      1.153 + 1.914 * Math.sin(a),
    );
  }
  sleigh(square, ...mission.sleigh);
  put(scene, new T.PointLight(0xffaa4c, 16, 8), -5, 2, 2.56);
  const moving = new Map();
  for (const h of layout.destinations.filter((h) => !h.tall)) {
    const mount = group(scene, h.x, 0, h.z);
    mount.rotation.y = h.angle;
    moving.set(h.id, mount);
  }
  const zones = layout.plots.map((plot) => {
    const root = group(scene);
    for (const h of layout.homes)
      if (h.district === layout.plots.indexOf(plot)) facade(root, h, signs.sign, moving.get(h.id));
    return { root, plot };
  });
  signs.finish(scene);
  for (const zone of zones) zone.occlude = pack(zone.root);
  pack(streets);
  batch(square);
  const glows = layout.lamps.map(({ x, z }) => halo(scene, x, 4.998, z, 3.59, 0.538));
  const doors = layout.homes.map((h) => {
    const [x, z] = h.door;
    const spot = shade(scene, x, 0.049, z, 5.7, 5.7, 0xffb340, 0.38);
    spot.material.blending = T.AdditiveBlending;
    return spot;
  });
  const portals = [0, 1, 2].map(() => {
    const root = group(scene);
    const rim = ring(root, lamp, 0, 0.251, 0, 0.832, 0.044);
    rim.rotation.x = PI / 2;
    const symbol = star(root, lamp, 0, 1.18, 0, 0.309);
    const glow = halo(root, 0, 1.19, 0, 2.124, 0.7);
    root.visible = false;
    return { root, rim, symbol, glow };
  });
  return {
    scene,
    ...cityGrounds(layout),
    update(dt, t, alert, p, camera, noise, game) {
      for (const [i, { root, rim, symbol, glow }] of portals.entries()) {
        const stop =
          game?.goalHome ||
          (p && !game?.held ? game?.stops?.find((h) => Math.hypot(h.x - p.x, h.z - p.z) < 11) : null);
        const entry = stop?.routes[i];
        root.visible =
          !!p && !!entry && !game.roof && !game.flight && Math.hypot(p.x - stop.x, p.z - stop.z) < 13.5;
        if (!root.visible) continue;
        root.position.set(entry.point[0], 0, entry.point[1]);
        symbol.position.y = 1.232 + Math.sin(t * 3) * 0.185;
        symbol.rotation.y = t * 1.895;
        rim.scale.setScalar(0.93 + 0.074 * Math.sin(t * 3));
        glow.material.opacity = game.choice === i ? 0.81 : 0.36;
      }
      // Keep the camera outside the character. Only hide a building if the sight
      // line passes through it, including a porch overhanging the sidewalk.
      for (const h of layout.homes) {
        let hide = false;
        if (
          p &&
          game?.roof?.id !== h.id &&
          game?.flight?.h.id !== h.id &&
          Math.abs(p.x - h.x) < 17 &&
          Math.abs(p.z - h.z) < 17
        ) {
          for (let f = 0.13; f <= 1.001; f += 0.087) {
            const dx = p.x + (camera.position.x - p.x) * f - h.x;
            const dz = p.z + (camera.position.z - p.z) * f - h.z;
            const across = Math.abs(h.vertical ? dz : dx);
            const depth = (h.vertical ? dx : dz) * h.side;
            const front = depth > 0 && across < 1.98;
            if (across < h.facade / 2 + 0.28 && Math.abs(depth) < h.deep / 2 + (front ? 1.64 : 0.23)) {
              // A camera looking *at* the front door must still show it.
              const toward =
                (camera.position.x - p.x) * (h.x - p.x) + (camera.position.z - p.z) * (h.z - p.z);
              if (toward > 0) hide = true;
              break;
            }
          }
        }
        zones[h.district].occlude(h.id, hide);
        const mount = moving.get(h.id);
        if (mount) {
          mount.visible = !hide && Math.hypot(h.x - (p?.x || 0), h.z - (p?.z || 0)) < 80;
          const swing = game?.push?.id === h.id && game.push.method === 'door' ? game.push.amount : 0;
          const ajar = game?.opened?.has(h.id) ? 0.13 : 0;
          const rot = mount.userData.hinge.rotation;
          rot.y = T.MathUtils.damp(rot.y, -1.46 * Math.max(swing, ajar), 18, dt);
        }
      }
      const x = p?.x || 0,
        z = p?.z || 0;
      horizon.position.set(x, 0, z);
      flakes.position.set(x, 0, z);
      key.position.set(x - 8, 18, z + 7);
      key.target.position.set(x, 0, z);
      snowing(dt, t);
      square.visible = Math.hypot(x, z) < 52;
      for (const obj of [...glows, ...doors])
        obj.visible = Math.hypot(obj.position.x - x, obj.position.z - z) < 32;
      for (const { root, plot } of zones) root.visible = Math.hypot(plot.x - x, plot.z - z) < 83;
    },
  };
}
