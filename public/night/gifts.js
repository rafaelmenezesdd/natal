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

import { held } from './manifest.js';
const papers = [];
function paper(i) {
  if (papers[i]) return papers[i];
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = ['#c52335', '#1e7476', '#921452', '#173c82', '#d94b24'][i];
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 6; y++)
    for (let x = 0; x < 6; x++) {
      g.save();
      g.translate(((x + 0.5 * (y % 2)) * 256) / 6, ((y + 0.5) * 256) / 6);
      g.fillStyle = '#ffe2a1';
      g.beginPath();
      const r = (x + y) % 2 === 0 ? 10 : 5;
      for (let k = 0; k < 10; k++) {
        const a = (k * pi) / 5 + 0.3;
        g.lineTo(Math.sin(a) * r * (k % 2 ? 0.48 : 1), Math.cos(a) * r * (k % 2 ? 0.48 : 1));
      }
      g.fill();
      g.restore();
    }
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  const m = new T.MeshStandardMaterial({ map, metalness: 0.14, roughness: 0.35 });
  return (papers[i] = m);
}
function bow(g, x, y, z, k = 1) {
  const b = group(g, x, y, z);
  b.scale.setScalar(k);
  for (const s of sides) {
    const a = ring(b, brass, s * 0.097, 0.068, 0, 0.081, 0.025);
    a.scale.set(1.63, 0.77, 1);
    a.rotation.z = s * 0.47;
    box(b, brass, s * 0.066, -0.06, 0.011, 0.056, 0.21, 0.027).rotation.z = s * 0.55;
  }
  oval(b, brass, 0, 0, 0.03, 0.079, 0.068, 0.058);
}
export function giftModel(parent, kind) {
  const g = group(parent),
    i = ['bike', 'doll', 'bear', 'rocket', 'train'].indexOf(kind);
  const m = i >= 0 ? paper(i) : holly;
  if (kind === 'bike') {
    for (const s of sides) {
      const x = s * 0.622;
      ring(g, m, x, 0.39, 0, 0.333, 0.063);
      ring(g, brass, x, 0.39, 0.025, 0.278, 0.014);
      cylinder(g, m, x, 0.39, 0, 0.279, 0.279, 0.073, 25).rotation.x = pi / 2;
      for (let j = 0; j < 4; j++)
        box(g, brass, x, 0.39, 0.048, 0.014, 0.593, 0.014).rotation.z = (j * pi) / 4;
      oval(g, brass, x, 0.39, 0.016, 0.081);
    }
    const rod = (a, b, r = 0.056) => pipe(g, m, [a, b], r, 3);
    for (const [a, b] of [
      [
        [-0.62, 0.39, 0],
        [0.01, 0.39, 0],
      ],
      [
        [-0.62, 0.39, 0],
        [-0.22, 0.89, 0],
      ],
      [
        [-0.32, 1.065, 0],
        [0.01, 0.39, 0],
      ],
      [
        [-0.24, 0.856, 0],
        [0.497, 0.856, 0],
      ],
      [
        [0.01, 0.39, 0],
        [0.497, 0.856, 0],
      ],
      [
        [0.622, 0.39, 0],
        [0.427, 1.14, 0],
      ],
    ])
      rod(a, b);
    pipe(
      g,
      m,
      [
        [0.59, 1.27, -0.245],
        [0.428, 1.144, 0],
        [0.59, 1.27, 0.245],
      ],
      0.054,
    );
    box(g, m, -0.31, 1.09, 0, 0.38, 0.12, 0.213, 0.05);
    oval(g, brass, 0.01, 0.39, 0, 0.12, 0.12, 0.081);
    bow(g, 0.08, 0.9, 0.061, 1.16);
  } else if (kind === 'doll' || kind === 'bear') {
    const bear = kind === 'bear';
    if (!bear) cylinder(g, m, 0, 0.46, 0, 0.128, 0.336, 0.468, 22);
    oval(g, m, 0, 0.609, 0, 0.242, 0.299, 0.199);
    oval(g, m, 0, 0.994, 0, 0.335, 0.329, 0.323);
    for (const s of sides) {
      oval(g, m, s * 0.262, 1.141, -0.044, 0.128, bear ? 0.12 : 0.22, 0.127);
      oval(g, m, s * 0.141, 0.213, 0.066, 0.124, 0.19, 0.151).rotation.x = -0.45;
      oval(g, m, s * 0.238, 0.641, 0, 0.094, 0.21, 0.13).rotation.z = s * 0.76;
      oval(g, brass, s * 0.117, 1, 0.302, 0.031);
      if (!bear) bow(g, s * 0.289, 1.219, 0.056, 0.45);
    }
    cylinder(g, brass, 0, 0.525, 0, 0.232, 0.232, 0.063);
    bow(g, 0, 0.686, 0.211);
  } else if (kind === 'rocket') {
    cylinder(g, m, 0, 0.63, 0, 0.2, 0.211, 0.908, 22);
    cylinder(g, m, 0, 1.29, 0, 0.009, 0.215, 0.418, 22);
    oval(g, brass, 0, 0.873, 0.191, 0.128, 0.128, 0.021);
    for (const s of sides) oval(g, m, 0.219 * s, 0.252, 0, 0.101, 0.276, 0.11).rotation.z = s * 0.43;
    bow(g, 0, 0.561, 0.226);
  } else if (kind === 'train') {
    box(g, m, 0, 0.345, 0, 1.354, 0.282, 0.55, 0.048);
    box(g, m, -0.376, 0.731, 0, 0.512, 0.627, 0.493, 0.06);
    cylinder(g, m, 0.231, 0.612, 0, 0.206, 0.206, 0.818).rotation.z = pi / 2;
    cylinder(g, m, 0.438, 0.912, 0, 0.129, 0.093, 0.37);
    for (const s of sides)
      for (let j = -1; j <= 1; j++) oval(g, brass, j * 0.459, 0.187, s * 0.271, 0.18, 0.18, 0.049);
    bow(g, -0.387, 1.08, 0, 1.17);
  } else if (kind === 'kit') {
    sculpt(
      g,
      paint(0x952333, 'wool', 2, 2),
      [
        [0, 0.24, 0.24],
        [0.067, 0.437, 0.343],
        [0.287, 0.483, 0.416],
        [0.567, 0.388, 0.324],
        [0.72, 0.239, 0.229],
        [0.827, 0.168, 0.152],
        [0.949, 0.255, 0.213],
      ],
      30,
    );
    for (let j = 0; j < 10; j++) {
      const a = (TAU * j) / 10;
      oval(
        g,
        wine,
        0.202 * Math.sin(a),
        0.937 + 0.038 * Math.sin(5 * a),
        0.181 * Math.cos(a),
        0.089,
        0.161,
        0.085,
      ).rotation.z = -0.34 * Math.sin(a);
    }
    ring(g, brass, 0, 0.808, 0, 0.2, 0.037).rotation.x = pi / 2;
    star(g, brass, 0, 0.404, 0.398, 0.156);
    bow(g, 0, 0.812, 0.208, 0.81);
  } else if (kind === 'rope') {
    for (let j = 0; j < 8; j++) {
      const q = ring(g, oak, 0, 0.385, j * 0.044, 0.238 + j * 0.005, 0.028);
      q.scale.y = 1.29;
      q.rotation.y = j * 0.06;
    }
    box(g, wine, 0, 0.658, 0.172, 0.104, 0.156, 0.453, 0.022);
    ring(g, brass, 0, 0.823, 0.22, 0.119, 0.025);
  } else if (kind === 'tarp') {
    cylinder(g, paint(0x6e9692, 'cloth'), 0, 0.42, 0, 0.199, 0.19, 0.856, 24);
    for (const j of [0.102, 0.687]) cylinder(g, walnut, 0, j, 0, 0.205, 0.205, 0.083);
    for (let j = 0; j < 4; j++) ring(g, cream, 0, 0.859, 0, 0.034 + j * 0.04, 0.01).rotation.x = pi / 2;
  } else if (kind === 'ball') {
    oval(g, wine, 0, 0.238, 0, 0.24);
    ring(g, brass, 0, 0.238, 0, 0.229, 0.014);
    star(g, cream, 0, 0.24, 0.241, 0.106);
  } else if (kind === 'pick') {
    cylinder(g, walnut, 0, 0.191, 0, 0.049, 0.067, 0.376);
    cylinder(g, brass, 0, 0.357, 0, 0.064, 0.064, 0.094);
    pipe(
      g,
      steel,
      [
        [0, 0.36, 0],
        [0, 0.668, 0],
        [0.047, 0.733, 0],
        [0.084, 0.726, 0],
      ],
      0.016,
    );
    ring(g, brass, 0, 0.013, 0, 0.087, 0.018);
  }
  return freeze(g);
}
export function collection(parent) {
  const parts = new Map();
  return (kind) => {
    if (kind && !parts.has(kind)) parts.set(kind, giftModel(parent, kind));
    for (const [k, v] of parts) v.visible = k === kind;
    return parts.get(kind);
  };
}
export function gloves(camera) {
  const root = group(camera),
    models = collection(root),
    bag = giftModel(root, 'kit'),
    hands = [];
  const mitten = paint(0x492321, 'cloth'),
    palm = paint(0x784638, 'cloth'),
    fur = paint(0xffedcd, 'cloth');
  for (const s of sides) {
    const g = group(root),
      hand = group(g),
      fingers = [];
    oval(hand, mitten, 0, 0.005, 0, 0.079, 0.095, 0.087, 18);
    oval(hand, palm, -s * 0.037, 0.013, -0.014, 0.051, 0.081, 0.078);
    const band = cylinder(hand, wine, 0, -0.085, 0.037, 0.075, 0.084, 0.062);
    for (let j = 0; j < 12; j++) {
      const a = (TAU * j) / 12;
      oval(hand, fur, Math.sin(a) * 0.072, -0.091, 0.039 + Math.cos(a) * 0.072, 0.029, 0.029, 0.031, 8);
    }
    for (let j = 0; j < 4; j++) {
      const f = group(g, 0, 0.052 - j * 0.027, -0.041);
      oval(f, palm, -s * 0.027, 0.011, -0.036, 0.049, 0.024, 0.049);
      oval(f, palm, -s * 0.069, 0.006, -0.051, 0.034, 0.021, 0.031);
      fingers.push(f);
    }
    const thumb = group(g, -s * 0.031, 0.052, 0.049);
    oval(thumb, palm, -s * 0.053, 0, -0.022, 0.06, 0.034, 0.034).rotation.y = -s * 0.44;
    hands.push({ g, thumb, fingers, band, s });
  }
  let reach = 0,
    run = 0,
    elapsed = 0,
    last = '';
  return (p, s, t, dt, aspect) => {
    const f = p.ride,
      kind = held(s, p),
      busy = p.push || p.puzzle || p.hang || f || p.zip;
    root.visible = !p.roof && p.seat < 0;
    if (!root.visible) return;
    const k = Math.min(1, aspect * 1.24),
      bob = Math.sin(t * 2.7) * 0.004;
    if (kind !== last) {
      elapsed = 0;
      last = kind;
    }
    elapsed += dt;
    reach = T.MathUtils.damp(reach, busy ? 1 : 0, 13, dt);
    run = T.MathUtils.damp(run, clamp(p.speed / 6.4), 8, dt);
    const wave = Math.sin((p.walked || 0) * 2.38) * run;
    const pulled = p.hold === 'toy' && kind && kind !== 'kit',
      u = clamp((1.03 - (p.draw || 0)) / 1.03),
      lift = pulled ? smooth(u) : 1;
    const show = (!busy || (kind === 'rope' && f?.type === 'rappel')) && kind;
    const item = models(show ? kind : null);
    const small = ['ball', 'pick', 'rope', 'tarp'].includes(kind);
    const itemSize =
      {
        bike: 0.333,
        bear: 0.328,
        doll: 0.326,
        rocket: 0.29,
        train: 0.341,
        kit: 0.296,
        pick: 0.42,
        rope: 0.34,
        ball: 0.331,
        tarp: 0.338,
      }[kind] || 0.33;
    if (item) {
      item.position.set(
        small ? 0.243 * k : (pulled ? 0.064 : -0.164) * k,
        -0.49 +
          bob +
          (pulled ? (1 - lift) * 0.148 + 0.121 * Math.sin(u * pi) : small ? 0.138 : 0.012) +
          wave * 0.009,
        -0.728,
      );
      item.rotation.set(
        -0.12,
        small ? -0.36 : -0.18 + Math.cos(t * 2.5) * 0.034 + 1.12 * (1 - lift),
        -0.035 * wave + (kind === 'pick' ? 0.4 : kind === 'tarp' ? 0.94 : 0),
      );
      item.scale.setScalar(
        itemSize *
          (pulled
            ? 0.082 + 0.918 * lift + 0.13 * Math.sin(pi * u)
            : 0.88 + 0.12 * smooth(elapsed / 0.31)) *
          Math.min(1, 0.61 + aspect * 0.55),
      );
    }
    bag.visible = !!pulled && u < 1;
    bag.position.set(-0.163, -0.497 - 0.34 * smooth((u - 0.52) / 0.48), -0.701);
    bag.scale.setScalar(0.296);
    for (const { g, thumb, fingers, s: side, band } of hands) {
      band.material = [wine, holly, oak, snow][p.role];
      const right = side === 1,
        grip = show && (small ? right : pulled || !right) ? 1 : 0;
      const stride = wave * side * (1 - grip * 0.69);
      let x = side * (grip ? (small ? 0.245 : pulled ? (right ? 0.295 : 0.115) : 0.267) : 0.316);
      let y = -0.391 + grip * 0.079 + stride * 0.074 + bob,
        z = -0.589 - stride * 0.062;
      let rot = side * (0.37 + 0.29 * grip) + 0.28 * stride;
      if (grip && small) {
        rot = { pick: -0.19, tarp: 1.03, ball: 0.18, rope: 0.51 }[kind];
        x += kind === 'tarp' ? 0.012 : 0;
        y += kind === 'ball' ? 0.018 : 0;
      }
      if (pulled && right) {
        x -= 0.34 * (1 - lift);
        y += 0.16 * Math.sin(u * pi);
      }
      if (pulled) {
        const width = kind === 'bike' ? 0.267 : kind === 'train' ? 0.21 : 0.13;
        x += (0.064 + side * width - x) * lift;
        y -= 0.062 * lift;
        z -= 0.065 * lift;
      }
      if (p.hold === 'ball' && p.pose > 0 && right) {
        x += 0.05;
        rot -= Math.sin(p.pose * 5) * 0.627;
      }
      if (p.hold === 'rope' && f?.type === 'rappel' && !right) {
        y += 0.17 + Math.sin(t * 11) * 0.044;
      }
      if ((busy && right) || f || p.hang) {
        const step = f ? f.t / f.duration : 0,
          window = p.push && /^left\d|^salon|^right\d/.test(p.push);
        x = side * (f ? 0.25 : 0.135);
        y +=
          reach *
          (f
            ? 0.19 + 0.1 * Math.sin(step * pi + side * 0.41)
            : window
              ? 0.25 + (s.open[p.push] || 0) * 0.29
              : 0.294);
        z -= reach * 0.188;
        rot = 0.13 * side;
      }
      if (p.pose > 0 && !busy && right) {
        const a = Math.sin(Math.min(1, p.pose / 0.78) * pi);
        y += a * 0.145;
        z -= a * 0.18;
      }
      if (p.wave > 0 && right) {
        y += 0.461;
        x += Math.sin(t * 11) * 0.062;
        rot = Math.sin(t * 11) * 0.33;
      }
      g.position.set(x * k, y, z);
      g.rotation.set(-0.54 + grip * 0.378 - 0.51 * stride, side * 0.24, rot);
      thumb.rotation.y = side * (0.15 + 0.54 * grip);
      fingers.forEach((a, i) => (a.rotation.y = -side * (0.092 * i + 0.5 * (1 - grip) - 0.72 * reach)));
    }
  };
}
