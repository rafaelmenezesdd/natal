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
import { parcel } from '../game/props.js';
const ivory = 0xf5dcb7,
  porcelain = 0xe7ebed,
  tartan = paint(0x963b35, 'wool', 3, 4),
  green = paint(0x326058, 'wool'),
  slate = 0x233842;
function cabinet(p, x, y, z, w, h, m) {
  box(p, m, x, y, z, w, h, 0.099, 0.026);
  box(p, walnut, x, y, z + 0.064, w - 0.13, h - 0.116, 0.046, 0.012);
  box(p, m, x, y, z + 0.088, w - 0.174, h - 0.164, 0.046, 0.018);
  oval(p, brass, x + w * 0.304, y, z + 0.167, 0.047, 0.052, 0.077);
}
function mug(p, x, y, z, m) {
  const a = group(p, x, y, z);
  cylinder(a, m, 0, 0.124, 0, 0.144, 0.121, 0.251);
  cylinder(a, 0x542c21, 0, 0.251, 0, 0.126, 0.125, 0.015);
  ring(a, m, 0.152, 0.127, 0, 0.088, 0.025);
}
function lamp(p, x, y, z) {
  cylinder(p, brass, x, y + 0.038, z, 0.201, 0.246, 0.069);
  cylinder(p, brass, x, y + 0.292, z, 0.038, 0.037, 0.567);
  oval(p, holly, x, y + 0.28, z, 0.139, 0.195, 0.141);
  cylinder(p, light, x, y + 0.728, z, 0.203, 0.362, 0.466, 24);
  cylinder(p, brass, x, y + 0.508, z, 0.366, 0.366, 0.022);
  oval(p, brass, x, y + 1.004, z, 0.06);
  glow(p, x, y + 0.677, z + 0.21, 1.61);
}
function cushion(p, x, y, z, m, lean) {
  const g = group(p, x, y, z);
  g.rotation.z = lean;
  g.rotation.x = -0.22;
  box(g, m, 0, 0, 0, 0.71, 0.716, 0.33, 0.145);
  for (const i of sides) box(g, cream, i * 0.273, 0, 0.164, 0.019, 0.48, 0.018);
  star(g, brass, 0, 0, 0.172, 0.117);
}
function book(p, x, y, z, w, h, color) {
  box(p, color, x, y + h / 2, z, w, h, 0.386, 0.015);
  for (const s of sides) box(p, brass, x, y + h * (0.5 + 0.346 * s), z + 0.196, w * 0.85, 0.023, 0.012);
}
function teddy(p, x, y, z) {
  const g = group(p, x, y, z),
    m = paint(0xc68542, 'cloth');
  oval(g, m, 0, 0.261, 0, 0.239, 0.274, 0.201);
  oval(g, m, 0, 0.692, -0.042, 0.311, 0.282, 0.262);
  for (const s of sides) {
    oval(g, m, s * 0.235, 0.874, -0.015, 0.108);
    oval(g, cream, s * 0.235, 0.874, 0.051, 0.064);
    oval(g, night, s * 0.102, 0.72, 0.218, 0.036);
    oval(g, m, s * 0.174, 0.143, 0.156, 0.137);
    oval(g, m, s * 0.214, 0.388, 0.098, 0.092, 0.167, 0.098).rotation.z = s * 0.637;
  }
  oval(g, cream, 0, 0.613, 0.213, 0.124, 0.101, 0.072);
  oval(g, night, 0, 0.645, 0.274, 0.045);
  cylinder(g, wine, 0, 0.476, 0, 0.213, 0.212, 0.061);
  g.rotation.y = -0.393;
}
export function furniture(root, v, style) {
  const { x, y, z, w, d, turn, name } = v,
    g = group(root, x, y, z);
  g.rotation.y = turn * pi * 0.5;
  const W = Math.abs(turn) % 2 ? d : w,
    D = Math.abs(turn) % 2 ? w : d;
  const cloth = [holly, wine, green][style % 3];
  pool(g, 0, 0.028, 0, W * 1.83, D * 1.82, 0.68);
  if (name === 'tree') {
    pineTree(g, 0, 0, 3.143, true);
    for (let i = 0; i < 5; i++) {
      const a = (TAU * i) / 5,
        parcelBox = parcel(g, [wine, green, brass, slate, cream][i]);
      parcelBox.scale.setScalar(0.52 + 0.085 * i);
      parcelBox.rotation.y = i;
      parcelBox.position.set(Math.cos(a) * 0.76, 0.213, Math.sin(a) * 0.76);
    }
  } else if (name === 'sofa') {
    box(g, walnut, 0, 0.272, 0, W, 0.33, D, 0.104);
    box(g, cloth, 0, 0.604, 0, W, 0.69, D, 0.193);
    box(g, cloth, 0, 1.14, -0.492, W, 1.042, 0.534, 0.174).rotation.x = -0.16;
    for (const s of sides) {
      box(g, cloth, s * (W / 2 - 0.19), 0.886, 0.04, 0.491, 0.676, D + 0.07, 0.211);
      cylinder(g, cloth, s * (W / 2 - 0.19), 1.151, 0.002, 0.237, 0.242, D + 0.02).rotation.x = pi / 2;
      cushion(g, 1.33 * s, 1.234, 0.045, s > 0 ? tartan : cream, s * 0.21);
      for (let j = 0; j < 7; j++)
        oval(g, brass, (W / 2 - 0.195) * s, 0.736 + j * 0.076, D / 2 + 0.069, 0.016);
    }
    for (let i = -1; i <= 1; i++) {
      box(g, cloth, i * 1.114, 0.856, 0.215, 1.106, 0.284, 0.956, 0.116);
      box(g, cloth, i * 1.114, 1.284, -0.276, 1.093, 0.86, 0.364, 0.117).rotation.x = -0.22;
      oval(g, brass, i * 1.114, 1.304, -0.084, 0.039, 0.039, 0.017);
    }
  } else if (['table', 'island', 'desk', 'bench'].includes(name)) {
    const h = name === 'table' ? 0.65 : name === 'bench' ? 0.56 : 1.014;
    for (const sx of sides)
      for (const sz of sides)
        cylinder(g, walnut, sx * W * 0.424, h / 2, sz * D * 0.36, 0.082, 0.044, h, 8);
    box(g, walnut, 0, h - 0.106, 0, W - 0.1, 0.189, D - 0.05, 0.032);
    box(g, name === 'island' ? ivory : oak, 0, h, 0, W + 0.078, 0.145, D + 0.086, 0.042);
    if (name === 'desk') {
      lamp(g, -W * 0.364, h + 0.064, -0.127);
      for (let i = 0; i < 4; i++)
        box(
          g,
          i % 2 ? wine : holly,
          0.99,
          h + 0.103 + i * 0.081,
          0,
          0.613,
          0.078,
          0.44,
          0.012,
        ).rotation.y = i * 0.11;
      box(g, cream, 0.117, h + 0.086, 0, 0.664, 0.009, 0.468).rotation.y = 0.15;
      box(g, brass, -0.126, h + 0.103, 0.016, 0.026, 0.026, 0.377).rotation.y = 0.85;
    } else if (name === 'bench') box(g, green, 0, h + 0.143, 0, W, 0.18, D, 0.076);
    else {
      const bowls = name === 'island';
      box(g, tartan, 0, h + 0.081, 0, 0.584, 0.022, D + 0.071);
      for (const s of sides) {
        cylinder(g, porcelain, s * 0.531, h + 0.121, 0, 0.269, 0.209, 0.069);
        for (let i = 0; i < 4; i++)
          oval(
            g,
            bowls ? [0xc91e24, 0xf6ae31][i % 2] : 0xaa633a,
            s * 0.55 + 0.091 * Math.sin(i * 3),
            h + 0.183 + i * (bowls ? 0.086 : 0.032),
            0.037 * i,
            0.108,
            bowls ? 0.102 : 0.022,
            0.105,
          );
      }
      if (!bowls) mug(g, 0, h + 0.1, 0.032, holly);
      else
        for (const s of sides) {
          const st = group(g, s * 0.635, 0, -0.914);
          cylinder(st, steel, 0, 0.394, 0, 0.074, 0.171, 0.769);
          cylinder(st, wine, 0, 0.817, 0, 0.286, 0.271, 0.123);
          ring(st, brass, 0, 0.35, 0, 0.214, 0.023).rotation.x = pi / 2;
        }
    }
  } else if (name === 'fire') {
    const m = paint(0xad5941, 'brick', 1, 1);
    box(g, m, 0, 2.51, 0, 3.19, 1.87, D);
    for (const s of sides) box(g, m, s * 1.38, 0.798, 0, 0.44, 1.626, D);
    box(g, 0x211923, 0, 0.845, -0.629, 2.354, 1.678, 0.19);
    box(g, 0x563d38, 0, 0.128, 0.219, 3.468, 0.23, D + 0.29, 0.053);
    box(g, walnut, 0, 1.846, 0.107, 3.55, 0.258, D + 0.36, 0.064);
    for (let j = 0; j < 4; j++) {
      cylinder(g, walnut, 0, 0.329 + j * 0.103, 0.34, 0.104, 0.119, 1.66, 12).rotation.z = pi / 2;
    }
    for (let j = -4; j <= 4; j++) {
      const h = 0.52 + 0.336 * Math.sin(j * 15);
      oval(g, glowMat(0xf78532), j * 0.203, 0.525 + h * 0.31, 0.474, 0.151, h, 0.136).rotation.z =
        j * 0.062;
      oval(g, light, j * 0.193, 0.505 + h * 0.24, 0.561, 0.094, h * 0.548, 0.117);
    }
    glow(g, 0, 0.741, 0.837, 3.18, 0xff6817, 0.83);
    for (let j = -5; j < 6; j++) cylinder(g, steel, j * 0.182, 0.462, 0.944, 0.022, 0.026, 0.599);
    box(g, steel, 0, 0.653, 0.949, 2.04, 0.069, 0.084);
    wreath(g, 0, 2.754, 0.94, 0.492);
    trim(g, 0, 1.935, 1.135, 3.368, 0.186);
    for (const s of sides) {
      const sock = group(g, s * 1.086, 1.573, 1.203);
      sock.rotation.z = s * 0.23;
      box(sock, wine, 0, -0.21, 0, 0.282, 0.61, 0.157, 0.066);
      box(sock, cream, 0, 0.078, 0, 0.319, 0.16, 0.208, 0.049);
      oval(sock, wine, 0.081, -0.485, 0.004, 0.237, 0.137, 0.107);
      star(sock, brass, 0, -0.183, 0.099, 0.074);
    }
  } else if (name === 'shelf' || name === 'cellarShelf' || name === 'closet') {
    const h = 2.76;
    box(g, walnut, 0, h / 2, -D * 0.451, W, h, 0.097);
    for (const s of sides) box(g, walnut, (W / 2 - 0.057) * s, h / 2, 0, 0.12, h, D);
    for (let i = 0; i <= 4; i++) box(g, oak, 0, 0.132 + i * 0.635, 0, W, 0.093, D + 0.043);
    if (name === 'closet') {
      for (const s of sides) cabinet(g, s * W * 0.239, 1.39, D * 0.476, W * 0.48, 2.684, oak);
    } else
      for (let i = 0; i < 4; i++) {
        for (let n = 0; n < Math.floor((W - 0.32) / 0.175); n++) {
          const px = -W / 2 + 0.219 + n * 0.175;
          if (i === 2 && n < 4) continue;
          if (name === 'shelf')
            book(
              g,
              px,
              i * 0.635 + 0.18,
              0.093,
              0.151,
              0.4 + 0.098 * Math.sin(n * 2.42 + i),
              [0x963934, 0x204852, 0x575e36, 0x834325][(i + n) % 4],
            );
          else if (n % 4 === 0)
            box(g, oak, px + 0.188, i * 0.635 + 0.393, 0, 0.624, 0.448, D * 0.849, 0.036);
        }
      }
  } else if (name === 'bed' || name === 'crib') {
    const child = name === 'crib';
    box(g, walnut, 0, 0.414, 0, W, 0.566, D, 0.11);
    box(g, oak, 0, 1.01, -D / 2, W + 0.12, 1.804, 0.169, 0.069);
    for (const s of sides) {
      cylinder(g, walnut, (s * W) / 2, 1.063, -D / 2, 0.091, 0.116, 2.126);
      oval(g, brass, (s * W) / 2, 2.172, -D / 2, 0.139);
    }
    box(g, cream, 0, 0.853, 0, W, 0.486, D, 0.156);
    oval(g, porcelain, 0, 1.099, -1.021, W * 0.43, 0.181, 0.503);
    box(
      g,
      child ? [green, tartan, paint(0x314583, 'wool')][v.childIndex || 0] : tartan,
      0,
      1.068,
      0.593,
      W + 0.126,
      0.437,
      2.13,
      0.161,
    );
    box(g, ivory, 0, 1.261, -0.329, W + 0.116, 0.18, 0.31, 0.058);
    box(g, walnut, 0, 0.722, D / 2, W + 0.126, 1.342, 0.132, 0.042);
    if (child) {
      star(g, brass, 0, 0.925, D / 2 + 0.086, 0.28);
      const toy = group(g, W * 0.278, 1.283, 0.796);
      toy.scale.setScalar(0.441);
      teddy(toy, 0, 0, 0);
    }
  } else if (name === 'nightstand') {
    box(g, walnut, 0, 0.507, 0, W, 0.981, D, 0.034);
    for (let j = 0; j < 2; j++) cabinet(g, 0, 0.33 + j * 0.379, 0.44, 0.841, 0.354, oak);
    lamp(g, 0, 1, 0);
  } else if (name === 'kitchen' || name === 'sink') {
    const count = Math.floor(W / 0.912);
    box(g, holly, 0, 0.562, 0, W, 1.12, D);
    box(g, ivory, 0, 1.168, 0, W + 0.074, 0.108, D + 0.134, 0.028);
    for (let i = 0; i < count; i++) {
      const xx = ((i + 0.5) * W) / count - W / 2;
      cabinet(g, xx, 0.61, D * 0.5, W / count - 0.035, 0.952, holly);
      if (Math.abs(xx) > 1.42 && name === 'kitchen') {
        box(g, walnut, xx, 2.636, -0.248, W / count, 1.172, 0.626);
        cabinet(g, xx, 2.645, 0.093, W / count - 0.046, 1.055, oak);
      }
    }
    box(g, steel, 0, 1.24, 0, 1.1, 0.036, 0.622, 0.016);
    pipe(
      g,
      brass,
      [
        [-0.34, 1.21, -0.393],
        [-0.34, 1.756, -0.393],
        [-0.34, 1.789, 0.01],
        [-0.34, 1.621, 0.011],
      ],
      0.035,
    );
    mug(g, W * 0.33, 1.22, 0.05, wine);
  } else if (name === 'fridge') {
    box(g, cream, 0, 1.391, 0, W, 2.782, D, 0.092);
    for (const [y, h] of [
      [1.04, 1.94],
      [2.42, 0.721],
    ]) {
      box(g, ivory, 0, y, D / 2, W, h, 0.123, 0.052);
      box(g, brass, -W * 0.371, y + 0.02, D / 2 + 0.109, 0.069, h * 0.57, 0.103, 0.022);
    }
    star(g, wine, 0.24, 1.772, D / 2 + 0.089, 0.105);
  } else if (name === 'bath') {
    box(g, porcelain, 0, 0.557, 0, W, 0.883, D, 0.296);
    oval(g, 0x87bcc9, 0, 1.005, 0, W * 0.413, 0.018, D * 0.388);
    pipe(
      g,
      brass,
      [
        [1.6, 0.928, 0],
        [1.6, 2.593, 0],
        [1.22, 2.83, 0],
      ],
      0.042,
    );
    cylinder(g, brass, 1.21, 2.783, 0, 0.076, 0.201, 0.122);
  } else if (name === 'toy') {
    box(g, holly, 0, 0.333, 0, W, 0.65, D, 0.039);
    box(g, oak, 0, 0.663, 0, W + 0.082, 0.104, D + 0.076);
    teddy(g, 0, 0.717, 0);
  } else {
    box(g, oak, 0, v.h / 2, 0, W, v.h, D);
    for (const s of sides) box(g, walnut, s * W * 0.43, v.h * 0.511, 0, 0.132, v.h, D + 0.137);
  }
}
export function rug(p, x, y, z, w, d, blue = false) {
  box(p, paint(blue ? 0x47637a : 0xb94837, 'rug'), x, y + 0.022, z, w, 0.034, d);
  for (const s of sides)
    for (let j = 1; j < 26; j++)
      box(p, cream, x + w * (j / 26 - 0.5), y + 0.039, z + s * d * 0.5, 0.037, 0.02, 0.168);
}
export function pendant(g, x, z) {
  cylinder(g, brass, x, 3.272, z, 0.032, 0.035, 0.642);
  cylinder(g, holly, x, 2.802, z, 0.172, 0.55, 0.316, 16);
  cylinder(g, brass, x, 2.657, z, 0.56, 0.561, 0.037, 16);
  oval(g, light, x, 2.621, z, 0.24, 0.138, 0.241);
  glow(g, x, 2.489, z, 1.174);
}
