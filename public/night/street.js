import {
  T,
  group,
  box,
  oval,
  cylinder,
  star,
  ring,
  pipe,
  put,
  mesh,
  shade,
  paint,
  snow,
  walnut,
  oak,
  holly,
  wine,
  cream,
  glowMat,
  light,
  frame,
  night,
  glow,
  pool,
  textPlate,
  freeze,
  trim,
  wreath,
  sconce,
  pineTree,
  pi,
  sides,
  TAU,
  steel,
  brass,
} from './craft.js';
import { sculpt } from '../game/shapes.js';
import { clamp, smooth, dist, H } from './plan.js';

import { motion, laneDist } from './traffic.js';
import { road, inLot } from './plan.js';
import { randomSource } from '../game/map.js';
import { atHome, atShop, aboard } from './manifest.js';
import { streetWindow } from './valley.js';
const tailLight = glowMat(0xff3530),
  blue = glowMat(0x328aff);
function automobile(scene, index, police = false) {
  const g = group(scene),
    shell = group(g),
    tire = 0x1d1d29;
  const paintwork = police
    ? 0xebece8
    : [0x8c2934, 0x155154, 0x374265, 0xb16a34, 0x949fab, 0x692849][index % 6];
  const wheels = [];
  box(shell, steel, 0, 0.442, 0, 1.855, 0.385, 4.483, 0.148);
  box(shell, paintwork, 0, 0.793, 0, 1.947, 0.623, 4.536, 0.214);
  box(shell, 0x152e42, 0, 1.202, -0.212, 1.724, 0.931, 2.66, 0.341);
  box(shell, paintwork, 0, 1.682, -0.243, 1.621, 0.164, 2.117, 0.089);
  box(shell, steel, 0, 0.742, 2.251, 0.946, 0.261, 0.132, 0.032);
  for (let i = 0; i < 4; i++) box(shell, 0x9caab1, 0, 0.661 + i * 0.063, 2.321, 0.883, 0.017, 0.027);
  box(shell, frame, 0, 0.453, 2.246, 0.593, 0.154, 0.039);
  for (const k of sides) {
    box(shell, paintwork, k * 0.845, 1.318, -0.13, 0.081, 0.641, 0.108);
    box(shell, paintwork, k * 0.783, 1.349, 0.943, 0.111, 0.772, 0.127).rotation.x = -0.445;
    box(shell, steel, k * 1.01, 1.144, 0.766, 0.274, 0.135, 0.207, 0.047);
    box(shell, light, k * 0.656, 0.828, 2.197, 0.427, 0.204, 0.17, 0.052);
    box(shell, tailLight, k * 0.653, 0.844, -2.236, 0.474, 0.246, 0.123, 0.031);
    for (const side of sides) {
      box(shell, steel, k * 0.974, 0.921, side * 0.612 - 0.321, 0.033, 0.049, 0.221);
      const pivot = group(g, k * 0.916, 0.394, side * 1.437);
      for (const [x, r, m] of [
        [0, 0.367, tire],
        [0.123, 0.237, 0xa1acb8],
        [0.145, 0.106, steel],
      ]) {
        cylinder(pivot, m, k * x, 0, 0, r, r, x === 0 ? 0.273 : 0.046, 16).rotation.z = pi / 2;
      }
      for (let j = 0; j < 3; j++)
        box(pivot, steel, k * 0.156, 0, 0, 0.017, 0.365, 0.041).rotation.x = (pi * j) / 3;
      wheels.push(pivot);
    }
    if (police) {
      box(shell, 0x183359, k * 0.977, 0.703, 0, 0.036, 0.321, 2.071);
      textPlate(shell, 'POLÍCIA', k * 0.998, 0.71, 0.011, 1.02, 0.273, '#f4d697', '#183359', (k * pi) / 2);
    }
    glow(shell, k * 0.681, 0.829, 2.327, 1.58, 0xffe1ad, 0.657);
  }
  pool(g, 0, 0.059, 0, 3.891, 6.594, 0.93);
  const wash = shade(g, 0, 0.072, 4.64, 5.334, 9.414, 0xffdea5, 0.41);
  wash.material.blending = T.AdditiveBlending;
  const lamps = [];
  if (police) {
    box(shell, steel, 0, 1.799, 0, 1.47, 0.142, 0.343);
    for (const k of sides) {
      const q = group(g, k * 0.414, 1.921, 0);
      box(q, k > 0 ? tailLight : blue, 0, 0, 0, 0.603, 0.158, 0.275, 0.036);
      glow(q, 0, 0.098, 0, 2.8, k > 0 ? 0xff3026 : 0x2472ff, 0.971);
      lamps.push(q);
    }
  }
  freeze(shell);
  return (a, d, t, s) => {
    g.visible = police || d < 89;
    if (!g.visible) return;
    g.position.set(a.x, 0.033, a.z);
    g.rotation.y = a.yaw;
    wheels.forEach((o) => {
      o.rotation.x = t * 22;
    });
    lamps.forEach((o, i) => (o.visible = !s.sled.report || Math.sin(t * 19) * (i === 0 ? 1 : -1) > 0));
  };
}
function pedestrian(scene, index, uniform = false) {
  const g = group(scene),
    body = group(g),
    skin = [0xbd7755, 0xf1bd83, 0x95563e][index % 3],
    hat = uniform ? steel : [wine, cream, holly][index % 3];
  const coat = uniform ? 0x182e55 : [0xa47042, 0x653256, 0x347476, 0x314564][index % 4];
  const limbs = [];
  sculpt(
    body,
    coat,
    [
      [0.637, 0.255, 0.184],
      [0.89, 0.213, 0.165],
      [1.281, 0.26, 0.186],
      [1.384, 0.173, 0.133],
    ],
    12,
  );
  cylinder(body, hat, 0, 1.36, 0, 0.188, 0.241, 0.098, 14);
  oval(body, skin, 0, 1.557, 0, 0.184, 0.229, 0.2, 12);
  oval(body, hat, 0, 1.722, -0.034, 0.227, 0.178, 0.243, 12);
  cylinder(body, hat, 0, 1.716, 0, 0.226, 0.241, 0.111, 15);
  if (uniform) {
    box(body, steel, 0, 1.672, 0.186, 0.399, 0.056, 0.269, 0.023);
    star(body, brass, 0.111, 1.252, 0.186, 0.073);
  } else {
    oval(body, cream, 0, 1.927, -0.061, 0.073);
    box(body, hat, 0.043, 1.174, 0.193, 0.118, 0.378, 0.057);
  }
  for (const s of sides) {
    oval(body, night, s * 0.079, 1.576, 0.187, 0.016, 0.021, 0.014, 8);
    const leg = group(g, 0.119 * s, 0.83, 0),
      arm = group(g, s * 0.244, 1.281, 0);
    cylinder(leg, steel, 0, -0.361, 0, 0.094, 0.084, 0.704, 8);
    oval(leg, night, 0, -0.727, 0.044, 0.115, 0.099, 0.179, 10);
    oval(arm, coat, s * 0.041, -0.226, 0, 0.091, 0.322, 0.111, 9);
    oval(arm, hat, s * 0.054, -0.536, 0, 0.079, 0.112, 0.086, 9);
    limbs.push({ leg, arm, s });
  }
  pool(g, 0, 0.083, 0, 1.373, 1.14);
  freeze(body);
  return (a, d, t) => {
    g.visible = d < 61;
    if (!g.visible) return;
    const gait = t * (uniform ? 9.5 : 6.33) + index;
    g.position.set(a.x, 0.034, a.z);
    g.rotation.y = a.yaw;
    body.position.y = 0.034 * Math.sin(gait * 2);
    body.rotation.y = 0.069 * Math.cos(gait);
    for (const { arm, leg, s } of limbs) {
      leg.rotation.x = s * 0.407 * Math.sin(gait);
      arm.rotation.x = -s * 0.32 * Math.sin(gait);
    }
  };
}
function station(scene, l) {
  const { x, z } = l.depot;
  const a = group(scene, x, 0, z);
  box(a, paint(0x60585b, 'brick', 5, 3), 0, 3.082, -8.701, 18.056, 6.164, 9);
  box(a, steel, 0, 6.206, -8.71, 18.549, 0.213, 9.461);
  box(a, snow, 0, 6.391, -8.71, 18.653, 0.212, 9.583);
  textPlate(a, 'DELEGACIA', 0, 4.918, -4.061, 7.248, 1.399, '#fdd081', '#192b4a');
  for (const s of sides) {
    streetWindow(a, 5.834 * s, 2.822, -4.119, 3.076, 2.831, true, false);
    box(a, steel, s * 1.098, 1.692, -4.11, 2.123, 3.414, 0.132);
    box(a, 0x4f6975, s * 1.098, 2.147, -4.021, 1.922, 2.169, 0.086);
    sconce(a, s * 2.593, 2.746, -4.053);
    for (const [px, pz, length, rot] of [
      [s * 9, 0.57, 10, pi / 2],
      [s * 5.78, 5.45, 6.43, 0],
    ]) {
      const b = group(a, px, 0, pz);
      b.rotation.y = rot;
      for (let i = 0; i <= length / 0.28; i++)
        box(b, steel, -length * 0.5 + i * 0.28, 1.092, 0, 0.053, 2.16, 0.052);
      for (const y of [0.331, 1.764, 2.163]) box(b, steel, 0, y, 0, length, 0.059, 0.064);
    }
    cylinder(a, steel, s * 2.571, 1.273, 5.437, 0.122, 0.129, 2.574);
    oval(a, light, s * 2.571, 2.598, 5.437, 0.172);
    glow(a, s * 2.571, 2.653, 5.437, 1.353);
  }
  textPlate(a, 'PÁTIO', 4.036, 1.263, 5.529, 2.63, 0.817);
  freeze(a);
}
export function streets(scene, l) {
  station(scene, l);
  const patrol = automobile(scene, 0, true),
    officer = pedestrian(scene, 0, true);
  const cars = Array.from({ length: 12 }, (_, i) => automobile(scene, i));
  const walkers = cars.map((_, i) => pedestrian(scene, i));
  const glowcar = put(scene, new T.PointLight(0xff4744, 0, 12, 1.849));
  const cone = group(scene);
  const wedge = new T.Shape();
  wedge.moveTo(0, 0);
  wedge.absarc(0, 0, 8.53, -pi / 2 - 1.12, -pi / 2 + 1.12, false);
  wedge.lineTo(0, 0);
  const arc = new T.Mesh(
    new T.ShapeGeometry(wedge),
    new T.MeshBasicMaterial({
      color: 0xffbd5e,
      opacity: 0.233,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  arc.rotation.x = -pi / 2;
  cone.add(arc);
  return (s, cam, t, dt) => {
    const p = cam.position,
      v = s.sled,
      tick = s.time;
    for (const [i, car] of cars.entries()) {
      const a = motion(l, tick, i),
        w = motion(l, tick, i, true);
      car(a, dist(p, a), tick, s);
      walkers[i](w, dist(p, w), tick);
    }
    patrol(v.patrol, dist(p, v.patrol), tick, s);
    officer(v.guard, dist(p, v.guard), tick);
    glowcar.position.set(v.patrol.x, 2.32, v.patrol.z);
    glowcar.intensity = v.report ? 48 : 0;
    glowcar.color.setHex(Math.sin(t * 19) > 0 ? 0xff2638 : 0x245eff);
    cone.visible = v.mode === 'depot';
    cone.position.set(v.guard.x, 0.107, v.guard.z);
    cone.rotation.y = v.guard.yaw;
  };
}
// Soft drifts, raised verges and sole impressions shared by nearby players.
export function tracks(scene, l) {
  const rng = randomSource(l?.seed || 24),
    banks = new Map();
  const sector = (x, z) => {
    const ix = Math.floor(x / 36),
      iz = Math.floor(z / 36),
      key = ix + ':' + iz;
    if (!banks.has(key)) banks.set(key, { g: group(scene), x: (ix + 0.5) * 36, z: (iz + 0.5) * 36 });
    return banks.get(key).g;
  };
  if (l) {
    for (const line of l.city.lanes) {
      for (let i = -110; i <= 110; i++) {
        const u = i * 2.26;
        for (const s of sides) {
          const off = s * (7.473 + rng() * 0.98),
            r = road(line, u) + off;
          const x = (line.vertical ? r : u) - l.house.x,
            z = (line.vertical ? u : r) - l.house.z;
          if (
            Math.abs(x) > 143 ||
            Math.abs(z) > 129 ||
            (Math.abs(x) < 4 && z > 0 && z < 22) ||
            (Math.abs(x - l.depot.x) < 4 && Math.abs(z - l.depot.z) < 14)
          )
            continue;
          if (l.city.lanes.some((a) => a.vertical !== line.vertical && Math.abs(road(a, r) - u) < 7.8))
            continue;
          const m = oval(
            sector(x, z),
            snow,
            x,
            -0.279,
            z,
            1.035 + rng() * 0.541,
            0.384 + 0.298 * rng(),
            1.315 + rng() * 1.131,
            9,
          );
          if (!line.vertical) m.rotation.y = pi / 2;
        }
      }
    }
  }
  for (let i = 0; i < 480; i++) {
    const x = (rng() - 0.5) * (l ? 151 : 57),
      z = (rng() - 0.5) * (l ? 157 : 55) + (l ? 0 : 12);
    if (
      (l &&
        (inLot({ x, z, y: 0 }, l) ||
          laneDist(l, { x, z }) < 7 ||
          (Math.abs(x) < 12 && Math.abs(z) < 14))) ||
      (!l && (atHome({ x, z }) || atShop({ x, z })))
    )
      continue;
    oval(sector(x, z), snow, x, -0.137, z, 1 + rng() * 2, 0.16 + rng() * 0.156, 0.729 + rng() * 1.834, 8);
  }
  for (const b of banks.values()) freeze(b.g);
  const mat = new T.MeshBasicMaterial({
    color: 0x899bbd,
    opacity: 0.66,
    transparent: true,
    depthWrite: false,
  });
  const tread = new T.InstancedMesh(new T.SphereGeometry(1, 9, 6), mat, 420);
  const lip = new T.InstancedMesh(tread.geometry, new T.MeshStandardMaterial({ color: 0xe8f4ff }), 420);
  scene.add(tread, lip);
  tread.count = lip.count = 0;
  tread.frustumCulled = lip.frustumCulled = false;
  const last = [],
    work = new T.Object3D();
  let index = 0;
  return (s, cam) => {
    for (const b of banks.values()) b.g.visible = cam.position.y >= 0 && dist(b, cam.position) < 93;
    for (const p of s.players) {
      const a = last[p.id];
      if (a && dist(a, p) < 0.631) continue;
      const side = a ? -a.side : 1;
      last[p.id] = { x: p.x, z: p.z, side };
      if (
        !a ||
        aboard(p) ||
        p.floor !== 0 ||
        p.jump ||
        p.ride ||
        p.zip ||
        dist(a, p) > 3 ||
        (l ? inLot(p, l) || laneDist(l, p) < 6.91 : atHome(p) || atShop(p))
      )
        continue;
      const heading = Math.atan2(p.x - a.x, a.z - p.z);
      for (const offset of [-0.112, 0.089]) {
        work.rotation.y = -heading + side * 0.153;
        work.position.set(
          p.x + Math.cos(heading) * 0.131 * side - Math.sin(heading) * offset,
          0.036,
          p.z + Math.sin(heading) * 0.131 * side + Math.cos(heading) * offset,
        );
        work.scale.set(0.114, 0.017, offset < 0 ? 0.168 : 0.102);
        work.updateMatrix();
        tread.setMatrixAt(index, work.matrix);
        work.position.y = 0.009;
        work.scale.multiplyScalar(1.34);
        work.updateMatrix();
        lip.setMatrixAt(index, work.matrix);
        index = (index + 1) % 420;
        tread.count = lip.count = Math.min(420, tread.count + 1);
      }
      tread.instanceMatrix.needsUpdate = lip.instanceMatrix.needsUpdate = true;
    }
  };
}
