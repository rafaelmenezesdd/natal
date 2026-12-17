import { T, PI, box, oval, group, mesh, material, cylinder, ring, star, lamp } from './shapes.js';
import { randomSource } from './map.js';

const walls = [0xbc5038, 0x1d756e, 0x426a96, 0xe19a50, 0x994c4e, 0x5b6585, 0xbe704c, 0x6b9366];
const roofs = [0x413349, 0x432831, 0x193754, 0x3b4856, 0x29304b, 0x472f36, 0x3e4560, 0x1d353f];
const frosting = 0xe5f2ff,
  ivory = 0xf8dfb8,
  iron = 0x193749,
  timber = 0x753a2a,
  gold = 0xf9ac36;
const lit = [0xffcc70, 0xffe79a, 0xffa956, 0xffcf83, 0xffedb8].map((c) => material(c, 'light'));
const berry = material(0xff4541, 'light'),
  green = material(0x60dcb2, 'light');
const sides = [-1, 1];
const gable = new T.Shape();
gable.moveTo(-0.5, 0);
gable.lineTo(0.5, 0);
gable.lineTo(0, 1);
gable.closePath();
const triangle = new T.ExtrudeGeometry(gable, { depth: 1, bevelEnabled: false });
triangle.translate(0, 0, -0.5);

// Build signs in a single atlas. All street names and door numbers use one draw.
export function signBook() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 2048;
  const ctx = canvas.getContext('2d');
  const slots = new Map(),
    parts = [];
  function sign(parent, text, x, y, z, w, h, theme = 'door', angle = 0) {
    const id = text + theme;
    if (!slots.has(id)) {
      const index = slots.size,
        px = (index % 4) * 512,
        py = Math.floor(index / 4) * 128;
      slots.set(id, [px, py]);
      ctx.fillStyle = theme === 'street' ? '#0c4655' : theme === 'tower' ? '#242449' : '#781e21';
      ctx.fillRect(px, py, 512, 128);
      ctx.strokeStyle = '#ffcf7e';
      ctx.lineWidth = 5;
      ctx.strokeRect(px + 8, py + 6, 496, 116);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff0c2';
      ctx.font = 'bold ' + (theme === 'street' ? 67 : 105) + 'px sans-serif';
      ctx.save();
      ctx.translate(px + 256, py + 68);
      if (theme !== 'street') ctx.scale(2.55, 1);
      ctx.fillText(String(text), 0, 0, theme === 'street' ? 472 : 178);
      ctx.restore();
    }
    const joint = group(parent, x, y, z);
    joint.rotation.y = angle;
    parts.push({ joint, w, h, uv: slots.get(id) });
  }
  function finish(root) {
    root.updateMatrixWorld(true);
    const coords = [],
      uv = [],
      indices = [];
    for (const {
      joint,
      w,
      h,
      uv: [px, py],
    } of parts) {
      const start = coords.length / 3;
      for (const [a, b] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const p = new T.Vector3(w * (a - 0.5), h * (b - 0.5), 0).applyMatrix4(joint.matrixWorld);
        coords.push(p.x, p.y, p.z);
        uv.push((px + 2 + 508 * a) / 2048, 1 - (py + 2 + 124 * (1 - b)) / 2048);
      }
      indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(indices);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    root.add(new T.Mesh(geo, new T.MeshBasicMaterial({ map })));
  }
  return { sign, finish };
}

// Color instancing keeps the draw count independent of the facade palette.
export function pack(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map(),
    byHouse = new Map();
  root.traverse((obj) => {
    if (!obj.isMesh || obj.isInstancedMesh || obj.material.map) return;
    const key = obj.geometry.uuid + obj.material.type;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(obj);
  });
  const flat = new T.MeshBasicMaterial(),
    paint = new T.MeshStandardMaterial({ roughness: 0.86 });
  const inv = root.matrixWorld.clone().invert();
  const transform = new T.Matrix4();
  for (const nodes of buckets.values()) {
    const source = nodes[0];
    const bright = source.material.isMeshBasicMaterial;
    const set = new T.InstancedMesh(source.geometry, bright ? flat : paint, nodes.length);
    set.castShadow = !bright;
    set.receiveShadow = !bright;
    nodes.forEach((node, i) => {
      set.setColorAt(i, node.material.color);
      set.setMatrixAt(i, transform.multiplyMatrices(inv, node.matrixWorld));
      let parent = node.parent;
      while (parent && parent !== root && parent.userData.hid == null) parent = parent.parent;
      const hid = parent?.userData.hid;
      if (hid != null) {
        if (!byHouse.has(hid)) byHouse.set(hid, []);
        byHouse.get(hid).push({ set, i });
      }
      node.removeFromParent();
    });
    root.add(set);
  }
  for (const child of [...root.children]) if (child.isGroup) child.removeFromParent();
  const hidden = new Set();
  const blank = new T.Matrix4().makeScale(0, 0, 0);
  return (hid, hide) => {
    if (hidden.has(hid) === hide) return;
    if (hide) hidden.add(hid);
    else hidden.delete(hid);
    for (const part of byHouse.get(hid) || []) {
      if (hide) {
        part.saved = new T.Matrix4();
        part.set.getMatrixAt(part.i, part.saved);
      }
      part.set.setMatrixAt(part.i, hide ? blank : part.saved);
      part.set.instanceMatrix.needsUpdate = true;
    }
  };
}

function gabled(parent, x, y, z, w, d, rise, wall, roof) {
  mesh(parent, triangle, wall, x, y, z).scale.set(w, rise, d);
  const angle = Math.atan2(rise, w / 2);
  const length = Math.hypot(w / 2, rise) + 0.42;
  for (const s of sides) {
    const pitch = group(parent, x + s * w * 0.25, y + rise * 0.5, z);
    pitch.rotation.z = -s * angle;
    box(pitch, roof, 0, 0.01, 0, length, 0.32, d + 0.87);
    box(pitch, frosting, 0, 0.216, 0, length + 0.08, 0.176, d + 0.91);
    box(pitch, ivory, 0, -0.024, d / 2 + 0.449, length, 0.114, 0.086);
  }
}

function windowFrame(root, rng, x, y, z, w, h, trim, fancy, shutters) {
  const light = rng() > 0.23 ? lit[Math.floor(rng() * 5)] : 0x234466;
  box(root, trim, x, y, z, w + 0.29, h + 0.28, 0.18);
  box(root, iron, x, y, z + 0.088, w + 0.106, h + 0.091, 0.095);
  box(root, light, x, y, z + 0.141, w, h, 0.06);
  box(root, trim, x, y, z + 0.184, 0.071, h, 0.064);
  box(root, trim, x, y + 0.13 * h, z + 0.18, w, 0.069, 0.065);
  box(root, frosting, x, y - h / 2 - 0.14, z + 0.082, w + 0.51, 0.12, 0.459);
  if (shutters)
    for (const s of sides) {
      box(root, shutters, x + s * (w / 2 + 0.314), y, z, 0.27, h + 0.214, 0.129);
      for (const off of [-0.32, 0.32])
        box(root, iron, x + s * (w / 2 + 0.314), y + h * off, z + 0.08, 0.254, 0.059, 0.058);
    }
  if (fancy) {
    box(root, ivory, x, y + h / 2 + 0.211, z + 0.07, w + 0.51, 0.16, 0.359);
    box(root, 0x126546, x, y - h / 2 - 0.146, z + 0.256, w + 0.26, 0.19, 0.166);
    for (let i = -2; i <= 2; i++)
      oval(
        root,
        i % 2 ? berry : lamp,
        x + i * w * 0.2,
        y - h / 2 - 0.129,
        z + 0.351,
        0.052,
        0.058,
        0.055,
        6,
      );
  }
}

function balcony(root, x, y, z, width, trim) {
  box(root, trim, x, y, z + 0.479, width, 0.163, 1.027);
  box(root, frosting, x, y + 0.112, z + 0.489, width + 0.062, 0.083, 1.082);
  for (const s of sides)
    box(root, iron, x + s * (width / 2 - 0.05), y + 0.984, z + 0.483, 0.085, 0.088, 1.038);
  box(root, iron, x, y + 0.984, z + 0.968, width, 0.103, 0.116);
  box(root, frosting, x, y + 1.065, z + 0.968, width + 0.03, 0.078, 0.156);
  for (let i = 0; i <= 8; i++)
    box(root, iron, x + width * (i / 8 - 0.5), y + 0.52, z + 0.966, 0.05, 0.85, 0.06);
}

function entry(root, h, sign, z, trim, moving) {
  const color = h.tall ? 0x183945 : h.style % 2 ? 0x155346 : 0xa82027;
  const w = h.tall ? 2.45 : 1.873;
  box(root, trim, 0, 1.56, z, w + 0.374, 3.12, 0.347);
  box(root, iron, 0, 1.511, z + 0.191, w + 0.12, 2.984, 0.19);
  const frame = root;
  if (moving) {
    const hinge = group(moving, -w / 2, 0, z + 0.3);
    moving.userData.hinge = hinge;
    root = group(hinge, w / 2, 0, -z - 0.3);
    box(frame, lit[1], 0, 1.44, z + 0.265, w - 0.09, 2.76, 0.05);
  }
  box(root, color, 0, 1.49, z + 0.302, w, 2.916, 0.099);
  for (const s of sides) {
    box(root, h.tall ? lit[4] : 0x611923, s * w * 0.235, 1.84, z + 0.372, w * 0.39, 1.42, 0.071);
    box(root, color, s * w * 0.235, 0.551, z + 0.371, w * 0.385, 0.645, 0.054);
    box(root, trim, s * w * 0.235, 2.681, z + 0.39, w * 0.389, 0.195, 0.084);
    if (h.tall) box(root, gold, s * 0.114, 1.391, z + 0.447, 0.061, 0.58, 0.063);
  }
  if (!h.tall) {
    ring(root, 0x075532, 0, 1.85, z + 0.47, 0.398, 0.096);
    for (let i = 0; i < 8; i++)
      oval(
        root,
        i % 2 ? berry : gold,
        0.386 * Math.cos((i * PI) / 4),
        1.85 + 0.386 * Math.sin((i * PI) / 4),
        z + 0.548,
        0.054,
        0.054,
        0.054,
        6,
      );
    oval(root, gold, 0.672, 1.091, z + 0.487, 0.105, 0.105, 0.101, 8);
  }
  root = frame;
  for (let i = 0; i < 2; i++)
    box(
      root,
      i === 0 ? 0x677994 : 0xa3aec0,
      0,
      0.039 + 0.078 * i,
      z + 0.93 - 0.389 * i,
      w + 0.69,
      0.137,
      1.016,
    );
  const height = h.tall ? 3.391 : 3.27;
  if (h.type === 0 || h.type === 2) {
    gabled(root, 0, height, z + 0.554, 2.892, 1.22, 0.88, trim, iron);
    for (const side of sides) box(root, trim, side * 1.244, 1.596, z + 1.098, 0.152, 3.21, 0.181);
  } else {
    box(root, h.tall ? iron : trim, 0, height, z + 0.65, 3.67, 0.282, 1.64);
    box(root, frosting, 0, height + 0.186, z + 0.65, 3.765, 0.151, 1.682);
    for (let i = -5; i <= 5; i++)
      box(root, i % 2 ? 0x9c2730 : ivory, i * 0.31, height - 0.126, z + 1.49, 0.312, 0.249, 0.099);
  }
  const porch = h.type === 0 || h.type === 2;
  const plaque = porch ? -1.441 : -(w * 0.5 + 0.618);
  box(root, iron, plaque, 1.98, z + (porch ? 1.24 : 0.071), 1.051, 0.811, 0.23);
  sign(
    root,
    String(h.number),
    plaque,
    1.98,
    z + (porch ? 1.375 : 0.204),
    0.989,
    0.748,
    h.tall ? 'tower' : 'door',
  );
  box(root, iron, -plaque, 2.418, z + 0.132, 0.403, 0.724, 0.358);
  box(root, lamp, -plaque, 2.41, z + 0.254, 0.286, 0.527, 0.253);
  for (const side of sides) {
    const px = side * (w * 0.5 + 0.747);
    cylinder(root, 0x954231, px, 0.255, z + 0.72, 0.292, 0.222, 0.49, 8);
    cylinder(root, 0x115442, px, 0.896, z + 0.72, 0.028, 0.402, 1.18, 8);
    cylinder(root, frosting, px, 1.111, z + 0.72, 0.021, 0.281, 0.849, 8);
  }
}

export function facade(parent, h, sign, moving) {
  const rng = randomSource(h.id * 61337 + h.style * 19);
  const base = group(parent, h.x, 0, h.z);
  base.rotation.y = h.angle;
  base.userData.hid = h.id;
  const w = h.facade,
    d = h.deep,
    z = d / 2;
  const wall = walls[h.style],
    roof = roofs[h.style];
  const trim = h.type === 2 ? timber : h.type === 5 ? 0xb3c7cd : ivory;
  const levels = h.floors,
    step = 3.5,
    top = 4.14 + (levels - 1) * step;
  box(base, wall, 0, top / 2, 0, w, top, d);
  box(base, 0x627184, 0, 0.271, 0, w + 0.2, 0.523, d + 0.15);
  for (const s of sides) {
    for (const j of sides)
      box(base, trim, s * (w / 2 - 0.121), top * 0.5, j * (z - 0.022), 0.249, top, 0.255);
  }
  if (!h.tall)
    for (let i = 1; i < top / 0.41; i++)
      box(base, h.type === 2 ? 0x5c3425 : wall, 0, 0.41 * i, z + 0.002, w - 0.31, 0.032, 0.052);
  entry(base, h, sign, z, trim, moving);
  const rear = group(base, 0, 0, -z);
  rear.rotation.y = PI;
  box(rear, trim, 0, 1.566, 0.046, 2.022, 3.16, 0.192);
  box(rear, 0x0c564e, 0, 1.477, 0.171, 1.808, 2.959, 0.137);
  for (const s of sides) {
    box(rear, 0x15433d, s * 0.381, 0.738, 0.256, 0.632, 1.079, 0.089);
    box(rear, lit[3], s * 0.331, 2.119, 0.259, 0.563, 1.032, 0.08);
  }
  box(rear, iron, 0, 2.121, 0.304, 1.36, 0.075, 0.067);
  oval(rear, gold, 0.672, 1.421, 0.364, 0.099, 0.099, 0.111, 8);
  box(rear, timber, 0, 3.249, 0.327, 2.45, 0.196, 1.311);
  box(rear, frosting, 0, 3.393, 0.337, 2.54, 0.137, 1.364);
  box(rear, lamp, 0, 3.061, 0.541, 0.706, 0.16, 0.245);
  sign(rear, String(h.number), 0, 2.82, 0.264, 0.668, 0.426, 'door');
  // Two wooden hatch leaves set into a metal cellar frame.
  const hatch = group(base, -w * 0.335, 0.072, z + 1.622);
  box(hatch, iron, 0, 0, 0, 1.811, 0.076, 1.759);
  for (const s of sides) {
    box(hatch, timber, s * 0.419, 0.059, 0, 0.786, 0.063, 1.597);
    for (const j of sides) box(hatch, iron, s * 0.514, 0.106, j * 0.553, 0.657, 0.053, 0.113);
    box(hatch, gold, s * 0.174, 0.129, 0, 0.074, 0.078, 0.379);
  }
  for (let level = 0; level < levels; level++) {
    const y = level * step + 2.057;
    if (level > 0) {
      box(base, trim, 0, level * step + 0.383, 0, w + 0.148, 0.168, d + 0.17);
      box(base, roof, 0, level * step + 0.238, 0, w + 0.13, 0.132, d + 0.148);
    }
    for (const s of sides) {
      const wx = s * w * 0.342;
      windowFrame(
        base,
        rng,
        wx,
        y,
        z,
        Math.min(w * 0.18, 1.856),
        1.792,
        trim,
        level === 0 || h.type === 1,
        !h.tall && w > 8.7 ? (h.style % 2 ? 0x17374e : 0x9d232e) : 0,
      );
      if (
        level > 0 &&
        (h.type === 4 || h.type === 5) &&
        ((level + (s === 1 ? 1 : 0)) % 2 === 0 || h.type === 4)
      )
        balcony(base, wx, y - 1.315, z, 2.43, trim);
      // Side windows face the alleys. The back has one row on every floor.
      const side = group(base, (s * w) / 2, y, 0);
      side.rotation.y = (s * PI) / 2;
      for (const f of sides) {
        const sx = f * d * 0.23;
        box(side, trim, sx, 0, 0, 1.341, 1.792, 0.127);
        box(side, rng() < 0.42 ? lit[1] : 0x24466a, sx, 0.021, 0.071, 1.155, 1.578, 0.063);
        box(side, iron, sx, 0, 0.121, 0.077, 1.644, 0.05);
      }
      box(base, trim, s * w * 0.243, y, -z, 1.612, 1.782, 0.118);
      box(base, rng() < 0.53 ? lit[0] : 0x254663, s * w * 0.243, y, -z - 0.085, 1.393, 1.552, 0.092);
      box(base, iron, s * w * 0.243, y, -z - 0.146, 0.086, 1.598, 0.06);
    }
    if (level > 0) {
      windowFrame(base, rng, 0, y, z, 1.287, 1.872, trim, false);
      if (h.type === 1 || h.type === 3) balcony(base, 0, y - 1.283, z, 2.692, trim);
    }
  }
  if (h.type === 0 || h.type === 2) {
    const rise = h.type === 0 ? 2.51 : 3.354;
    gabled(base, 0, top, 0, w, d, rise, wall, roof);
    box(base, trim, 0, top, z, w, 0.254, 0.328);
    if (h.type === 2) {
      for (const s of sides) {
        const brace = box(base, timber, s * w * 0.232, top + 0.772, z + 0.068, w * 0.332, 0.174, 0.171);
        brace.rotation.z = -s * 0.446;
      }
      box(base, timber, 0, top + 1.52, z + 0.071, 0.21, 3.038, 0.18);
    }
    oval(base, trim, 0, top + 1.135, z + 0.07, 0.748, 0.747, 0.141, 14);
    oval(base, lit[3], 0, top + 1.135, z + 0.134, 0.558, 0.56, 0.143, 14);
    box(base, iron, 0, top + 1.135, z + 0.267, 0.087, 1.169, 0.067);
    box(base, iron, 0, top + 1.135, z + 0.267, 1.169, 0.087, 0.067);
  } else if (h.type === 1 || h.type === 3) {
    box(base, roof, 0, top + 0.73, 0, w, 1.47, d);
    box(base, frosting, 0, top + 1.591, 0, w + 0.39, 0.22, d + 0.33);
    for (const s of sides) {
      const slope = box(base, roof, 0, top + 0.719, s * z, w + 0.39, 1.979, 0.333);
      slope.rotation.x = -s * 0.393;
      gabled(base, s * w * 0.238, top + 1.107, z, 1.975, 1.137, 0.784, ivory, iron);
      box(base, trim, s * w * 0.238, top + 0.682, z + 0.352, 1.878, 1.21, 0.531);
      box(base, lamp, s * w * 0.238, top + 0.734, z + 0.64, 1.37, 0.798, 0.105);
      box(base, iron, s * w * 0.238, top + 0.734, z + 0.7, 0.089, 0.897, 0.079);
    }
  } else {
    for (let i = 0; i < 3; i++)
      box(
        base,
        i === 1 ? trim : roof,
        0,
        top - 0.08 + i * 0.197,
        0,
        w + 0.6 - i * 0.108,
        0.249,
        d + 0.52 - i * 0.09,
      );
    box(base, frosting, 0, top + 0.539, 0, w + 0.43, 0.252, d + 0.45);
    box(base, wall, 0.5, top + 1.2, -0.296, 3.794, 1.527, 3.593);
    box(base, frosting, 0.5, top + 2, -0.296, 4, 0.275, 3.94);
    if (h.type === 5) {
      for (const s of sides)
        box(base, trim, s * w * 0.201, (top + 4) * 0.5, z + 0.041, 0.236, top - 3.14, 0.332);
      cylinder(base, iron, 0.5, top + 3.22, 0, 0.061, 0.113, 2.974, 8);
      oval(base, berry, 0.5, top + 4.713, 0, 0.136, 0.136, 0.136, 7);
    }
  }
  if (!h.tall) {
    const size = h.narrow ? 0.86 : 1.64,
      H = h.type === 1 ? 10.656 : 7.803;
    const stack = group(base, -w * 0.291, H, -1.07);
    box(stack, 0x954436, 0, -1.628, 0, size + 0.24, 3.1, size + 0.24);
    for (let i = 0; i < 6; i++)
      box(stack, 0x753229, 0, -0.32 - i * 0.47, 0, size + 0.261, 0.042, size + 0.261);
    box(stack, 0x251b27, 0, -0.085, 0, size + 0.08, 0.127, size + 0.08);
    for (const side of sides) {
      box(stack, frosting, side * (size / 2 + 0.116), 0, 0, 0.232, 0.259, size + 0.46);
      box(stack, frosting, 0, 0, side * (size / 2 + 0.116), size, 0.259, 0.232);
    }
    if (h.narrow) {
      box(stack, timber, 1.19, -0.622, 0, 1.44, 0.242, 1.36);
      box(stack, frosting, 1.19, -0.484, 0, 1.44, 0.086, 1.36);
      for (const s of [-1, 1])
        box(stack, timber, 1.18, -1.192, s * 0.446, 1.629, 0.16, 0.178).rotation.z = 0.725;
    }
    box(stack, h.narrow ? berry : green, 0, -0.267, (size + 0.274) / 2, 0.423, 0.162, 0.036);
  }
  const y = h.tall ? 3.964 : 3.985;
  for (let i = -9; i <= 9; i++) {
    const x = (i * w) / 19;
    const ht = y - 0.305 * Math.sin((Math.PI * i) / 9) ** 2;
    box(base, 0x115340, x, ht, z + 0.207, w / 18, 0.123, 0.202);
    oval(
      base,
      [lamp, berry, green, lamp][(i + 10) % 4],
      x,
      ht - 0.092,
      z + 0.298,
      0.075,
      0.093,
      0.077,
      6,
    );
  }
}
