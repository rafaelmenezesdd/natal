import * as T from '../vendor/three.module.min.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';

export { T };
export const PI = Math.PI;
export const tau = 2 * PI;
const materials = new Map();
const geometries = new Map();
function geometry(name, build) {
  if (!geometries.has(name)) geometries.set(name, build());
  return geometries.get(name);
}

function grain(wood) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fafafa';
  ctx.fillRect(0, 0, 256, 256);
  if (wood) {
    for (let i = 0; i < 90; i++) {
      const y = Math.random() * 256;
      ctx.strokeStyle = 'rgba(108,61,21,' + Math.random() * 0.22 + ')';
      ctx.lineWidth = 0.5 + Math.random() * 4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(80, y - 12, 120, y + 12, 256, y);
      ctx.stroke();
    }
  } else {
    const pixels = ctx.getImageData(0, 0, 256, 256);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const value = 201 + Math.random() * 54;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
    }
    ctx.putImageData(pixels, 0, 0);
  }
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

const wool = grain(false);
const timber = grain(true);
export function material(color, kind = '') {
  if (color.isMaterial) return color;
  const key = color + ':' + kind;
  if (!materials.has(key)) {
    let mat;
    if (kind === 'light') mat = new T.MeshBasicMaterial({ color });
    else {
      const map = kind === 'wool' ? wool : kind === 'wood' ? timber : null;
      mat = new T.MeshStandardMaterial({
        color,
        map,
        bumpMap: map,
        bumpScale: kind === 'wood' ? 0.13 : 0.06,
        roughness: kind === 'metal' ? 0.29 : 0.82,
        metalness: kind === 'metal' ? 0.42 : 0,
      });
    }
    materials.set(key, mat);
  }
  return materials.get(key);
}
export const gold = material(0xffb342, 'metal');
export const lamp = material(0xffd27a, 'light');
export const fur = material(0xfff1cf, 'wool');
export const leather = material(0x532b22, 'wool');
export const snow = material(0xf1f6ff, 'wool');
export const red = material(0xc91325, 'wool');
export const pine = material(0x096044, 'wool');
export const dark = material(0x133044);
export const wood = material(0x994323, 'wood');
export const plank = material(0xc47239, 'wood');

export function put(parent, object, x = 0, y = 0, z = 0) {
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}
export const group = (parent, ...xyz) => put(parent, new T.Group(), ...xyz);
export function mesh(parent, geo, mat, ...xyz) {
  const obj = put(parent, new T.Mesh(geo, material(mat)), ...xyz);
  obj.castShadow = !obj.material.isMeshBasicMaterial;
  obj.receiveShadow = true;
  return obj;
}
export function oval(parent, mat, x, y, z, w, h = w, d = w, detail = 14) {
  const geo = geometry(
    'sphere' + detail,
    () => new T.SphereGeometry(1, detail, Math.ceil(detail * 0.7)),
  );
  const obj = mesh(parent, geo, mat, x, y, z);
  obj.scale.set(w, h, d);
  return obj;
}
export function box(parent, mat, x, y, z, w, h, d, r = 0) {
  if (r) {
    const geo = geometry('box' + [w, h, d, r], () => new RoundedBoxGeometry(w, h, d, 1, r));
    return mesh(parent, geo, mat, x, y, z);
  }
  const obj = mesh(
    parent,
    geometry('cube', () => new T.BoxGeometry()),
    mat,
    x,
    y,
    z,
  );
  obj.scale.set(w, h, d);
  return obj;
}
export function cylinder(parent, mat, x, y, z, top, bottom, h, sides = 18) {
  const geo = geometry(
    'cyl' + [top, bottom, h, sides],
    () => new T.CylinderGeometry(top, bottom, h, sides),
  );
  return mesh(parent, geo, mat, x, y, z);
}
export function ring(parent, mat, x, y, z, r, t) {
  const geo = geometry('ring' + [r, t], () => new T.TorusGeometry(r, t, 8, 32));
  return mesh(parent, geo, mat, x, y, z);
}
export function pipe(parent, mat, points, r, segments = 12) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
  const geo = geometry(
    'pipe' + [points, r, segments],
    () => new T.TubeGeometry(curve, segments, r, 7, false),
  );
  return mesh(parent, geo, mat);
}
// Elliptical cross sections [height, radiusX, radiusZ, offsetX, offsetZ] from bottom to top.
export function sculpt(parent, mat, rows, sides = 28) {
  const geo = geometry('sculpt' + [rows, sides], () => {
    const vertices = [],
      uv = [],
      indices = [];
    rows.forEach(([y, w, d = w, x = 0, z = 0], row) => {
      for (let i = 0; i <= sides; i++) {
        const angle = (tau * i) / sides;
        vertices.push(x + Math.sin(angle) * w, y, z + Math.cos(angle) * d);
        uv.push(i / sides, row / (rows.length - 1));
        if (row > 0 && i > 0) {
          const a = row * (sides + 1) + i;
          indices.push(a - sides - 2, a - sides - 1, a, a - sides - 2, a, a - 1);
        }
      }
    });
    const shape = new T.BufferGeometry();
    shape.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    shape.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    shape.setIndex(indices);
    shape.computeVertexNormals();
    return shape;
  });
  return mesh(parent, geo, mat);
}
export function star(parent, mat, x, y, z, r) {
  const geo = geometry('postalStar', () => {
    const outline = new T.Shape();
    for (let i = 0; i < 8; i++) {
      const angle = (i * PI) / 4;
      const radius = i % 2 ? 0.38 : 1;
      const a = Math.sin(angle) * radius,
        b = Math.cos(angle) * radius;
      if (!i) outline.moveTo(a, b);
      else outline.lineTo(a, b);
    }
    outline.closePath();
    return new T.ExtrudeGeometry(outline, {
      depth: 0.14,
      bevelSegments: 2,
      bevelSize: 0.065,
      bevelThickness: 0.075,
    });
  });
  const obj = mesh(parent, geo, mat, x, y, z);
  obj.scale.setScalar(r);
  return obj;
}
export function radialTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, '#fff');
  gradient.addColorStop(0.32, '#ffffff88');
  gradient.addColorStop(1, '#ffffff00');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}
const blur = radialTexture();
export function halo(parent, x, y, z, size, opacity = 0.5, color = 0xffa32e) {
  const mat = new T.SpriteMaterial({
    map: blur,
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const sprite = put(parent, new T.Sprite(mat), x, y, z);
  sprite.scale.setScalar(size);
  return sprite;
}
export function shade(parent, x, y, z, w, d, color = 0x121333, opacity = 0.52) {
  const mat = new T.MeshBasicMaterial({
    map: blur,
    color,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const obj = mesh(
    parent,
    geometry('flat', () => new T.PlaneGeometry(1, 1)),
    mat,
    x,
    y,
    z,
  );
  obj.castShadow = false;
  obj.rotation.x = -PI / 2;
  obj.scale.set(w, d, 1);
  return obj;
}

// Bake repeated details into instanced draws in their parent's local coordinates.
export function batch(root) {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  const buckets = new Map();
  root.traverse((node) => {
    if (!node.isMesh || node.isInstancedMesh || node.isSkinnedMesh) return;
    const key = node.geometry.uuid + node.material.uuid;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(node);
  });
  for (const nodes of buckets.values()) {
    if (nodes.length < 2) continue;
    const first = nodes[0];
    const inst = new T.InstancedMesh(first.geometry, first.material, nodes.length);
    inst.castShadow = first.castShadow;
    inst.receiveShadow = true;
    nodes.forEach((part, i) => {
      inst.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inverse, part.matrixWorld));
      part.removeFromParent();
    });
    root.add(inst);
  }
}
