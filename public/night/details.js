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

import { rug } from './furniture.js';
const foliage = paint(0x285843, 'cloth'),
  twig = paint(0x74432c);
function shrub(g, x, y, z, scale, ice = true) {
  const q = group(g, x, y, z);
  q.scale.setScalar(scale);
  for (let j = 0; j < 7; j++) {
    const angle = j * 2.37,
      dx = 0.36 * Math.sin(angle),
      dz = 0.351 * Math.cos(angle),
      h = 0.38 + 0.262 * Math.cos(j * 2);
    oval(q, j % 2 ? foliage : holly, dx, h, dz, 0.363, 0.397, 0.35, 9);
    if (ice) oval(q, snow, dx, h + 0.218, dz, 0.341, 0.224, 0.335, 8);
    if (j % 2)
      for (let i = 0; i < 3; i++)
        oval(q, wine, dx + 0.078 * Math.sin(i * 2), h + 0.054 * i, dz + 0.314, 0.057, 0.066, 0.065, 8);
  }
}
export function garden(p) {
  for (const s of sides) {
    for (let j = 0; j < 5; j++)
      shrub(p, s * (3.91 + 1.161 * j), 0.046, 8.25, 1.072 + 0.201 * Math.sin(j * 5));
    for (const z of [-15.5, -13.7, -11.88, -10.1, -8.33]) shrub(p, s * 11.683, 0.05, z, 0.9);
    for (const z of [-10.42, -5.61, 2.56]) {
      const g = group(p, s * 12.145, 0, z);
      const stalk = group(g);
      cylinder(stalk, twig, 0, 1.181, 0, 0.041, 0.094, 2.366, 8);
      for (let j = 0; j < 6; j++) {
        const a = group(stalk, 0, 0.787 + 0.205 * j, 0);
        a.rotation.y = j * 2.52;
        const r = 0.7 - 0.035 * j;
        pipe(
          a,
          twig,
          [
            [0, 0, 0],
            [r * 0.6, 0.317, 0],
            [r, 0.943, 0.035],
          ],
          0.033,
          5,
        );
        pipe(
          a,
          twig,
          [
            [r * 0.5, 0.293, 0],
            [r, 0.479, 0.18],
            [r * 1.33, 0.727, 0.23],
          ],
          0.017,
          5,
        );
        oval(a, snow, r * 0.71, 0.526, 0.096, 0.192, 0.081, 0.123, 7);
        oval(a, wine, r, 0.842, 0.044, 0.056, 0.081, 0.053, 7);
      }
      shrub(g, 0, 0.05, 0, 0.834);
    }
  }
  const bowl = group(p, -5.18, 0.03, -13.133);
  cylinder(bowl, wine, 0, 0.131, 0, 0.312, 0.361, 0.251);
  cylinder(bowl, steel, 0, 0.267, 0, 0.312, 0.312, 0.026);
  for (let j = 0; j < 12; j++)
    oval(bowl, oak, 0.207 * Math.cos(j * 2.1), 0.289, 0.19 * Math.sin(j * 6), 0.051, 0.054, 0.067, 8);
  for (const x of [-7.23, -5.33]) box(p, frame, x, 0.77, -13.565, 0.167, 1.56, 0.138);
  for (let j = 0; j < 9; j++) box(p, walnut, -6.28, 0.189 + j * 0.146, -13.593, 2.535, 0.025, 0.052);
  for (let j = -4; j <= 4; j++) {
    const q = group(p, j * 1.065, 0.027, -16.45);
    for (let i = 0; i < 3; i++) {
      cylinder(q, twig, 0, 0.27 + i * 0.453, 0, 0.216, 0.217, 1.082, 11).rotation.x = pi / 2;
      cylinder(q, oak, 0, 0.27 + i * 0.453, 0.551, 0.151, 0.151, 0.022, 11).rotation.x = pi / 2;
      if (i === 2) oval(q, snow, 0, 1.359, 0, 0.265, 0.117, 0.64, 8);
    }
  }
}
export function cellar(p) {
  const g = group(p, 0, -H, 0);
  for (let x = -11.58; x <= -2.3; x += 0.651) {
    if (x < -11.3 || (x > -9.62 && x < -6.98) || x > -4.9)
      box(g, walnut, x, 3.32, 2.4, 0.162, 0.257, 7.703);
  }
  for (const z of [-1.291, 6.14]) {
    const frame = group(g, 0, 0, z);
    if (z > 0) frame.rotation.y = pi;
    for (const x of [-11.42, -8.3, -5.487, -2.58])
      box(frame, walnut, z > 0 ? -x : x, 1.69, 0, 0.197, 3.38, 0.153);
  }
  for (const k of [0, 1]) {
    const a = group(g, -2.421, 0, 1.35 + k * 0.487);
    cylinder(a, steel, 0, 1.675, 0, 0.103, 0.103, 3.35, 10);
    for (const y of [0.372, 1.32, 2.29, 3.257]) cylinder(a, brass, 0, y, 0, 0.134, 0.134, 0.082, 12);
    pipe(
      a,
      steel,
      [
        [0, 0.762, 0],
        [-0.199, 0.727, 0],
        [-0.429, 0.717, 0],
      ],
      0.061,
    );
    const wheel = group(a, -0.434, 0.718, 0);
    wheel.rotation.y = -pi / 2;
    ring(wheel, wine, 0, 0, 0, 0.174, 0.026);
    box(wheel, wine, 0, 0, 0, 0.329, 0.031, 0.034);
    box(wheel, wine, 0, 0, 0, 0.027, 0.332, 0.037);
  }
  const work = group(g, -7.25, 0, 5.948);
  work.rotation.y = pi;
  textPlate(work, 'OFICINA', -0.27, 2.816, 0.26, 2.53, 0.564, '#efdaab', '#234136');
  box(work, oak, -0.26, 1.915, 0.131, 4.13, 1.133, 0.15);
  for (let j = 0; j < 6; j++) {
    const tool = group(work, (j - 3) * 0.577, 2.09, 0.25);
    tool.rotation.z = Math.sin(j) * 0.083;
    cylinder(tool, steel, 0, -0.177, 0, 0.036, 0.036, 0.545, 9);
    if (j % 2) ring(tool, brass, 0, 0.093, 0, 0.126, 0.037);
    else box(tool, steel, 0, 0.073, 0, 0.398, 0.204, 0.108, 0.033);
    cylinder(tool, j % 2 ? holly : wine, 0, -0.41, 0, 0.072, 0.072, 0.294, 9);
  }
  const boiler = group(g, -3.264, 0, 4.934);
  cylinder(boiler, 0x638286, 0, 1.202, 0, 0.68, 0.688, 2.386, 20);
  oval(boiler, steel, 0, 2.34, 0, 0.691, 0.172, 0.677);
  for (const y of [0.207, 1.976]) cylinder(boiler, steel, 0, y, 0, 0.716, 0.716, 0.081, 18);
  pipe(
    boiler,
    brass,
    [
      [0, 2.314, 0],
      [0, 2.837, 0],
      [-0.359, 3, 0],
      [-1.364, 3, 0],
    ],
    0.095,
  );
  ring(boiler, brass, 0, 1.682, -0.711, 0.225, 0.032);
  cylinder(boiler, cream, 0, 1.682, -0.72, 0.206, 0.206, 0.051).rotation.x = pi / 2;
  box(boiler, night, 0.018, 1.737, -0.762, 0.033, 0.189, 0.032).rotation.z = -0.53;
  rug(g, -6.836, 0, 3.011, 4.644, 1.288, true);
  for (const x of [-9.62, -6.14]) {
    for (let i = 0; i < 4; i++)
      cylinder(
        g,
        [wine, holly, cream, brass][i],
        x - 0.509 + i * 0.341,
        x < -7 ? 1.966 : 1.285,
        4.702,
        0.161,
        0.161,
        0.282,
      );
    textPlate(
      g,
      x < -7 ? 'NATAL' : 'FRÁGIL',
      x,
      0.577,
      x < -7 ? 4.083 : 3.871,
      1.166,
      0.41,
      '#372b22',
      '#cdad77',
      pi,
    );
  }
}
export function nursery(root, l) {
  const g = group(root, 0, l.beds, 0);
  for (let j = 0; j < l.bunks.length; j++) {
    const b = l.bunks[j];
    textPlate(
      g,
      l.job.names[j],
      b.x,
      0.765,
      l.bunks.length === 1 ? -3.59 : -4.08,
      1.147,
      0.387,
      '#ffedc7',
      ['#154840', '#7c3329', '#214064'][j],
    );
    const lightshade = group(g, b.x, 0, -6.467);
    cylinder(lightshade, brass, 0, 3.163, 0, 0.019, 0.017, 0.828, 8);
    star(lightshade, light, 0, 2.663, 0, 0.167);
    glow(g, b.x, 2.718, -6.254, 0.9);
    for (let k = 0; k < 5; k++)
      star(g, cream, b.x - 0.484 + k * 0.241, 1.303, -5.219 + 0.039 * Math.cos(k * 2), 0.068).rotation.x =
        -pi / 2;
  }
  for (const s of sides) {
    const wall = group(g, s * 8.852, 1.92, -5.497);
    wall.rotation.y = (-s * pi) / 2;
    for (let i = -1; i <= 1; i++) {
      const poster = group(wall, i * 0.899, 0.282 + 0.169 * Math.sin(2 * i), 0);
      poster.rotation.z = 0.05 * Math.sin(i);
      box(poster, walnut, 0, 0, 0, 0.806, 1.209, 0.061);
      box(poster, 0x243859, 0, 0, 0.048, 0.707, 1.076, 0.033);
      oval(poster, light, 0.172, 0.341, 0.071, 0.118, 0.121, 0.012);
      for (let k = -1; k <= 1; k++)
        cylinder(
          poster,
          k ? holly : 0x1a5440,
          k * 0.195,
          -0.182,
          0.112,
          0.007,
          0.159,
          0.453 + k * 0.081,
          6,
        ).scale.z = 0.141;
      box(poster, snow, 0, -0.398, 0.082, 0.709, 0.256, 0.033);
    }
  }
}
