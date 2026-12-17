import {
  T,
  PI,
  box,
  group,
  oval,
  star,
  ring,
  cylinder,
  material,
  put,
  halo,
  batch,
  red,
  gold,
  pine,
  fur,
  wood,
  plank,
  dark,
  lamp,
} from './shapes.js';
import { parcel } from './props.js';

function door(scene, x, blue) {
  const g = group(scene, x, 0, -4.404);
  const w = blue ? 1.61 : 2.04;
  box(g, wood, 0, 1.67, -0.186, w + 0.19, 3.47, 0.18, 0.07);
  box(g, blue ? 0xf3ae58 : 0x214369, 0, 1.61, -0.081, w, 3.26, 0.04);
  const hinge = group(g, w / 2, 0, 0.02);
  const leaf = group(hinge, -w / 2, 0, 0);
  box(leaf, blue ? 0x215276 : red, 0, 1.62, 0, w, 3.26, 0.16, 0.06);
  box(leaf, blue ? 0x446897 : 0xa51e26, 0, 0.67, 0.09, w * 0.72, 0.85, 0.062, 0.028);
  oval(leaf, gold, -w * 0.35, 1.377, 0.185, 0.113);
  if (!blue) ring(leaf, pine, 0, 2.27, 0.146, 0.46, 0.108);
  star(leaf, gold, 0, 2.27, 0.185, blue ? 0.416 : 0.226);
  if (blue) for (const side of [-1, 1]) star(leaf, fur, 0.454 * side, 2.27 + 0.31 * side, 0.134, 0.094);
  return (amount) => (hinge.rotation.y = amount * 1.43);
}
function resident(scene, style, kid) {
  const body = group(scene);
  const tone = [0xe9976b, 0x9a5839, 0xf3b989, 0xbb7049][style];
  const hair = [0x502d29, 0x25151a, 0x83482e, 0x442128][style];
  const robe = kid ? 0x35a892 : 0x8b4056;
  const chest = group(body, 0, 0.76, 0);
  oval(chest, robe, 0, 0.249, 0, 0.417, 0.574, 0.31);
  cylinder(chest, 0x602d49, 0, 0.082, 0, 0.381, 0.405, 0.134, 12);
  const head = group(chest, 0, 0.972, 0);
  oval(head, tone, 0, 0, 0, 0.43, 0.43, 0.431);
  oval(head, hair, 0, 0.188, -0.096, 0.474, 0.388, 0.426);
  oval(head, hair, -0.21, 0.294, 0.237, 0.26, 0.145, 0.164).rotation.z = 0.38;
  oval(head, tone, 0, -0.044, 0.425, 0.091);
  oval(head, 0x42202a, 0, -0.15, 0.399, 0.092, 0.06, 0.031);
  const legs = [],
    eyes = [],
    arms = [];
  for (const s of [-1, 1]) {
    eyes.push(oval(head, dark, s * 0.153, 0.043, 0.399, 0.054, 0.071, 0.031));
    oval(head, hair, s * 0.153, 0.18, 0.373, 0.107, 0.022, 0.032).rotation.z = -s * 0.24;
    oval(head, tone, s * 0.419, 0, 0, 0.092);
    const leg = group(body, s * 0.18, 0.689, 0);
    legs.push(leg);
    oval(leg, 0x454677, 0, -0.24, 0, 0.155, 0.36, 0.159);
    oval(leg, robe, 0, -0.566, 0.063, 0.19, 0.131, 0.271);
    const arm = group(chest, s * 0.354, 0.549, 0);
    arms.push(arm);
    oval(arm, robe, s * 0.06, -0.271, 0, 0.148, 0.364, 0.16);
    oval(arm, tone, s * 0.11, -0.587, 0.014, 0.132);
  }
  if (kid) body.scale.setScalar(0.79);
  const light = put(scene, new T.PointLight(0xffce7e, 0, 13), 0.72, 4.32, -1.05);
  const shape = new T.BufferGeometry(),
    v = new Float32Array(3 * 3 * 48);
  const attr = new T.BufferAttribute(v, 3);
  shape.setAttribute('position', attr);
  const cone = new T.Mesh(
    shape,
    new T.MeshBasicMaterial({
      color: 0xffcf5f,
      transparent: true,
      opacity: 0.29,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  );
  cone.frustumCulled = false;
  scene.add(cone);
  return (game, t, dt) => {
    const w = game.resident,
      a = game.signal;
    const on = !!a?.awake;
    light.intensity = T.MathUtils.damp(light.intensity, on ? 56 : 0, 14, dt);
    body.visible = kid || !!w;
    cone.visible = !!w?.seeing;
    if (!body.visible) return;
    const awake = kid ? Math.min(1, (a?.child || 0) * 1.34) : 1;
    body.position.set(w?.x ?? -3.26, kid ? 0.86 : 0, w?.z ?? -3.19);
    body.rotation.y = w?.yaw ?? 0;
    if (kid) {
      body.position.z += 0.87;
      body.rotation.y *= awake;
      chest.rotation.x = -1.49 * (1 - awake);
      body.position.y = 0.68 - 0.02 * awake;
    }
    const gait = Math.sin(t * 7.62);
    head.rotation.z = 0.059 * Math.sin(t * 2.6);
    for (let i = 0; i < 2; i++) {
      eyes[i].scale.y = 0.011 + 0.06 * awake;
      legs[i].rotation.x = kid ? -0.91 : gait * (i ? 0.51 : -0.51);
      arms[i].rotation.x = -0.83 + (i ? 0.27 : -0.27) * gait;
    }
    if (!cone.visible) return;
    cone.material.color.setHex(game.exposure > 0.01 ? 0xff5242 : 0xffcf5f);
    const points = [];
    for (let i = 0; i <= 48; i++) {
      const theta = w.yaw + (i / 48 - 0.5) * 2;
      const dx = Math.sin(theta),
        dz = Math.cos(theta);
      let d = 0.12;
      for (; d < w.range * (game.crouch ? 0.7 : 1); d += 0.13) {
        const x = w.x + d * dx,
          z = w.z + d * dz;
        if (
          Math.abs(x) > 5.9 ||
          z > 4 ||
          z < -4.49 ||
          game.room.blocks.some(
            ([bx, bz, sx, sz]) =>
              (Math.abs(w.x - bx) > sx || Math.abs(w.z - bz) > sz) &&
              Math.abs(x - bx) <= sx &&
              Math.abs(z - bz) <= sz,
          )
        )
          break;
      }
      points.push([w.x + d * dx, 0.083, w.z + d * dz]);
    }
    for (let i = 0; i < 48; i++) v.set([w.x, 0.083, w.z, ...points[i], ...points[i + 1]], i * 9);
    attr.needsUpdate = true;
  };
}
export function decorate(scene, style, bed = false) {
  const main = door(scene, 2.6, false),
    blue = bed ? null : door(scene, 0.15, true);
  const npc = resident(scene, style, bed);
  const left = parcel(scene, red);
  left.scale.setScalar(0.92);
  const mark = star(scene, lamp, 0, 1, 0, 0.247);
  return (dt, t, alert, player, camera, noise, game) => {
    if (!game) return;
    const push = game.push?.amount || 0;
    const unlatched = !bed && game.opened.has(game.home.id);
    main(Math.max(unlatched ? 0.34 : 0, game.push?.kind === 'bedDoor' ? 0 : push));
    blue?.(game.push?.kind === 'bedDoor' ? push : game.signal?.awake > 0 ? 0.84 : 0);
    npc(game, t, dt);
    const [x, z] = game.room.tree;
    mark.visible = game.task.kind === 'deliver';
    mark.position.set(x, 1.2 + 0.148 * Math.sin(t * 3), z + (bed ? 0 : 1.2));
    mark.rotation.y = t * 2;
    left.visible =
      !bed &&
      game.gifts.some(
        (g) =>
          g.treeDone &&
          game.destinations[g.id].id === game.home.id &&
          game.destinations[g.id].unit === game.unit,
      );
    left.position.set(x, 0.344, z + 1.031);
  };
}
export function nursery(plan, style, lighting) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x181731);
  lighting(scene, true);
  const room = group(scene),
    blue = [0x354876, 0x3e686e, 0x574579, 0x376080][style];
  for (let j = 0; j < 20; j++) box(room, plank, 0, -0.11, -4.75 + j * 0.5, 12, 0.22, 0.495, 0.015);
  box(room, blue, 0, 2.97, -4.94, 12.2, 6, 0.342);
  for (const s of [-1, 1]) {
    box(room, blue, s * 6, 3, 0, 0.21, 6, 10);
    box(room, wood, s * 5.91, 0.25, 0, 0.234, 0.5, 10);
  }
  box(room, wood, 0, 0.25, -4.74, 12, 0.47, 0.257);
  for (let i = 0; i < 25; i++)
    star(
      room,
      i % 3 ? gold : fur,
      5.57 * Math.sin(i * 2.73),
      3.85 + 1.34 * Math.cos(i * 3.41),
      -4.734,
      0.059 + (i % 3) * 0.044,
    );
  const bed = group(room, -3.23, 0, -1.71);
  box(bed, wood, 0, 0.428, 0, 2.43, 0.749, 4.45, 0.162);
  box(bed, wood, 0, 1.066, -2.09, 2.54, 2.104, 0.309, 0.116);
  box(bed, fur, 0, 0.86, 0, 2.36, 0.439, 4.21, 0.134);
  oval(bed, fur, 0, 1.15, -1.38, 0.929, 0.21, 0.553);
  box(bed, 0x2c8391, 0, 1.146, 0.653, 2.44, 0.379, 2.953, 0.18);
  for (let i = 0; i < 6; i++)
    box(bed, i % 2 ? 0xffac60 : 0xf8db9a, 0, 1.34, -0.616 + i * 0.458, 2.324, 0.027, 0.153);
  box(bed, wood, 0, 0.808, 2.104, 2.49, 1.233, 0.181, 0.066);
  for (const s of [-1, 1]) oval(bed, gold, s * 1.102, 1.478, 2.093, 0.139);
  const table = group(room, 0.16, 0, -3.97);
  box(table, wood, 0, 0.638, 0, 2.09, 1.27, 1.47, 0.111);
  for (let i = 0; i < 2; i++) {
    box(table, pine, 0, 0.34 + i * 0.55, 0.752, 1.91, 0.464, 0.08, 0.04);
    oval(table, gold, 0, 0.34 + i * 0.55, 0.819, 0.088);
  }
  cylinder(table, gold, 0, 1.613, 0, 0.07, 0.17, 0.716);
  cylinder(table, lamp, 0, 2.164, 0, 0.337, 0.582, 0.664);
  halo(table, 0, 2.131, 0.15, 3.16, 0.63);
  put(scene, new T.PointLight(0xff9952, 9, 6), 0.19, 2.36, -3.42);
  cylinder(room, 0xb84654, -0.42, 0.018, 1.233, 2.564, 2.564, 0.03, 42);
  ring(room, fur, -0.42, 0.046, 1.233, 2.299, 0.04).rotation.x = PI / 2;
  box(room, 0x417d84, 0.1, 0.45, 1.63, 2.22, 0.86, 1.149, 0.084);
  box(room, red, 0.1, 0.987, 1.63, 2.32, 0.26, 1.19, 0.076);
  star(room, gold, 0.1, 0.51, 2.224, 0.251);
  for (let k = 0; k < 4; k++) {
    box(room, wood, 4.97, 0.25 + k, 1.3, 1.36, 0.172, 3.52);
    for (let i = 0; i < 8; i++)
      box(
        room,
        [red, pine, gold, 0x7a6095][(i + k) % 4],
        4.94,
        0.667 + k,
        0.009 + i * 0.364,
        0.83,
        0.684,
        0.294,
        0.022,
      );
  }
  const bear = group(room, 3.49, 0, 1.225);
  const honey = 0xc7824b;
  oval(bear, honey, 0, 0.56, 0, 0.49, 0.604, 0.429);
  oval(bear, honey, 0, 1.265, 0, 0.603, 0.524, 0.52);
  for (const s of [-1, 1]) {
    oval(bear, honey, s * 0.438, 1.653, 0, 0.213);
    oval(bear, honey, s * 0.416, 0.263, 0.266, 0.267);
    oval(bear, dark, s * 0.188, 1.352, 0.485, 0.049);
  }
  oval(bear, fur, 0, 1.136, 0.468, 0.231, 0.169, 0.132);
  oval(bear, dark, 0, 1.193, 0.594, 0.074);
  batch(room);
  return { scene, ...plan, update: decorate(scene, style, true) };
}
