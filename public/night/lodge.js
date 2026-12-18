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

import { randomSource } from '../game/map.js';
import { sky, streetWindow, roof, gable } from './valley.js';
import { parcel } from '../game/props.js';
import { rug, furniture, pendant } from './furniture.js';
import { giftModel } from './gifts.js';
import { person } from './people.js';
import { atHome, atShop } from './manifest.js';
const red = paint(0x932236, 'wool'),
  honey = paint(0xac6734, 'oak', 5, 3),
  cedar = paint(0x6d3d2c, 'siding', 4, 2);
const gold = 0xf0bf62,
  evergreen = paint(0x135346, 'siding', 4, 2);
function hanging(p, x, z, h, k) {
  const g = group(p, x, h, z);
  cylinder(g, steel, 0, 0.671, 0, 0.024, 0.024, 1.4, 9);
  ring(g, brass, 0, 0, 0, k, 0.039).rotation.x = pi / 2;
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4,
      s = Math.sin(a) * k,
      c = Math.cos(a) * k;
    cylinder(g, brass, s, 0, c, 0.071, 0.046, 0.136, 9);
    cylinder(g, cream, s, 0.173, c, 0.031, 0.038, 0.221, 9);
    oval(g, light, s, 0.345, c, 0.026, 0.089, 0.032, 9);
    glow(g, s, 0.329, c, 0.559);
    if (i % 2 === 0)
      pipe(
        g,
        steel,
        [
          [s, 0, c],
          [s * 0.76, 0.297, c * 0.76],
          [0, 0.889, 0],
        ],
        0.017,
        6,
      );
  }
}
function cabin(parent, store, doors) {
  const a = store ? 6 : 10,
    d = store ? 9 : 17,
    h = store ? 4.62 : 6.31;
  const g = group(parent, 0, 0, store ? 23 : 8);
  g.rotation.y = store ? pi : 0;
  const tone = store ? evergreen : cedar;
  box(g, paint(0xb0754a, 'oak', 7, 6), 0, -0.123, -d / 2, a * 2, 0.26, d);
  box(g, tone, 0, h / 2, -d, a * 2, h, 0.28);
  box(g, walnut, 0, h, -d / 2, a * 2, 0.23, d);
  for (const s of sides) {
    box(g, tone, s * a, h / 2, -d / 2, 0.32, h, d);
    box(g, tone, (s * (a + 1.75)) / 2, h / 2, 0, a - 1.75, h, 0.29);
    const wx = s * (a * 0.5 + 1);
    streetWindow(g, wx, 2.08, 0.181, store ? 2.81 : 3.68, 2.58, true, !store);
    const inside = group(g, wx, 2.08, -0.17);
    inside.rotation.y = pi;
    streetWindow(inside, 0, 0, 0, store ? 2.81 : 3.68, 2.58, false, false);
    for (let j = 0; j < 4; j++) {
      const row = group(g, s * (a - 0.162), 0, -d * (0.13 + 0.238 * j));
      row.rotation.y = (-s * pi) / 2;
      if (!store) streetWindow(row, 0, 2.79, 0, 2.52, 2.49, false, false);
      box(g, walnut, s * (a - 0.22), h / 2, -d * (0.247 + j * 0.242), 0.32, h, 0.238);
    }
    for (const x of [1.76, a - 0.06]) {
      box(g, walnut, s * x, h * 0.5, 0, 0.297, h, 0.562);
      box(g, brass, s * x, 0.199, 0.276, 0.343, 0.357, 0.081);
    }
    const door = group(g, s * 0.88, 0, 0);
    box(door, store ? evergreen : red, 0, 1.636, 0, 1.75, 3.24, 0.171, 0.034);
    for (const k of sides) {
      for (const y of [0.838, 2.431]) {
        box(door, walnut, 0, y, k * 0.104, 1.445, 1.329, 0.062, 0.021);
        box(door, store ? light : holly, 0, y, k * 0.139, 1.283, 1.162, 0.05, 0.021);
      }
      box(door, brass, -s * 0.53, 1.427, k * 0.222, 0.082, 0.572, 0.088, 0.026);
      star(door, brass, 0, 2.436, k * 0.204, 0.272).rotation.y = k < 0 ? pi : 0;
    }
    doors.push({ door, s, store });
    sconce(g, s * 2.021, 2.557, 0.314);
    box(g, walnut, s * 2.605, 1.792, 1.873, 0.316, 3.58, 0.31);
    for (let j = 0; j < 8; j++) box(g, frame, s * 2.607, 0.236 + j * 0.425, 1.873, 0.34, 0.092, 0.34);
    box(g, snow, s * 2.601, 0.342, 1.872, 0.681, 0.69, 0.681, 0.072);
    box(g, walnut, s * 2.604, 3.435, 1, 0.177, 0.221, 3.271);
    trim(g, (s * (a + 1.73)) / 2, 3.724, 0.46, a - 1.705, 0.376);
    const sign = group(g, s * 2.28, 2.472, -0.24);
    sign.rotation.y = pi;
    sconce(sign, 0, 0, 0);
  }
  box(g, tone, 0, (3.24 + h) * 0.5, 0, 3.5, h - 3.24, 0.31);
  box(g, walnut, 0, 3.243, 0, 3.67, 0.202, 0.532);
  box(g, walnut, 0, 3.714, 1.314, 5.925, 0.189, 2.784);
  box(g, snow, 0, 3.86, 1.314, 6.085, 0.167, 2.836);
  trim(g, 0, 3.692, 2.713, 5.867, 0.287);
  textPlate(
    g,
    store ? 'MERCADO • AURORA' : 'CASA DO NOEL',
    0,
    4.525,
    2.623,
    store ? 6.3 : 6.1,
    1.09,
    '#ffdf99',
    store ? '#09342f' : '#772728',
  );
  textPlate(
    g,
    store ? 'VOLTE SEMPRE' : 'SAÍDA   •   TRENÓ',
    0,
    3.812,
    -0.247,
    3.97,
    0.671,
    '#ffe6b2',
    '#22423c',
    pi,
  );
  const top = group(g, 0, 0, -d / 2);
  gable(top, 0, h, 0, a * 2, d + 0.219, a * 0.483, tone);
  roof(top, h - 0.197, a + 0.872, d + 1.96, a * 0.523, 0x462526);
  for (const s of sides) {
    const b = group(g, s * a * 0.5, h + a * 0.228, 0.972);
    b.rotation.z = -s * 0.457;
    trim(b, 0, 0, 0, a * 1.153, 0.146, false);
  }
  wreath(g, 0, h + a * 0.193, 0.3, store ? 0.58 : 1.059);
  for (let j = 0; j < 7; j++) {
    const z = -d * (0.062 + j * 0.146);
    box(g, walnut, 0, h - 0.242, z, a * 2, 0.428, 0.355);
    if (!store && j % 2 === 0)
      for (const s of sides) trim(g, s * a * 0.51, h - 0.471, z, a - 0.21, 0.673, false);
  }
  box(g, paint(0x954937, 'brick'), -a * 0.675, h + 1.67, -d * 0.63, 1.705, 4.64, 1.78);
  box(g, snow, -a * 0.675, h + 4.063, -d * 0.63, 2.123, 0.226, 2.112);
}
function living(root, rnd) {
  const set = (name, x, z, w, d, turn = 0) => furniture(root, { name, x, y: 0, z, w, d, turn }, 0);
  const hearth = group(root, 0, 0, -7.741);
  hearth.scale.set(1.416, 1.672, 1.363);
  furniture(hearth, { name: 'fire', x: 0, z: 0, y: 0, w: 3.42, d: 1.65, turn: 0 }, 0);
  trim(root, 0, 5.814, -6.281, 5.18, 0.566);
  for (const x of [-2.46, 2.46]) sconce(root, x, 3.64, -7.61);
  pineTree(root, -5.09, -5.36, 5.338, true);
  // Golden spiral ornaments sit on the outer edge of each branch.
  for (let i = 0; i < 120; i++) {
    const t = i / 120,
      a = t * TAU * 5.6,
      r = 1.553 - t * 1.14;
    const x = -5.09 + Math.sin(a) * r,
      z = -5.36 + Math.cos(a) * r,
      y = 0.891 + t * 4.08;
    oval(
      root,
      i % 6 === 0 ? wine : i % 3 === 0 ? brass : light,
      x,
      y,
      z,
      i % 3 ? 0.035 : 0.112,
      undefined,
      undefined,
      9,
    );
    if (i % 6 === 1) glow(root, x, y, z, 0.624, 0xffb555, 0.67);
  }
  for (let i = 0; i < 53; i++) {
    const g = parcel(root, [wine, holly, cream, 0x315979, brass][i % 5]);
    const k = 0.587 + rnd() * 0.647,
      angle = i * 2.32,
      r = 1.304 + rnd() * 0.947;
    g.rotation.y = i * 0.549;
    g.scale.set(k, k * (0.711 + rnd() * 0.587), k);
    const left = i < 26;
    g.position.set(
      left ? -5.073 + Math.cos(angle) * r : 8.6 - rnd() * 0.919,
      0.315 * k + Math.floor((left ? i : i - 26) / 15) * 0.533,
      left ? -5.124 + Math.sin(angle) * r : -6.934 + rnd() * 8.61,
    );
  }
  for (const [kind, x, z, k] of [
    ['bike', -3.511, -3.693, 1.131],
    ['doll', -6.096, -3.25, 0.91],
    ['bear', 6.465, 3.246, 0.82],
  ]) {
    const toy = giftModel(root, kind);
    toy.position.set(x, kind === 'bear' ? 1.1 : 0, z);
    toy.rotation.y = 0.36;
    toy.scale.setScalar(k);
  }
  set('shelf', -9.2, -2.211, 1.026, 4.656, 1);
  set('shelf', 9.26, 1.891, 1.137, 3.773, -1);
  set('desk', 5, 3, 5.27, 1.674, 2);
  set('sofa', -5, 4.65, 4.73, 1.78, 2);
  rug(root, 0, 0, -1.39, 7.736, 9.158);
  rug(root, 0, 0, 5.82, 3.03, 3.138, true);
  for (const x of [-4.25, 0, 4.25]) hanging(root, x, x === 0 ? -1.5 : 3.3, 4.516, x === 0 ? 1.284 : 0.843);
  const wardrobe = group(root, -8.876, 0, 2.5);
  wardrobe.rotation.y = pi / 2;
  box(wardrobe, walnut, 0, 1.857, 0, 3.383, 3.694, 0.728);
  box(wardrobe, 0x23383e, 0, 1.824, 0.38, 3.124, 3.35, 0.062);
  textPlate(wardrobe, 'VESTIÁRIO', 0, 3.44, 0.462, 2.731, 0.534);
  for (let j = -2; j <= 2; j++) {
    const a = group(wardrobe, j * 0.538, 1.889, 0.578);
    const mat = [wine, holly, cream, red, oak][j + 2];
    ring(a, brass, 0, 0.817, 0, 0.109, 0.019);
    box(a, mat, 0, 0.009, 0, 0.479, 1.31, 0.336, 0.09);
    box(a, cream, 0, -0.584, 0.024, 0.521, 0.132, 0.377, 0.044);
    for (let i = 0; i < 4; i++) oval(a, brass, 0, 0.404 - i * 0.176, 0.188, 0.035);
  }
  const board = group(root, 5.34, 0, -7.563);
  box(board, walnut, 0, 2.149, 0, 5.712, 3.544, 0.338, 0.039);
  box(board, holly, 0, 2.12, 0.176, 5.34, 3.186, 0.154);
  textPlate(board, 'CORREIO DO POLO NORTE', 0, 3.218, 0.28, 4.693, 0.567, '#ffdf95', '#143c2a');
  for (let i = -1; i <= 1; i++)
    for (const row of [0, 1]) {
      const letter = group(board, i * 1.558, 1.319 + 1.014 * row, 0.292);
      letter.rotation.z = Math.cos(i * 14 + row) * 0.081;
      box(letter, cream, 0, 0, 0, 1.341, 0.813, 0.058, 0.022);
      pipe(
        letter,
        0x995622,
        [
          [-0.626, 0.323, 0.042],
          [0, -0.087, 0.042],
          [0.626, 0.323, 0.042],
        ],
        0.009,
      );
      oval(letter, wine, 0, -0.073, 0.061, 0.131, 0.133, 0.046);
      star(letter, brass, 0, -0.071, 0.107, 0.069);
    }
  trim(board, 0, 4.112, 0.306, 5.861, 0.292);
  for (const x of [-2.382, 2.382]) box(board, oak, x, 0.297, 0, 0.213, 0.594, 0.226);
}
function shop(root) {
  const counter = group(root, 1.5, 0, 29.4);
  box(counter, holly, 0, 0.581, 0, 6.221, 1.159, 1.06, 0.051);
  box(counter, oak, 0, 1.158, 0, 6.353, 0.15, 1.197, 0.046);
  box(counter, steel, 0, 1.446, 0, 0.813, 0.429, 0.668, 0.068);
  box(counter, brass, 0, 1.733, 0, 0.711, 0.163, 0.544, 0.051);
  for (let j = 0; j < 5; j++) box(counter, cream, j * 0.123 - 0.251, 1.624, -0.235, 0.059, 0.139, 0.111);
  textPlate(counter, 'CAIXA', 0, 0.642, -0.552, 1.99, 0.568, '#ffe7aa', '#6a2321', pi);
  textPlate(root, 'ARMAZÉM', 0.716, 2.946, 31.487, 3.104, 0.67, '#ffeec2', '#1b3b36', pi);
  for (const [x, z, w, d, h] of [
    [-5.28, 27, 1.351, 6.933, 2.992],
    [5.32, 26, 1.31, 5.27, 2.981],
    [-2.667, 26.43, 1.25, 3.712, 1.334],
    [2.52, 26.48, 1.27, 2.258, 1.437],
  ]) {
    const a = group(root, x, 0, z);
    a.rotation.y = x > 0 ? -pi / 2 : pi / 2;
    const count = h > 2 ? 4 : 2;
    box(a, evergreen, 0, h / 2, -0.468, d, h, 0.128);
    for (let i = 0; i <= count; i++) {
      const y = 0.218 + (i * (h - 0.219)) / count;
      box(a, honey, 0, y, 0, d, 0.087, w, 0.02);
      if (i === count) break;
      for (let j = 0; j < Math.floor(d / 0.502); j++) {
        const px = -d / 2 + 0.279 + j * 0.501;
        const item = [red, holly, cream, steel, oak][(i + j * 7) % 5];
        if (i % 2) {
          cylinder(a, item, px, y + 0.27, 0.263, 0.169, 0.161, 0.456, 10);
          cylinder(a, brass, px, y + 0.495, 0.263, 0.169, 0.166, 0.038, 10);
        } else box(a, item, px, y + 0.28, 0.197, 0.411, 0.465, 0.411, 0.028);
        box(a, cream, px, y + 0.269, 0.425, 0.243, 0.143, 0.031);
        box(a, frame, px, y, 0.667, 0.279, 0.082, 0.036);
      }
    }
  }
  for (const [i, k] of ['pick', 'ball', 'kit', 'rope', 'tarp'].entries()) {
    const gift = giftModel(counter, k);
    gift.position.set(i < 2 ? i - 2.29 : i - 1.11, 1.249, 0);
    gift.scale.setScalar(k === 'kit' ? 0.813 : 0.92);
  }
  for (let x = -1; x <= 1; x++) {
    const p = group(root, x * 3.35, 0.956, 26.97);
    pendant(p, 0, 0);
  }
}
export function lodgeView(scene) {
  const rnd = randomSource(881412),
    nightSky = sky(scene, rnd);
  const house = group(scene),
    store = group(scene),
    yard = group(scene),
    doors = [];
  box(yard, paint(0xe6eefb, 'snow', 59, 59), 0, -0.122, 0, 960, 0.221, 960);
  cabin(house, false, doors);
  cabin(store, true, doors);
  living(house, rnd);
  shop(store);
  const operator = person(scene, false, 2);
  const distant = group(yard);
  for (let i = 0; i < 460; i++) {
    const a = rnd() * TAU,
      h = 5 + rnd() * 18,
      r = 44 + rnd() * 95;
    for (let j = 0; j < 4; j++) {
      const x = Math.sin(a) * r,
        z = Math.cos(a) * r + 10,
        w = h * (0.238 - 0.037 * j);
      cylinder(distant, 0x163c3b, x, h * (0.24 + 0.173 * j), z, 0, 1, 1, 8).scale.set(w, h * 0.418, w);
      cylinder(distant, snow, x, h * (0.317 + 0.173 * j), z, 0, 1, 1, 8).scale.set(
        w * 0.828,
        h * 0.357,
        w * 0.828,
      );
    }
  }
  for (let i = 0; i < 26; i++) {
    const a = (i * TAU) / 26,
      r = 26 + rnd() * 14;
    pineTree(yard, Math.sin(a) * r, Math.cos(a) * r + 10, 7 + rnd() * 8);
  }
  for (const [x, z] of [
    [36, -14],
    [-44, 30],
    [-32, -25],
    [48, 34],
  ]) {
    const g = group(yard, x, 0, z);
    g.rotation.y = Math.atan2(-x, 12 - z);
    box(g, cedar, 0, 2.46, 0, 11, 4.92, 10);
    gable(g, 0, 4.93, 0, 11, 10, 2.79, walnut);
    roof(g, 4.93, 6.3, 11.2, 2.857, steel);
    for (const sign of sides) streetWindow(g, sign * 2.998, 2.4, 5.12, 2.2, 2.25, true);
  }
  for (const s of sides) {
    for (let j = 0; j < 3; j++) {
      const x = s * (j ? 10.1 : 7.46),
        z = 10.5 + j * 5.84;
      cylinder(yard, walnut, x, 1.453, z, 0.137, 0.224, 2.91, 10);
      cylinder(yard, brass, x, 3, z, 0.233, 0.179, 0.32);
      cylinder(yard, light, x, 3.442, z, 0.315, 0.262, 0.734, 6);
      cylinder(yard, steel, x, 3.953, z, 0.026, 0.485, 0.361, 6);
      glow(yard, x, 3.46, z, 3.324, 0xffb866, 0.64);
      wreath(yard, x, 2.47, z + 0.161, 0.467);
    }
    pineTree(yard, s * 6.68, 21.05, 5.61, true);
    for (let j = 0; j < 36; j++)
      oval(
        yard,
        snow,
        s * (6.45 + rnd() * 14),
        -0.025,
        7.87 + rnd() * 15.442,
        0.758 + rnd() * 1.887,
        0.346 + rnd() * 0.632,
        1.062 + rnd() * 0.551,
        9,
      );
    for (let j = 0; j < 25; j++) {
      const a = group(yard, s * 13.9, 0, 5.5 + j * 0.79);
      box(a, frame, 0, 0.725, 0, 0.147, 1.45, 0.453);
      box(a, snow, 0, 1.49, 0, 0.203, 0.102, 0.53);
      for (const h of [0.43, 1.043]) box(a, walnut, 0, h, 0, 0.115, 0.152, 0.839);
    }
  }
  for (const a of doors) {
    a.parent = a.door.parent;
    a.door.removeFromParent();
  }
  for (const g of [house, store, yard]) freeze(g);
  for (const a of doors) {
    if (!a.parent.parent) {
      (a.store ? store : house).add(a.parent);
    }
    a.parent.add(a.door);
  }
  const lights = [
    [-0.158, 2.6, -5.469, 106, 0xff9f57],
    [-4.89, 3.381, -3.25, 66, 0xffbb70],
    [4.761, 3.76, -5.88, 75, 0xffd493],
    [1.618, 4.05, 3, 113, 0xffcd94],
    [0, 3.138, 10.287, 92, 0xffb159],
    [0, 3.421, 20.505, 91, 0xffb262],
    [0.062, 3.19, 26.156, 78, 0xffdbab],
    [0.686, 2.703, 29.86, 52, 0xffb57f],
  ];
  const bulbs = Array.from({ length: 4 }, () => put(scene, new T.PointLight(0xffcb78, 40, 12, 1.69)));
  return (s, cam, t, dt) => {
    const p = cam.position,
      inside = atHome(p) || atShop(p);
    nightSky(t, dt, cam, inside);
    const sorted = lights
      .slice()
      .sort((a, b) => Math.hypot(p.x - a[0], p.z - a[2]) - Math.hypot(p.x - b[0], p.z - b[2]));
    bulbs.forEach((o, i) => {
      const a = sorted[i];
      o.position.set(a[0], a[1], a[2]);
      o.color.setHex(a[4]);
      o.intensity = a[3] * (a[2] < -3 ? 0.94 + Math.sin(t * 8.05) * 0.044 : 1);
    });
    for (const a of doors) {
      const d = { x: 0, z: a.store ? 23 : 8 };
      const near = s.players.some((q) => dist(q, d) < 3.97 && q.y < 3.9);
      a.door.position.x = T.MathUtils.damp(a.door.position.x, a.s * (near ? 2.691 : 0.88), 9.8, dt);
    }
    operator(
      { x: 0.57, y: 0, z: 30.41, rise: 1, stand: 1, angle: pi + Math.sin(t * 0.7) * 0.34, motion: 0 },
      t,
      dt,
    );
  };
}
