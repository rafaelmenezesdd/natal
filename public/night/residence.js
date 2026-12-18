import {
  T,
  box,
  group,
  mesh,
  oval,
  pipe,
  cylinder,
  ring,
  star,
  shade,
  material,
  put,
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
import { furniture, pendant, rug } from './furniture.js';
import { gable, roof, streetWindow } from './valley.js';
import { H, dist, clamp, inLot } from './plan.js';
import { parcel } from '../game/props.js';
import { garden, cellar, nursery } from './details.js';
const jamb = 0x73412a;
function entrance(root, d, l) {
  const { key, x, y, z, width: w, side } = d;
  const g = group(root, x, y, z);
  if (side) g.rotation.y = pi / 2;
  if (d.hatch) {
    const cover = group(g, -w * 0.5, 0, 0);
    box(cover, walnut, w * 0.5, 0.079, 0, w, 0.119, 2.036, 0.035);
    for (const s of sides) box(cover, steel, w * 0.5, 0.144, s * 0.683, w + 0.03, 0.066, 0.134);
    ring(cover, brass, w * 0.83, 0.163, 0, 0.132, 0.033);
    for (const s of sides) box(g, walnut, s * 0.642, -H * 0.49, -0.853, 0.085, H, 0.112);
    for (let i = 0; i < 10; i++) box(g, brass, 0, -i * 0.361, -0.843, 1.23, 0.077, 0.066);
    return (v) => (cover.rotation.z = v * 1.48);
  }
  const lift = key.startsWith('lift');
  for (const s of sides) box(g, lift ? steel : walnut, w * 0.5 * s, 1.437, 0, 0.132, 2.874, 0.367);
  box(g, lift ? steel : walnut, 0, 2.826, 0, w + 0.227, 0.174, 0.364);
  box(g, brass, 0, 0.037, 0, w, 0.048, 0.332);
  if (lift) {
    const wing = sides.map((s) => box(g, steel, (s * w) / 4, 1.413, 0, w / 2, 2.82, 0.119));
    for (const s of sides) {
      const plate = group(g, w * 0.712, 1.49, s * 0.207);
      plate.rotation.y = s === 1 ? 0 : pi;
      box(plate, brass, 0, 0, 0, 0.293, 0.617, 0.059, 0.024);
      oval(plate, light, 0, 0.024, 0.043, 0.078);
    }
    textPlate(g, 'ELEVADOR', 0, 3.13, -0.155, 2.01, 0.433, '#eec477', '#222234', pi);
    return (v) => wing.forEach((p, i) => (p.position.x = sides[i] * w * (0.25 + 0.515 * v)));
  }
  const hinge = d.reversed ? -1 : 1;
  const a = group(g, -hinge * w * 0.5, 0, 0),
    b = group(a, (hinge * w) / 2, 0, 0);
  const front = key === 'front' || key === 'lobby',
    kid = key === (l.child < 0 ? 'leftRoom' : 'rightRoom') + Math.round(l.beds / H);
  const m = front ? paint(0xa42b22, 'timber', 1, 2) : kid ? paint(0x346275) : paint(0x945837);
  box(b, m, 0, 1.399, 0, w - 0.073, 2.795, 0.118, 0.026);
  for (const s of sides) {
    for (const t of sides)
      for (const [py, ph] of [
        [0.72, 1.02],
        [2.017, 1.17],
      ]) {
        box(b, 0x542d21, w * 0.219 * t, py, s * 0.07, w * 0.381, ph, 0.053, 0.022);
        box(b, m, w * 0.219 * t, py, s * 0.091, w * 0.341, ph - 0.077, 0.078, 0.022);
      }
    box(b, brass, hinge * w * 0.343, 1.31, s * 0.145, 0.148, 0.444, 0.064, 0.025);
    cylinder(b, brass, hinge * w * 0.343, 1.372, s * 0.226, 0.069, 0.069, 0.118).rotation.x = pi / 2;
    oval(b, brass, hinge * w * 0.343, 1.371, s * 0.282, 0.106, 0.109, 0.097);
    oval(b, night, hinge * w * 0.343, 1.196, s * 0.186, 0.035, 0.059, 0.012);
    for (const j of [0.47, 2.314])
      cylinder(b, brass, -hinge * w * 0.5, j, s * 0.084, 0.041, 0.041, 0.211, 9);
  }
  if (front || key === 'back') wreath(b, 0, 2.011, 0.163, 0.417);
  if (key === 'back' && l.bolted) box(b, brass, w * 0.355, 1.63, 0.16, 0.451, 0.092, 0.073);
  if (kid) {
    star(b, brass, 0, 2.026, 0.153, 0.294);
    textPlate(b, 'BOA NOITE', 0, 1.551, 0.147, 1.072, 0.309);
  }
  if (key.includes('Room') && !kid)
    textPlate(
      b,
      y === l.beds ? 'SUÍTE' : key.startsWith('left') ? 'BANHO' : 'ESCRITÓRIO',
      0,
      1.891,
      0.157,
      1.063,
      0.341,
    );
  if (key.startsWith('apt') || key.startsWith('other')) {
    const unit = Math.round(y / H) * 100 + (x < 0 ? 1 : 2);
    textPlate(b, y ? String(unit) : 'SERVIÇO', 0, 1.878, 0.147, 1.027, 0.437);
    sconce(g, -w * 0.693, 2.341, 0.106);
  }
  freeze(b);
  return (v) => (a.rotation.y = hinge * v * 1.49);
}
function windowFrame(p, d, l, mobile) {
  const g = group(p, d.x, d.y, d.z);
  g.rotation.y = d.side ? pi / 2 : d.z < 0 ? pi : 0;
  const w = d.width;
  for (const s of sides) {
    box(g, walnut, w * 0.5 * s, 1.886, 0, 0.149, 2.161, 0.337);
    box(g, walnut, 0, 1.87 + 0.996 * s, 0, w + 0.257, 0.14, 0.369);
    box(g, frame, w * 0.5 * s, 1.909, 0.182, 0.115, 2.104, 0.082);
    box(g, walnut, 0, 1.87 + s * 1.099, -0.182, w + 0.24, 0.118, 0.098);
  }
  const pane = group(g, 0, 0.901, 0);
  box(
    pane,
    d.usable ? glass : l.tower && d.y !== l.unit && d.z < 10 ? light : glass,
    0,
    0.959,
    0,
    w - 0.195,
    1.918,
    0.041,
  );
  for (const s of sides) {
    box(pane, walnut, w * 0.5 * s - s * 0.09, 0.953, 0, 0.067, 1.939, 0.102);
    box(pane, walnut, 0, 0.954 + s * 0.931, 0, w - 0.139, 0.067, 0.102);
  }
  box(pane, walnut, 0, 0.951, 0, 0.077, 1.917, 0.117);
  box(pane, walnut, 0, 1.254, 0, w - 0.128, 0.066, 0.108);
  if (d.usable) {
    box(pane, brass, 0, 0.33, 0.119, 0.348, 0.066, 0.125, 0.023);
    box(pane, brass, 0, 0.33, -0.105, 0.348, 0.066, 0.121, 0.023);
  }
  box(g, cream, 0, 0.797, 0.202, w + 0.47, 0.178, 0.474, 0.049);
  box(g, snow, 0, 0.897, 0.291, w + 0.51, 0.102, 0.366, 0.047);
  if (!l.tower && d.z > 6) {
    for (const s of sides) {
      const a = group(g, (w / 2 + 0.466) * s, 1.872, 0.142);
      box(a, holly, 0, 0, 0, 0.698, 2.093, 0.127);
      for (let k = -5; k <= 5; k++)
        box(a, 0x344c40, 0, k * 0.171, 0.119, 0.572, 0.114, 0.106, 0.013).rotation.x = -0.3;
    }
    trim(g, 0, 3.074, 0.415, w + 0.48, 0.192);
  }
  if (d.y === l.unit || l.duplex) {
    for (const s of sides)
      for (let i = 0; i < 3; i++) {
        const path = oval(
          g,
          i % 2 ? wine : paint(0xa04038, 'cloth'),
          s * (w * 0.5 + 0.042 * i + 0.082),
          1.96,
          -0.332 - i * 0.072,
          0.118,
          1.257,
          0.183,
        );
        path.rotation.z = s * 0.086;
      }
  }
  if (!d.usable) return;
  // Keep only sliding panes outside the batched static window frames.
  mobile.attach(pane);
  freeze(pane);
  return (v) => (pane.position.y = d.y + 0.901 + v * 2.135);
}
const glass = new T.MeshStandardMaterial({
  color: 0xffc980,
  emissive: 0xce7a36,
  emissiveIntensity: 0.52,
  transparent: true,
  opacity: 0.27,
  depthWrite: false,
  roughness: 0.158,
});
function floors(p, level, x0, x1, z0, z1, holes = [], mat = paint(0xa55d38, 'oak', 4, 5)) {
  const xs = [x0, x1, ...holes.flatMap((h) => h.slice(0, 2))]
    .filter((x) => x >= x0 && x <= x1)
    .sort((a, b) => a - b);
  for (let i = 1; i < xs.length; i++) {
    const left = xs[i - 1],
      right = xs[i],
      cx = (left + right) / 2;
    const cover = holes.filter((h) => cx > h[0] && cx < h[1]).sort((a, b) => a[2] - b[2]);
    let start = z0;
    for (const h of [...cover, [0, 0, z1, z1]]) {
      if (h[2] - start > 0.001 && right - left > 0.001)
        box(p, mat, cx, level - 0.099, (start + h[2]) / 2, right - left, 0.2, h[2] - start);
      start = h[3];
    }
  }
}
function yard(p, l) {
  for (const [x, z, len, side] of [
    [-12.87, -6.2, 22, true],
    [12.87, -6.2, 22, true],
    [0, -17.2, 25.93, false],
    [-7.66, 10.4, 9.7, false],
    [7.66, 10.4, 9.7, false],
  ]) {
    const fence = group(p, x, 0, z);
    fence.rotation.y = side ? pi / 2 : 0;
    const h = z === 10.4 ? 1.08 : 1.63;
    for (let i = 0; i <= Math.floor(len / 0.34); i++) {
      const u = i * 0.34 - len / 2;
      box(fence, z === 10.4 ? frame : walnut, u, h / 2, 0, 0.293, h, 0.097);
      if (z === 10.4) {
        const fin = cylinder(fence, snow, u, h + 0.099, 0, 0.012, 0.203, 0.212, 4);
        fin.rotation.y = pi / 4;
        fin.scale.z = 0.65;
      } else box(fence, 0xeaf4ff, u, h + 0.034, 0, 0.305, 0.081, 0.133);
      if (i % 9 === 0) {
        box(fence, oak, u, h * 0.54, 0, 0.203, h * 1.124, 0.21);
        box(fence, snow, u, h * 1.114, 0, 0.292, 0.151, 0.281, 0.041);
      }
    }
    for (const s of sides) box(fence, oak, 0, h * (0.51 + s * 0.274), 0.081, len, 0.096, 0.082);
  }
  for (let j = 0; j < 7; j++) box(p, 0x9b9188, 0, 0.037, 8.053 + j * 1.192, 3.54, 0.084, 1.122, 0.064);
  const deck = group(p, 0, 0, -9.4);
  box(deck, paint(0x995733, 'oak', 2, 2), 0, 0.046, 0, 10, 0.111, 4.18);
  for (const s of sides) {
    box(deck, walnut, 4.82 * s, 1.72, 0, 0.239, 3.44, 0.237);
    sconce(deck, 4.82 * s, 2.525, 0.127);
  }
  for (let i = -5; i <= 5; i++) box(deck, walnut, i * 0.933, 3.412, 0, 0.168, 0.176, 4.29);
  trim(deck, 0, 3.349, -1.838, 9.76, 0.467);
  const kennel = group(p, -6.28, 0, -14.8);
  box(kennel, oak, 0, 0.746, 0, 2.57, 1.478, 2.31);
  gable(kennel, 0, 1.451, 0, 2.58, 2.28, 0.977, walnut);
  roof(kennel, 1.442, 1.48, 2.74, 1.08, holly);
  box(kennel, night, 0, 0.637, 1.18, 1.086, 1.174, 0.104, 0.169);
  textPlate(kennel, 'TOBI', 0, 1.54, 1.19, 1.156, 0.36);
  const bench = group(p, 6.78, 0, -15.4);
  for (const s of sides)
    for (const t of sides) box(bench, walnut, s * 1.42, 0.529, t * 0.639, 0.143, 1.053, 0.159);
  box(bench, walnut, 0, 1.083, 0, 3.634, 0.179, 2.035);
  for (const s of sides) box(bench, walnut, 0, 0.487, s * 1.047, 3.576, 0.171, 0.431);
  box(bench, snow, 0, 1.194, 0, 3.623, 0.117, 2.063, 0.056);
  for (const s of sides) {
    pineTree(p, s * 10.59, -15.36, 6.11);
    for (let j = 0; j < 7; j++)
      oval(p, snow, s * (3.523 + j * 1.129), 0.239, 9.871, 0.96, 0.462, 0.811, 9);
  }
}
function face(p, l) {
  const { tower, top, house } = l,
    z = tower ? 11 : 7.2;
  const porch = group(p, 0, 0, z);

  for (const s of sides) {
    box(porch, walnut, s * 2.233, 1.612, 1.64, 0.265, 3.22, 0.269);
    box(porch, paint(0x938377, 'stone'), s * 2.233, 0.536, 1.64, 0.49, 1.072, 0.512);
    box(porch, frame, s * 2.233, 1.088, 1.64, 0.547, 0.127, 0.571);
    sconce(porch, s * 1.516, 2.24, 0.113);
  }
  if (!tower) {
    gable(porch, 0, 3.223, 1.149, 5.26, 2.328, 1.466, walnut);
    roof(porch, 3.074, 2.829, 2.684, 1.654, 0x67281f);
    for (const obj of porch.children.slice(-6)) obj.position.z += 1.196;
    wreath(porch, 0, 3.768, 2.366, 0.34);
    trim(porch, 0, 3.228, 2.548, 5.411, 0.221);
  } else {
    box(porch, steel, 0, 3.21, 1.12, 7.51, 0.268, 2.86);
    box(porch, snow, 0, 3.41, 1.12, 7.594, 0.193, 2.92);
    textPlate(porch, 'RESIDENCIAL', 0, 3.227, 2.601, 4.304, 0.557);
  }
  textPlate(porch, String(house.number), -2.232, 1.832, 1.831, 1.213, 0.726, '#ffda99', '#4b241b');
  textPlate(porch, house.name, 0, 3.009, 0.233, 2.51, 0.347);
  if (!tower) {
    const m = group(p, 2.949, 0, 11.34);
    box(m, walnut, 0, 0.723, 0, 0.145, 1.429, 0.145);
    box(m, wine, 0, 1.426, 0, 0.655, 0.571, 0.864, 0.112);
    box(m, snow, 0, 1.697, 0, 0.714, 0.139, 0.938, 0.058);
    textPlate(m, String(house.number), 0, 1.432, 0.459, 0.554, 0.299);
  }
  for (const s of sides) {
    box(p, walnut, s * 8.94, top / 2, z, 0.216, top, 0.263);
    box(p, walnut, s * 8.94, top / 2, -7.2, 0.217, top, 0.238);
    for (let j = 0; j < 5; j++)
      box(
        p,
        paint(0xa99786, 'stone'),
        s * (8.862 + (j % 2) * 0.021),
        0.24 + j * 0.477,
        z,
        0.42,
        0.45,
        0.327,
      );
  }
  if (!tower) {
    gable(p, 0, top - 0.036, 0, 18, 14.41, 3.24, paint(colors[house.paint], 'siding', 3, 1));
    roof(p, top - 0.292, 9.884, 15.61, 3.656, paint(0x38465a, 'shingle'), true);
    for (const s of sides) {
      const bar = box(p, walnut, s * 4.63, top + 1.466, 7.385, 9.84, 0.288, 0.247);
      bar.rotation.z = -s * 0.341;
      const line = group(p, s * 4.647, top + 1.294, 7.63);
      line.rotation.z = -s * 0.341;
      trim(line, 0, 0, 0, 9.79, 0.157, false);
    }
    box(p, walnut, 0, top, 7.334, 18.16, 0.264, 0.356);
    oval(p, light, 0, top + 1.492, 7.238, 0.892, 0.892, 0.08);
    ring(p, walnut, 0, top + 1.492, 7.334, 0.932, 0.127);
    for (const rot of [0, pi / 2])
      box(p, walnut, 0, top + 1.491, 7.447, 1.89, 0.114, 0.093).rotation.z = rot;
    const chimney = group(p, l.flue.x, 0, l.flue.z);
    const width = l.narrow ? 1.42 : 2.06;
    const stack = paint(0xa5533c, 'brick', 1, 3);
    for (const s of sides) {
      box(chimney, stack, s * width * 0.5, (top + 4.59) / 2, 0, 0.225, top + 2.49, width + 0.18);
      box(chimney, stack, 0, (top + 4.59) / 2, s * width * 0.5, width, top + 2.49, 0.226);
      box(chimney, snow, s * width * 0.5, l.flue.y, 0, 0.36, 0.288, width + 0.34, 0.051);
      box(chimney, snow, 0, l.flue.y, s * width * 0.5, width, 0.288, 0.363, 0.046);
    }
    box(chimney, oak, 1.338, l.flue.y - 0.512, 0, 1.29, 0.161, 1.833);
    textPlate(
      p,
      l.narrow ? 'ESTREITA' : 'LARGA',
      -9.19,
      1.73,
      5.339,
      1.39,
      0.417,
      '#ffe8ac',
      '#214340',
      -pi / 2,
    );
    for (const s of sides) box(p, steel, -9.187, top / 2, 5.34 + s * 0.411, 0.103, top, 0.078);
    for (let i = 0; i < top / 0.393; i++) box(p, brass, -9.231, 0.23 + i * 0.39, 5.34, 0.079, 0.07, 0.826);
  } else {
    for (let j = 1; j <= 5; j++) {
      const y = j * H;
      box(p, frame, 0, y, 11.17, 18.378, 0.261, 0.49);
      if (j < 5) {
        for (const x of [-5.6, 0]) {
          box(p, 0xb3a18d, x, y + 0.136, 11.639, 4.31, 0.23, 1.47);
          box(p, steel, x, y + 1.16, 12.248, 4.279, 0.106, 0.133);
          for (let k = -6; k <= 6; k++)
            box(p, steel, x + k * 0.346, y + 0.671, 12.23, 0.055, 0.961, 0.062);
        }
      }
    }
    for (const s of sides) {
      box(p, steel, 9 * s, top + 0.392, 1.89, 0.216, 0.783, 18.46);
      box(p, snow, 9 * s, top + 0.827, 1.89, 0.284, 0.121, 18.54);
      for (const z of [-7.2, 11]) box(p, steel, 0, top + 0.396, z, 18, 0.789, 0.184);
      const a = group(p, s * 3.04, top, -6.688);
      cylinder(a, brass, 0, 0.678, 0, 0.068, 0.142, 1.354);
      ring(a, brass, 0, 1.418, 0, 0.213, 0.063);
      textPlate(a, s === l.child ? 'QUARTO INFANTIL' : 'SUÍTE', 0, 0.889, 0.126, 2.11, 0.47);
    }
    box(p, steel, 6.56, top + H, 9.13, 3.56, 0.228, 4.25);
  }
}
const colors = [0xa3563d, 0x456471, 0xb16443, 0x556754, 0x943f35, 0xd49869];
export function residence(scene, l) {
  const outer = group(scene),
    interior = group(scene),
    root = group(scene);
  const { top, tower, house } = l;
  for (const w of l.walls) {
    const m = w.outer
      ? paint(colors[house.paint], tower ? 'brick' : 'siding', Math.max(1, Math.round(w.width / 4)), 1)
      : paint(0xf4ce9c, 'paper', 1, 1);
    const g = group(outer, w.x, w.y, w.z);
    g.rotation.y = w.side ? pi / 2 : 0;
    box(g, m, 0, w.height / 2, 0, w.width + 0.008, w.height, 0.189);
    if (Math.abs(w.y / H - Math.round(w.y / H)) < 0.01) {
      box(g, walnut, 0, 0.132, 0, w.width, 0.258, 0.264);
      if (w.outer) box(g, paint(0x918277, 'stone'), 0, 0.275, 0, w.width, 0.55, 0.27);
    }
    if (Math.abs((w.y + w.height) / H - Math.round((w.y + w.height) / H)) < 0.01)
      box(g, oak, 0, w.height - 0.191, 0, w.width, 0.136, 0.275);
  }
  const liftGap = [5.05, 8.12, 7.2, 11],
    flue = [-9, -7.08, 1.46, 3.56];
  for (const f of l.layers) {
    const holes = tower
      ? [liftGap]
      : f.y === 0
        ? [[-6.81, -5.09, 0, 2.01]]
        : [flue, [6.38, 9, -0.23, 5.963]];
    floors(outer, f.y, -9, 9, -7.2, tower ? 11 : 7.2, holes);
    if (tower) {
      rug(outer, -0.22, f.y, 9.08, 8.97, 2.67, true);
      textPlate(outer, f.y ? 'PISO ' + f.y / H : 'RECEPÇÃO', 0, f.y + 2.046, 7.456, 1.94, 0.62);
      sconce(outer, -8.22, f.y + 2.4, 7.424);
      textPlate(outer, 'ELEVADOR', 4.822, f.y + 2.114, 10.53, 1.02, 0.277, '#ffe7aa', '#202d39', -pi / 2);
    }
    if (!f.live) continue;
    const levelGroup = group(interior, 0, f.y, 0);
    for (const side of sides) {
      rug(levelGroup, 5.29 * side, 0, -4.03, 5.92, 3.183, side === l.child);
      pendant(levelGroup, side * 4.56, -4.831);
    }
    rug(levelGroup, -3.802, 0, 3.21, 5.55, 4.192);
    pendant(levelGroup, -2, 2.75);
    pendant(levelGroup, 4.18, 3.01);
    if (!f.up) {
      for (let i = -2; i <= 2; i++) box(levelGroup, walnut, i * 3.775, 3.304, 2.43, 0.167, 0.199, 9.231);
      trim(levelGroup, -5.26, 3.244, -2.019, 6.411, 0.55);
      sconce(levelGroup, 1.52, 2.236, 6.814);
    }
  }
  floors(outer, top, -9, 9, -7.2, tower ? 11 : 7.2, tower ? [liftGap] : [flue], tower ? snow : walnut);
  if (!tower) {
    floors(outer, -H, -11.84, -2.13, -1.55, 6.35, [], paint(0x87756b, 'stone', 3, 3));
    for (const s of sides) {
      box(outer, paint(0x996649, 'brick', 3, 1), -6.986, -H / 2, 2.4 + s * 3.95, 9.72, H, 0.23);
      box(outer, paint(0x886044, 'brick', 3, 1), -6.986 + s * 4.84, -H / 2, 2.4, 0.233, H, 7.93);
    }
    sconce(outer, -6.046, -1.16, -1.27);
    yard(outer, l);
    garden(outer);
    cellar(interior);
  }
  face(outer, l);
  if (l.duplex) {
    for (let j = 0; j < 18; j++) {
      const h = ((j + 1) * H) / 18,
        z = 5.92 - ((j + 0.5) * 6.09) / 18;
      box(outer, walnut, 7.66, h / 2, z, 2.65, h, 0.342);
      box(outer, oak, 7.66, h, z, 2.68, 0.08, 0.384, 0.019);
      box(outer, holly, 7.66, h + 0.053, z, 1.43, 0.04, 0.372);
      cylinder(outer, walnut, 6.469, h + 0.55, z, 0.033, 0.057, 1.102, 8);
    }
    box(outer, oak, 6.469, H * 0.5 + 1.206, 2.88, 0.124, 0.142, 7.14).rotation.x = 0.54;
    for (let j = 0; j < 20; j++)
      cylinder(outer, oak, 6.378, H + 0.584, 0.21 + j * 0.292, 0.044, 0.042, 1.168);
    box(outer, walnut, 6.38, H + 1.16, 2.913, 0.172, 0.154, 6.11);
    box(outer, walnut, 7.589, H + 0.51, 5.99, 2.744, 1.01, 0.161);
  }
  if (l.bunks) nursery(interior, l);
  for (const item of l.props) furniture(interior, item, house.paint);
  const updates = [];
  for (const d of l.doors) updates.push([d, entrance(root, d, l)]);
  const frames = group(root);
  for (const d of l.windows) {
    const slide = windowFrame(frames, d, l, root);
    if (slide) updates.push([d, slide]);
  }
  freeze(frames);
  const car = group(root);
  if (tower) {
    box(car, oak, 6.58, -0.068, 9.1, 3.057, 0.136, 3.782);
    box(car, light, 6.58, 3.108, 9.1, 2.982, 0.073, 3.689);
    for (const s of sides) box(car, walnut, 6.58, 1.53, 9.1 + s * 1.784, 2.941, 3.16, 0.097);
    box(car, walnut, 7.992, 1.53, 9.1, 0.125, 3.13, 3.671);
    textPlate(car, 'PISOS', 7.889, 1.947, 9.1, 1.007, 0.38, '#ffeec3', '#372721', -pi / 2);
    for (let i = 0; i < 6; i++)
      oval(car, brass, 7.876, 1.606 - (i % 3) * 0.184, 8.96 + 0.28 * Math.floor(i / 3), 0.059);
  }
  freeze(outer);
  freeze(interior);
  const left = [l.tree, l.bed].map((a, i) => {
    const pack = parcel(root, i ? holly : wine);
    pack.position.set(a.x, a.y + 0.344, a.z + (i ? 0.302 : 1.153));
    return pack;
  });
  const lights = [
    [-5.82, l.unit + 1.76, 2.327, 0xff852e, 29],
    [0.03, l.unit + 2.72, 3.029, 0xffbd77, 27],
    [4.88, l.unit + 2.69, 2.72, 0xffcb83, 15],
    [-5, l.beds + 2.5, -4.19, 0xffbf84, 9],
    [5, l.beds + 2.5, -4.19, 0xffbb70, 9],
    [0, 2.675, tower ? 12.42 : 9.5, 0xffae5c, 33],
    [0, l.beds + 2.61, -0.07, 0xffcf97, 7],
    [-6.13, -1.25, 1.43, 0xffb561, 19],
    [0, tower ? l.unit + 2.53 : 2.47, tower ? 9.1 : -9.15, 0xffbc65, 24],
  ];
  const near = Array.from({ length: 5 }, (_, i) => put(scene, new T.PointLight(0xffa34d, 0, 10, 1.785)));
  return (s, cam, dt) => {
    const t = s.time,
      close = Math.hypot(cam.x, cam.z) < 56;
    root.visible = close || Math.hypot(cam.x, cam.z) < 126;
    interior.visible = close;
    if (close) {
      for (const [d, update] of updates) update(s.open[d.key] || 0);
      car.position.y = s.liftY;
      left.forEach((pack, i) => (pack.visible = !s.gifts && s.drops > i));
    }
    const alarm = s.people.some((n) => n.clock > 1.34 && n.clock < 26.5);
    for (let i = 0; i < lights.length; i++) {
      const a = lights[i];
      a[5] = (cam.x - a[0]) ** 2 + (cam.y - a[1]) ** 2 + (cam.z - a[2]) ** 2;
    }
    const nearest = lights.slice().sort((a, b) => a[5] - b[5]);
    near.forEach((lamp, i) => {
      const a = nearest[i],
        j = lights.indexOf(a);
      lamp.color.setHex(a[3]);
      lamp.position.set(...a.slice(0, 3));
      lamp.intensity = close
        ? a[4] + (alarm && [3, 4, 6].includes(j) ? 47 : 0) + (j === 0 ? Math.sin(t * 10) : 0)
        : 0;
    });
  };
}
