import {
  T,
  PI,
  tau,
  mesh,
  put,
  group,
  oval,
  box,
  ring,
  cylinder,
  pipe,
  star,
  material,
  gold,
  wood,
  plank,
  snow,
  pine,
  red,
  dark,
  lamp,
  halo,
  batch,
  shade,
} from './shapes.js';

export function parcel(parent, color = red) {
  const gift = group(parent);
  box(gift, color, 0, -0.027, 0, 0.733, 0.57, 0.64, 0.055);
  box(gift, color, 0, 0.223, 0, 0.762, 0.142, 0.682, 0.033);
  box(gift, gold, 0, 0, 0, 0.125, 0.62, 0.686, 0.015);
  box(gift, gold, 0, 0, 0, 0.768, 0.62, 0.112, 0.015);
  for (const s of [-1, 1]) {
    const bow = ring(gift, gold, s * 0.124, 0.404, 0, 0.114, 0.026);
    bow.scale.set(1.3, 0.62, 1);
    bow.rotation.z = s * 0.54;
    star(gift, 0xffe4a1, s * 0.191, -0.045, 0.325, 0.06);
  }
  oval(gift, gold, 0, 0.337, 0, 0.081, 0.075, 0.075);
  return gift;
}

export function sleigh(parent, x, z) {
  const frame = group(parent, x, 0, z);
  for (const side of [-1, 1]) {
    const dz = side * 0.89;
    pipe(
      frame,
      gold,
      [
        [-2.31, 0.51, dz],
        [-2.61, 0.64, dz],
        [-2.75, 0.37, dz],
        [-2.45, 0.105, dz],
        [1.96, 0.105, dz],
        [2.42, 0.36, dz],
      ],
      0.082,
      26,
    );
    for (const offset of [-1.5, 1.5]) {
      box(frame, gold, offset, 0.38, dz, 0.152, 0.578, 0.151, 0.045).rotation.z = 0.31 * offset;
    }
    box(frame, red, 0, 0.888, dz, 4.39, 0.67, 0.162, 0.079);
    pipe(
      frame,
      gold,
      [
        [-2.26, 1.48, dz],
        [-2, 1.21, dz],
        [-1, 1.18, dz],
        [0.4, 1.21, dz],
        [1.59, 1.24, dz],
        [2.19, 1.53, dz],
      ],
      0.064,
    );
    box(frame, gold, 0, 0.596, dz, 4.396, 0.087, 0.185, 0.041);
    oval(frame, gold, 0, 0.945, side, 0.293, 0.29, 0.05);
    star(frame, 0xffefb6, 0, 0.945, side * 1.057, 0.202);
    oval(frame, gold, 2.05, 0.83, 1.04 * side, 0.115);
    box(frame, lamp, -2.15, 1.39, dz, 0.232, 0.32, 0.214, 0.04);
    cylinder(frame, gold, -2.15, 1.581, dz, 0.05, 0.222, 0.145, 8);
    halo(frame, -2.15, 1.4, dz, 1.35);
  }
  box(frame, plank, 0, 0.628, 0, 4.3, 0.198, 1.791, 0.075);
  for (const offset of [-2.06, 2.06]) {
    box(frame, red, offset, 1.025, 0, 0.216, 0.827, 1.79, 0.085).rotation.z = -offset * 0.1;
    box(frame, gold, offset * 1.026, 1.431, 0, 0.227, 0.086, 1.83, 0.04);
  }
  for (const x of [-1.14, 0.16]) {
    for (const s of [-1, 1]) {
      const z = s * 0.41;
      box(frame, dark, x, 0.833, z, 0.849, 0.218, 0.765, 0.087);
      box(frame, dark, x + 0.351, 1.217, z, 0.216, 0.84, 0.766, 0.102).rotation.z = -0.104;
      box(frame, gold, x + 0.39, 1.62, z, 0.2, 0.053, 0.667, 0.023);
    }
  }
  for (let i = 0; i < 3; i++) {
    const gift = parcel(frame, [pine, red, 0x127584][i]);
    gift.position.set(1.409, i === 2 ? 1.67 : 1.027, i === 2 ? 0 : (i - 0.5) * 0.762);
    gift.rotation.y = 0.19 * i;
  }
  shade(frame, 0, 0.036, 0, 7, 3.6);
}

function boughs(scale, offset) {
  const geom = new T.CylinderGeometry(0.06, 1, 1, 36, 4, true);
  const points = geom.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      z = points.getZ(i),
      y = points.getY(i);
    const a = Math.atan2(x, z),
      low = 0.5 - y;
    const wave = Math.cos(a * 6 + offset) + 0.52 * Math.cos(a * 3 - offset);
    const r = scale * (0.93 + wave * 0.091 * low) * (0.79 + 0.21 * low ** 2);
    points.setXYZ(i, x * r, y - (0.081 + wave * 0.05) * low ** 3, z * r);
  }
  geom.computeVertexNormals();
  return geom;
}
const leaves = [0, 1, 2].map((i) => boughs(1, i));

export function fir(parent, x, z, height, festive = false, indoor = false) {
  const trunk = group(parent, x, 0, z);
  const bark = cylinder(trunk, wood, 0, 0.55, 0, 0.14, 0.221, 1.1, 9);
  bark.scale.setScalar(Math.min(height / 4, 1.35));
  const layers = festive ? 6 : 4;
  for (let layer = 0; layer < layers; layer++) {
    const ratio = layer / layers;
    const y = height * (0.3 + 0.64 * ratio);
    const r = height * (0.294 - 0.226 * ratio);
    const h = height * (festive ? 0.327 : 0.405) * (1 - 0.25 * ratio);
    const part = mesh(trunk, leaves[layer % 3], festive ? 0x08714a : 0x0a5147, 0, y, 0);
    part.scale.set(r, h, r);
    if (!indoor) {
      const frost = mesh(trunk, leaves[layer % 3], snow, 0, y + (0.091 * height) / 4, 0);
      frost.scale.set(0.875 * r, 0.88 * h, 0.875 * r);
    }
    if (!festive) continue;
    const lights = 18 - layer * 2;
    for (let i = 0; i < lights; i++) {
      const a = (tau * i) / lights + layer * 0.7;
      const bx = 0.897 * r * Math.sin(a),
        bz = 0.897 * r * Math.cos(a);
      const by = y - h * (0.395 + 0.066 * Math.sin(3 * a));
      const mat = i % 3 === 0 ? lamp : i % 3 === 1 ? red : gold;
      oval(trunk, mat, bx, by, bz, height * (i % 3 === 0 ? 0.012 : 0.019), undefined, undefined, 8);
      if (i % 3 === 0 && layer % 2 === 0) halo(trunk, bx, by, bz, 0.69, 0.46);
    }
  }
  if (festive) {
    star(trunk, lamp, 0, height * 1.025, 0, height * 0.104);
    halo(trunk, 0, height * 1.025, 0.1, height * 0.59, 0.76);
  }
  return trunk;
}

export function lantern(parent, x, z) {
  const root = group(parent, x, 0, z);
  cylinder(root, dark, 0, 1.384, 0, 0.074, 0.103, 2.78, 10);
  cylinder(root, dark, 0, 0.308, 0, 0.19, 0.229, 0.588, 10);
  for (const y of [0.562, 2.354, 2.65]) cylinder(root, gold, 0, y, 0, 0.128, 0.128, 0.096, 10);
  cylinder(root, dark, 0, 2.73, 0, 0.31, 0.126, 0.19, 6);
  cylinder(root, lamp, 0, 3.073, 0, 0.303, 0.24, 0.514, 6);
  for (let j = 0; j < 6; j++) {
    const a = (tau * j) / 6;
    cylinder(root, dark, 0.271 * Math.sin(a), 3.073, 0.271 * Math.cos(a), 0.024, 0.024, 0.547, 6);
  }
  cylinder(root, dark, 0, 3.43, 0, 0.072, 0.439, 0.259, 6);
  cylinder(root, snow, 0, 3.52, 0, 0.049, 0.402, 0.222, 6);
  oval(root, gold, 0, 3.69, 0, 0.079);
  halo(root, 0, 3.09, 0.15, 2.89, 0.71);
  shade(root, 0, 0.041, 0, 5, 5, 0xffad51, 0.67).material.blending = T.AdditiveBlending;
}

function wreath(parent, x, y, z) {
  const root = group(parent, x, y, z);
  ring(root, pine, 0, 0, 0, 0.362, 0.088);
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16;
    const bx = 0.36 * Math.cos(a),
      by = 0.36 * Math.sin(a);
    oval(root, pine, bx, by, 0.03, 0.111, 0.097, 0.084, 8);
    if (i % 2 === 0) oval(root, i % 4 === 0 ? red : gold, bx, by, 0.122, 0.049);
  }
  for (const s of [-1, 1])
    oval(root, red, 0.119 * s, -0.291, 0.137, 0.153, 0.113, 0.083).rotation.z = 0.3 * s;
}

export function house(parent, x, z, angle = 0, style = 0, scale = 1) {
  const h = group(parent, x, 0, z);
  h.rotation.y = angle;
  h.scale.setScalar(scale);
  const wall = [
    plank,
    material(0x974431, 'wood'),
    material(0x376a58, 'wood'),
    material(0x965633, 'wood'),
  ][style];
  const roof = [0x164251, 0x512f3b, 0x19334a, 0x1c4852][style];
  box(h, wall, 0, 2.01, -3.1, 8.8, 4.02, 6.15, 0.082);
  for (let i = 0; i < 10; i++) box(h, wall, 0, 0.221 + i * 0.392, -0.012, 8.87, 0.376, 0.219, 0.033);
  for (const s of [-1, 1]) {
    box(h, wood, s * 4.223, 2.02, 0.114, 0.322, 4.1, 0.347, 0.049);
    const slope = group(h, s * 2.385, 5.18, -3);
    slope.rotation.z = -s * 0.515;
    box(slope, roof, 0, 0, 0, 5.601, 0.396, 7.53, 0.118);
    box(slope, snow, 0, 0.249, 0, 5.62, 0.275, 7.697, 0.137);
    box(slope, wood, 0, -0.012, 3.753, 5.662, 0.297, 0.232, 0.056);
    for (let i = 0; i < 14; i++) {
      oval(
        slope,
        snow,
        -2.573 + i * 0.401,
        0.235,
        3.797,
        0.296,
        0.17 + 0.053 * Math.sin(i * 4),
        0.174,
        8,
      );
    }
    if (s === 1)
      for (let i = 0; i < 8; i++) {
        const y = 3.89 + i * 0.331;
        box(h, wall, 0, y, -2.973, 8.88 - i * 1.133, 0.357, 6.154);
      }
    pipe(
      h,
      pine,
      [
        [0, 3.85, 0.289],
        [s * 2, 3.375, 0.304],
        [s * 4.19, 3.864, 0.289],
      ],
      0.093,
    );
    for (let j = 0; j < 11; j++) {
      const u = j / 11;
      oval(
        h,
        j % 4 === 1 ? red : lamp,
        4.171 * s * u,
        3.741 - 1.88 * u * (1 - u),
        0.355,
        0.064,
        undefined,
        undefined,
        8,
      );
    }
  }
  box(h, wood, 0, 3.97, 0.227, 9.075, 0.231, 0.257, 0.045);
  oval(h, lamp, 0, 5.021, 0.133, 0.604, 0.612, 0.144);
  ring(h, wood, 0, 5.021, 0.235, 0.639, 0.098);
  for (let i = 0; i < 2; i++)
    box(h, wood, 0, 5.021, 0.283, 0.077, 1.25, 0.094).rotation.z = (i * PI) / 2;
  star(h, gold, 0, 6.064, 0.773, 0.216);
  box(h, 0x963d30, 2.78, 5.411, -2.68, 0.905, 2.58, 0.982, 0.083);
  box(h, wood, 2.78, 6.591, -2.68, 1.112, 0.242, 1.121, 0.077);
  box(h, snow, 2.78, 6.745, -2.68, 1.149, 0.245, 1.155, 0.118);
  const door = group(h, -2.494, 0, 0.201);
  box(door, wood, 0, 1.298, 0, 2.112, 2.765, 0.25, 0.11);
  box(door, red, 0, 1.292, 0.132, 1.811, 2.571, 0.192, 0.084);
  oval(door, wood, 0, 2.471, 0.012, 1.055, 0.627, 0.132);
  oval(door, red, 0, 2.438, 0.125, 0.898, 0.491, 0.117);
  wreath(door, 0, 1.912, 0.287);
  for (const s of [-1, 1]) {
    box(door, wood, 0.964 * s, 1.516, 0.814, 0.177, 2.943, 0.197, 0.061);
    box(door, wood, 0.602 * s, 3.224, 0.374, 1.541, 0.23, 1.531, 0.076).rotation.z = -s * 0.477;
    box(door, snow, 0.602 * s, 3.37, 0.374, 1.575, 0.168, 1.591, 0.074).rotation.z = -s * 0.477;
  }
  oval(door, gold, 0.638, 1.107, 0.251, 0.112);
  for (let i = 0; i < 3; i++)
    box(door, wood, 0, 0.037 + i * 0.062, 1.36 - i * 0.411, 2.452, 0.146, 0.841, 0.073);
  box(h, wood, -0.673, 1.817, 0.226, 1.024, 0.724, 0.152, 0.061);
  if (!style) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#502119';
    ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = '#ffa846';
    ctx.lineWidth = 9;
    ctx.strokeRect(4, 4, 248, 152);
    ctx.fillStyle = '#ffdb8d';
    ctx.font = 'bold 142px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('12', 128, 132);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    mesh(h, new T.PlaneGeometry(0.965, 0.64), new T.MeshBasicMaterial({ map }), -0.673, 1.817, 0.32);
    halo(h, -0.653, 2.682, 0.541, 2.22, 0.58);
    oval(h, lamp, -0.653, 2.678, 0.414, 0.12, 0.191, 0.128);
  }
  const bay = group(h, 1.931, 1.866, 0.355);
  box(bay, wood, 0, 0, 0, 3.196, 2.183, 0.774, 0.113);
  box(bay, lamp, 0, 0.032, 0.389, 2.902, 1.858, 0.116, 0.046);
  for (const offset of [-0.757, 0, 0.757]) box(bay, wood, offset, 0, 0.451, 0.102, 1.995, 0.111, 0.023);
  box(bay, wood, 0, 0, 0.452, 3.001, 0.096, 0.115);
  box(bay, wood, 0, 1.14, 0, 3.472, 0.227, 1.042, 0.053);
  box(bay, snow, 0, 1.281, 0.033, 3.541, 0.167, 1.079, 0.082);
  box(bay, snow, 0, -1.015, 0.466, 3.376, 0.144, 0.347, 0.071);
  for (const s of [-1, 1]) {
    box(bay, red, 1.746 * s, 0, 0.042, 0.419, 2.071, 0.222, 0.057);
    star(bay, gold, 1.746 * s, 0, 0.174, 0.159);
  }
  halo(bay, 0, 0, 0.679, 4.404, 0.4);
  shade(h, 1.875, 0.035, 1.495, 7, 5, 0xffb452, 0.54).material.blending = T.AdditiveBlending;
  return h;
}
