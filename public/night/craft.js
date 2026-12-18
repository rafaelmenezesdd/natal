import {
  T,
  box,
  put,
  group,
  mesh,
  oval,
  pipe,
  cylinder,
  ring,
  star,
  shade,
  material,
  radialTexture,
} from '../game/shapes.js';
import { randomSource } from '../game/map.js';
export { T, box, put, group, mesh, oval, pipe, cylinder, ring, star, shade, material };
export const pi = Math.PI,
  sides = [-1, 1],
  TAU = pi * 2;
export const brass = material(0xe7aa56, 'metal'),
  steel = material(0x293447, 'metal'),
  milk = 0xffecc7;
const paints = new Map(),
  patterns = new Map();
function texture(kind) {
  if (patterns.has(kind)) return patterns.get(kind);
  const rnd = randomSource(43557),
    c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  const tint = (n, a = 1) => 'rgba(' + n + ',' + n + ',' + n + ',' + a + ')';
  const rect = (k, x, y, w, h) => {
    g.fillStyle = tint(k);
    g.fillRect(x, y, w, h);
  };
  rect(231, 0, 0, 512, 512);
  if (kind === 'brick' || kind === 'stone' || kind === 'shingle') {
    const stone = kind === 'stone',
      tile = kind === 'shingle';
    const w = stone ? 172 : tile ? 64 : 128,
      h = stone ? 128 : tile ? 84 : 64;
    rect(stone ? 117 : tile ? 89 : 148, 0, 0, 512, 512);
    for (let i = -1; i < 512 / h; i++)
      for (let j = -1; j <= 512 / w; j++) {
        const x = w * (j + (i % 2) * 0.5),
          y = i * h,
          r = tile ? 12 : stone ? 19 : 5;
        const k = 172 + rnd() * 75;
        for (const [o, f] of [
          [4, 86],
          [0, k + 12],
          [2, k],
        ]) {
          g.fillStyle = tint(f);
          g.beginPath();
          g.roundRect(x + 2, y + 2 + o, w - 5, h - 6, r);
          g.fill();
        }
        for (let n = 0; n < 22; n++)
          rect(k + 25 * rnd() - 15, x + 10 + (w - 26) * rnd(), y + 8 + (h - 18) * rnd(), 6, 2);
      }
  } else if (kind === 'timber' || kind === 'oak' || kind === 'siding') {
    const plank = kind === 'oak' ? 64 : kind === 'timber' ? 85.3333 : 42.6667;
    for (let i = 0; i < 512 / plank; i++) {
      const y = i * plank,
        k = 201 + rnd() * 38;
      rect(k, 0, y, 512, plank);
      rect(115, 0, y, 512, 3);
      rect(250, 0, y + 3, 512, 2);
      if (kind === 'oak') rect(156, (i * 171) % 512, y, 2, plank);
      for (let n = 0; n < 50; n++) {
        g.strokeStyle = tint(60 + rnd() * 190, 0.168);
        g.lineWidth = 0.37 + rnd() * 1.88;
        const t = y + 5 + rnd() * (plank - 7),
          x = rnd() * 480;
        g.beginPath();
        g.moveTo(x - 140, t);
        g.bezierCurveTo(x, t + 2.5, x + 34, t - 8, x + 249, t + 1);
        g.stroke();
      }
      if (kind !== 'siding') {
        const x = 65 + 380 * rnd(),
          a = y + plank * 0.48;
        for (let j = 0; j < 4; j++) {
          g.strokeStyle = tint(105, 0.46);
          g.beginPath();
          g.ellipse(x, a, 7 + j * 6, 3 + j * 2, 0, 0, TAU);
          g.stroke();
        }
      }
    }
  } else if (kind === 'cloth' || kind === 'wool') {
    for (let i = 0; i < 512; i += 4) {
      rect(183, 0, i, 512, 1);
      rect(203, i, 0, 1, 512);
    }
    if (kind === 'wool')
      for (let j = 0; j < 512; j += 128) {
        rect(164, 0, j, 512, 19);
        rect(154, j, 0, 19, 512);
        rect(244, 0, j + 26, 512, 4);
        rect(240, j + 26, 0, 4, 512);
      }
  } else if (kind === 'paper') {
    for (let i = 0; i < 512; i += 32) {
      rect(211, i, 0, 3, 512);
      rect(214, i + 5, 0, 1, 512);
    }
    for (let i = 0; i < 512; i += 64)
      for (let j = 0; j < 512; j += 86) {
        g.fillStyle = tint(182);
        g.beginPath();
        g.ellipse(i + 21, j + 12, 4, 9, 0.42, 0, TAU);
        g.fill();
      }
  } else if (kind === 'rug') {
    rect(195, 0, 0, 512, 512);
    for (let j = 0; j < 5; j++) {
      const n = 8 + 8 * j;
      g.strokeStyle = tint(j % 2 ? 235 : 113);
      g.lineWidth = 4;
      g.strokeRect(n, n, 512 - 2 * n, 512 - 2 * n);
    }
    for (let x = 78; x < 490; x += 72)
      for (let y = 78; y < 490; y += 72) {
        g.save();
        g.translate(x, y);
        g.rotate(0.785);
        rect(144, -17, -17, 34, 34);
        rect(222, -9, -9, 18, 18);
        g.restore();
      }
  }
  const data = g.getImageData(0, 0, 512, 512);
  for (let i = 0; i < data.data.length; i += 4) {
    const n = (rnd() - 0.5) * (kind === 'snow' ? 18 : kind === 'asphalt' ? 79 : 29);
    for (let j = 0; j < 3; j++) data.data[i + j] += n;
  }
  g.putImageData(data, 0, 0);
  const map = new T.CanvasTexture(c);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  patterns.set(kind, map);
  return map;
}
export function paint(color, kind = 'timber', u = 1, v = 1) {
  const k = [color, kind, u, v].join('/');
  if (!paints.has(k)) {
    const map = texture(kind).clone();
    map.repeat.set(u, v);
    map.needsUpdate = true;
    const roughness = kind === 'asphalt' ? 0.41 : kind === 'oak' ? 0.63 : 0.913;
    paints.set(
      k,
      new T.MeshStandardMaterial({
        color,
        map,
        bumpMap: map,
        bumpScale: kind === 'stone' ? 0.16 : kind === 'cloth' ? 0.016 : 0.068,
        roughness,
      }),
    );
  }
  return paints.get(k);
}
export const snow = paint(0xf5f8ff, 'snow'),
  walnut = paint(0x8b4b30),
  oak = paint(0xc47c48),
  holly = paint(0x18574a, 'cloth'),
  wine = paint(0xb12d30, 'cloth'),
  cream = paint(0xffdfaa, 'cloth');
export const glowMat = (c) => material(c, 'light');
export const light = glowMat(0xffdc9c),
  frame = 0xf1dbb2,
  night = 0x172a42;
const blur = radialTexture(),
  halos = new Map();
export function glow(p, x, y, z, size, col = 0xffa54c, opacity = 0.44) {
  const k = col + ' ' + opacity;
  if (!halos.has(k))
    halos.set(
      k,
      new T.SpriteMaterial({
        map: blur,
        blending: T.AdditiveBlending,
        color: col,
        opacity,
        transparent: true,
        depthWrite: false,
      }),
    );
  const s = put(p, new T.Sprite(halos.get(k)), x, y, z);
  s.scale.setScalar(size);
  return s;
}
export function pool(p, x, y, z, w, d, opacity = 0.55, col = 0x321617) {
  return shade(p, x, y, z, w, d, col, opacity);
}
export function textPlate(p, text, x, y, z, w, h, ink = '#ffe9bd', bg = '#193642', angle = 0) {
  const key = [text, ink, bg].join('|');
  if (!paints.has(key)) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 160;
    const g = c.getContext('2d');
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 160);
    g.strokeStyle = ink;
    g.lineWidth = 4;
    g.strokeRect(9, 9, 494, 142);
    g.fillStyle = ink;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = 'bold 93px Georgia,serif';
    g.fillText(text, 256, 87, 455);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    paints.set(key, new T.MeshBasicMaterial({ map }));
  }
  const b = box(p, paints.get(key), x, y, z, w, h, 0.046);
  b.rotation.y = angle;
  return b;
}
// Batch by geometry and surface. Color still varies per instance.
export function freeze(root) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(),
    groups = new Map();
  root.traverse((n) => {
    if (!n.isMesh || n.isInstancedMesh || n.isSkinnedMesh || n.material.transparent) return;
    const m = n.material,
      key = n.geometry.uuid + (m.map ? m.uuid : m.type + ':' + (m.metalness || 0));
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(n);
  });
  const mat4 = new T.Matrix4();
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const source = list[0],
      m = source.material;
    const surface = m.map
      ? m
      : m.isMeshBasicMaterial
        ? glowMat(0xffffff)
        : material(0xffffff, m.metalness ? 'metal' : '');
    const obj = new T.InstancedMesh(source.geometry, surface, list.length);
    obj.castShadow = source.castShadow;
    obj.receiveShadow = true;
    for (let i = 0; i < list.length; i++) {
      const n = list[i];
      obj.setMatrixAt(i, mat4.multiplyMatrices(inv, n.matrixWorld));
      if (!m.map) obj.setColorAt(i, n.material.color);
      n.removeFromParent();
    }
    root.add(obj);
  }
  const prune = (n) => {
    for (const c of [...n.children])
      if (c.isGroup) {
        prune(c);
        if (!c.children.length) c.removeFromParent();
      }
  };
  prune(root);
  return root;
}
export function trim(p, x, y, z, w, drop = 0.37, fine = true) {
  const pts = [];
  for (let i = 0; i <= 6; i++) pts.push([x + w * (i / 6 - 0.5), y - drop * Math.sin((pi * i) / 6), z]);
  pipe(p, 0x103c33, pts, 0.091, 14);
  for (let i = 0; i <= Math.ceil(w / 0.21); i++) {
    const k = i / Math.ceil(w / 0.21),
      a = x + w * (k - 0.5),
      b = y - drop * Math.sin(k * pi);
    if (fine)
      oval(p, i % 3 ? 0x21553a : 0x326a49, a, b, z, 0.17, 0.123, 0.123, 7).rotation.z =
        Math.cos(i * 2) * 0.44;
    oval(
      p,
      i % 4 === 0 ? glowMat(0xff6338) : i % 2 ? light : brass,
      a,
      b - 0.08,
      z + 0.126,
      0.057,
      0.076,
      0.057,
      7,
    );
    if (fine && i % 5 === 1) glow(p, a, b - 0.06, z + 0.174, 0.646);
  }
}
export function wreath(p, x, y, z, r) {
  ring(p, 0x194836, x, y, z, r, r * 0.27);
  for (let i = 0; i < 27; i++) {
    const a = (i * TAU) / 27;
    oval(
      p,
      i % 3 ? 0x266246 : 0x154c36,
      x + Math.sin(a) * r,
      y + Math.cos(a) * r,
      z + 0.047,
      r * 0.29,
      r * 0.238,
      r * 0.211,
      9,
    );
    if (i % 3 === 0)
      oval(
        p,
        i % 2 ? brass : 0xae1f31,
        x + Math.sin(a) * r,
        y + Math.cos(a) * r,
        z + r * 0.312,
        r * 0.117,
      );
  }
  for (const s of sides)
    oval(p, wine, x + s * r * 0.26, y + r, z + r * 0.34, r * 0.36, r * 0.21, r * 0.19).rotation.z =
      s * 0.28;
  oval(p, brass, x, y + r, z + r * 0.51, r * 0.142);
}
export function sconce(p, x, y, z) {
  box(p, steel, x, y, z, 0.23, 0.53, 0.19, 0.021);
  box(p, light, x, y, z + 0.197, 0.276, 0.44, 0.236, 0.024);
  for (const s of sides) {
    cylinder(p, brass, x, y + s * 0.26, z + 0.185, s > 0 ? 0.046 : 0.232, s > 0 ? 0.247 : 0.092, 0.126, 6);
    box(p, steel, x + 0.128 * s, y, z + 0.326, 0.026, 0.468, 0.035);
  }
  glow(p, x, y, z + 0.42, 2.1, 0xffa64c, 0.58);
}
export function pineTree(p, x, z, h, festive = false) {
  const g = group(p, x, 0, z);
  cylinder(g, walnut, 0, 0.56, 0, 0.092, 0.211, 1.12, 9);
  for (let j = 0; j < (festive ? 8 : 6); j++) {
    const k = j / (festive ? 8 : 6),
      y = h * (0.3 + k * 0.638),
      r = h * (0.278 - k * 0.232);
    const count = festive ? 11 : 8;
    for (let i = 0; i < count; i++) {
      const a = (i / count + j * 0.061) * TAU;
      const b = group(g);
      b.rotation.y = a;
      const leaf = oval(
        b,
        [0x0e4238, 0x1a5644, 0x0d3940][(j + i) % 3],
        0,
        y,
        r * 0.494,
        r * 0.384,
        h * 0.072,
        r * 0.75,
        7,
      );
      leaf.rotation.x = 0.61 + 0.13 * Math.sin(i * 47);
      if (!festive) {
        const frost = oval(b, 0xe5f2ff, 0, y + h * 0.042, r * 0.474, r * 0.365, h * 0.064, r * 0.71, 7);
        frost.rotation.x = leaf.rotation.x;
      } else {
        const dx = r * (0.829 + 0.12 * Math.sin(i + j));
        oval(b, [brass, wine, light, 0xf6cd8b][(i + j) % 4], 0, y - h * 0.103, dx, 0.064, 0.073, 0.064, 9);
        if (i % 3 === 0) {
          oval(b, light, 0.072, y - 0.06, r * 0.72, 0.031);
          if (!(j % 2)) glow(b, 0.072, y - 0.06, r * 0.772, 0.512);
        }
      }
    }
  }
  if (festive) {
    star(g, light, 0, h * 0.992, 0, 0.252);
    glow(g, 0, h * 0.99, 0.12, 1.59);
  } else cylinder(g, 0xe7f3ff, 0, h * 0.89, 0, 0.003, h * 0.079, h * 0.234, 8);
  return g;
}
