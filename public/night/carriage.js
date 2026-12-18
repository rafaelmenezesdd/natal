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

import { wagon } from './people.js';
import { turn } from './motion.js';
import { aboard } from './manifest.js';
const harness = paint(0x67271c, 'cloth'),
  white = paint(0xffedc1, 'cloth'),
  boots = paint(0x37221e, 'cloth');
function stag(parent, side) {
  const dark = side === 1,
    coat = paint(dark ? 0x80432c : 0xbb7542, 'cloth'),
    mane = paint(dark ? 0xb2693b : 0xe3a864, 'cloth');
  const g = group(parent, -4.82, 0, side * 1.13);
  g.rotation.y = -pi / 2;
  const trunk = group(g, 0, 1.05, 0),
    neck = group(trunk, 0, 0.07, 0.467),
    face = group(neck, 0, 0.658, 0.285);
  const body = group(trunk);
  oval(body, coat, 0, 0.021, 0, 0.383, 0.442, 0.887, 23);
  oval(body, mane, 0, 0.089, -0.462, 0.35, 0.35, 0.382, 19);
  oval(body, white, 0, -0.194, 0.057, 0.31, 0.24, 0.716);
  oval(body, coat, 0, 0.097, 0.542, 0.332, 0.38, 0.423);
  const tail = group(trunk, 0, 0.212, -0.701);
  oval(tail, white, 0, 0, -0.123, 0.123, 0.112, 0.233);
  oval(neck, mane, 0, 0.31, 0.131, 0.279, 0.531, 0.258, 19).rotation.x = 0.416;
  oval(neck, white, 0, 0.242, 0.323, 0.23, 0.424, 0.121).rotation.x = 0.236;
  for (let j = -3; j <= 3; j++)
    oval(neck, white, j * 0.056, 0.061 + Math.abs(j) * 0.035, 0.359, 0.072, 0.215, 0.067, 10).rotation.x =
      0.24;
  oval(face, coat, 0, 0.046, 0.02, 0.31, 0.325, 0.369, 23);
  oval(face, mane, 0, -0.023, 0.217, 0.238, 0.225, 0.365, 23);
  oval(face, white, 0, -0.088, 0.39, 0.233, 0.151, 0.243, 18);
  oval(face, dark ? boots : glowMat(0xe83423), 0, 0.019, 0.576, 0.129, 0.1, 0.111);
  if (!dark) glow(face, 0, 0.021, 0.646, 0.461, 0xff3824, 0.57);
  const blinking = [];
  for (const s of sides) {
    oval(face, coat, s * 0.304, 0.234, -0.058, 0.109, 0.236, 0.087).rotation.z = -s * 0.91;
    oval(face, 0xda9072, s * 0.317, 0.246, 0.007, 0.057, 0.153, 0.036).rotation.z = -s * 0.91;
    const eye = group(face, s * 0.201, 0.108, 0.245);
    blinking.push(eye);
    oval(eye, boots, 0, 0, 0, 0.06, 0.083, 0.048);
    oval(eye, white, s * 0.008, 0.028, 0.036, 0.018);
    oval(face, boots, s * 0.189, 0.217, 0.196, 0.079, 0.019, 0.026).rotation.z = -s * 0.27;
    const horn = group(face);
    const branch = (points, r) =>
      pipe(
        horn,
        0xcd9355,
        points.map(([x, y, z]) => [x * s, y, z]),
        r,
      );
    branch(
      [
        [0.12, 0.25, -0.08],
        [0.21, 0.47, -0.173],
        [0.399, 0.662, -0.249],
        [0.515, 0.882, -0.205],
        [0.516, 1.086, -0.091],
      ],
      0.045,
    );
    branch(
      [
        [0.242, 0.524, -0.192],
        [0.193, 0.724, -0.173],
        [0.239, 0.834, -0.05],
      ],
      0.031,
    );
    branch(
      [
        [0.453, 0.752, -0.22],
        [0.62, 0.871, -0.253],
        [0.704, 0.993, -0.203],
      ],
      0.032,
    );
    branch(
      [
        [0.39, 0.65, -0.235],
        [0.451, 0.801, -0.071],
        [0.437, 0.916, 0.018],
      ],
      0.029,
    );
    for (const [x, y, z] of [
      [0.516, 1.089, -0.091],
      [0.239, 0.834, -0.05],
      [0.704, 0.993, -0.203],
      [0.437, 0.916, 0.018],
    ])
      oval(horn, white, x * s, y, z, 0.034, 0.053, 0.033, 8);
    oval(horn, brass, 0.204 * s, 0.436, -0.164, 0.082, 0.039, 0.073);
    for (let j = -2; j <= 2; j++)
      oval(body, white, s * 0.321, 0.162, -0.38 + j * 0.069, 0.021, 0.023, 0.025, 8);
    pipe(
      body,
      harness,
      [
        [s * 0.331, 0.313, 0.372],
        [s * 0.387, 0.039, 0.458],
        [s * 0.325, -0.129, 0.648],
        [s * 0.262, -0.132, 0.828],
      ],
      0.056,
    );
    ring(body, brass, s * 0.351, -0.046, 0.561, 0.082, 0.021).rotation.y = pi / 2;
    box(body, holly, s * 0.283, 0.355, -0.117, 0.14, 0.189, 0.663, 0.067);
    box(body, brass, s * 0.345, 0.322, -0.118, 0.031, 0.041, 0.641);
  }
  box(body, harness, 0, 0.436, -0.101, 0.511, 0.131, 0.673, 0.061);
  const collar = ring(neck, wine, 0, 0.46, 0.182, 0.263, 0.061);
  collar.rotation.x = pi / 2 + 0.32;
  for (let j = -2; j <= 2; j++) {
    oval(neck, brass, j * 0.101, 0.31, 0.416 - 0.022 * j * j, 0.057);
    oval(neck, night, j * 0.101, 0.288, 0.46 - 0.022 * j * j, 0.014);
  }
  ring(face, harness, 0, -0.02, 0.367, 0.222, 0.022).scale.y = 0.836;
  const legs = [];
  for (const s of sides)
    for (const end of sides) {
      const arm = group(trunk, s * 0.188, -0.01, end * 0.502),
        knee = group(arm, 0, -0.523, 0);
      oval(arm, coat, 0, -0.181, 0, 0.135, 0.344, 0.165);
      cylinder(arm, coat, 0, -0.343, 0, 0.098, 0.075, 0.387, 10);
      oval(knee, mane, 0, 0, 0, 0.083, 0.107, 0.093, 10);
      cylinder(knee, mane, 0, -0.199, 0, 0.075, 0.047, 0.398, 12);
      cylinder(knee, white, 0, -0.37, 0, 0.072, 0.083, 0.156, 10);
      oval(knee, boots, 0, -0.451, 0.035, 0.089, 0.081, 0.138, 11);
      legs.push({ arm, knee, s, end });
    }
  freeze(body);
  return (t, motion) => {
    const a = t * 10.7 + side * 0.387;
    trunk.position.y = 1.075 + motion * (0.116 * Math.cos(a * 2) + 0.071) + Math.sin(t * 2.31) * 0.015;
    trunk.rotation.x = 0.061 * motion * Math.sin(a);
    neck.rotation.x = -0.07 + 0.13 * motion * Math.sin(a) + 0.06 * Math.sin(t * 1.56);
    face.rotation.y = 0.167 * Math.cos(t * 1.17 + side) * (0.92 - motion * 0.6);
    tail.rotation.x = 0.664 + 0.226 * Math.sin(t * 4.13);
    for (const eye of blinking)
      eye.scale.y = 1 - 0.954 * Math.exp(-Math.pow(((t % 3.41) - 0.229) / 0.05, 2));
    for (const { arm, knee, s, end } of legs) {
      const stride = a + (s < 0 ? 0.72 : 0) + (end < 0 ? pi : 0);
      arm.rotation.x = 0.072 * end + motion * (0.786 * Math.sin(stride) - 0.32 * end);
      knee.rotation.x = -0.122 * end + end * motion * (0.37 + 0.805 * Math.max(0, Math.cos(stride)));
    }
  };
}
export function carriage(scene) {
  const root = group(scene),
    rig = group(root),
    base = freeze(wagon(rig));
  const deer = sides.map((i) => stag(rig, i));
  const reins = group(rig);
  for (const s of sides) {
    for (const k of sides)
      pipe(
        reins,
        harness,
        [
          [-1.99, 1.44, 0.714 * s],
          [-2.748, 1.157, 0.859 * s + 0.14 * k],
          [-3.692, 1.008, 1.015 * s + 0.276 * k],
          [-5.315, 1.076, 1.13 * s + 0.344 * k],
        ],
        0.025,
      );
    for (let j = 0; j < 8; j++)
      oval(
        reins,
        brass,
        -2.36 - j * 0.29,
        1.257 - 0.23 * Math.sin(j * 0.327),
        s * (0.986 + j * 0.048),
        0.043,
      );
    box(reins, brass, -1.64, 1.354, s * 0.267, 0.087, 0.31, 0.059);
  }
  freeze(reins);
  const cover = group(root);
  const cloth = paint(0x8aafae, 'cloth');
  box(cover, 0x577672, 0, 1.03, 0, 5.574, 1.946, 2.645, 0.38);
  box(cover, cloth, -0.34, 1.482, 0, 4.909, 1.232, 2.299, 0.42);
  for (let i = -6; i <= 6; i++)
    for (const s of sides) {
      oval(cover, cloth, i * 0.411, 0.917, 1.241 * s, 0.232, 1.051, 0.113, 9).rotation.z =
        Math.sin(i) * 0.069;
      if (i % 3 === 0)
        pipe(
          cover,
          walnut,
          [
            [i * 0.409, 0.092, 1.42 * s],
            [i * 0.409, 1.61, 1.348 * s],
            [i * 0.41, 2.008, 0.9 * s],
            [i * 0.41, 2.108, 0],
          ],
          0.029,
        );
    }
  for (let j = 0; j < 14; j++)
    oval(
      cover,
      snow,
      Math.sin(j * 1.54) * 1.951,
      2.066,
      Math.cos(j * 2.73) * 0.71,
      0.633,
      0.116,
      0.478,
      10,
    );
  freeze(cover);
  const shade = pool(scene, 0, 0.049, 0, 10.9, 4.743, 0.74),
    line = group(scene);
  cylinder(line, oak, 0, 0, 0, 0.059, 0.059, 1, 10);
  const dust = new T.BufferGeometry(),
    dots = new Float32Array(174 * 3);
  dust.setAttribute('position', new T.BufferAttribute(dots, 3));
  const sparks = new T.Points(
    dust,
    new T.PointsMaterial({
      size: 0.064,
      color: 0xffd580,
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  );
  rig.add(sparks);
  sparks.frustumCulled = false;
  let power = 0,
    initialized = false;
  return (s, p, pose, cam, t, dt, orbit, tilt) => {
    const v = s.sled,
      riding = aboard(p),
      landing = v.descent,
      launch = s.launch > 0;
    const ground = v.mode !== 'tow' && !v.air;
    power = T.MathUtils.damp(power, ground ? 0 : 1, 7, dt);
    const k = initialized ? 1 - Math.exp(-dt * 24) : 1;
    initialized = true;
    root.position.lerp(new T.Vector3(v.x, v.y + 0.052 + 0.123 * power * Math.sin(3.1 * t), v.z), k);
    root.rotation.y = turn(root.rotation.y, -pi / 2 - v.yaw, k);
    root.rotation.x = power * v.lean;
    root.rotation.z = -power * 0.109 * Math.sin(t * 2.196) - clamp((v.vy || 0) * 0.016, -0.17, 0.17);
    cover.visible = !!v.cover;
    rig.visible = !v.cover;
    shade.visible = ground && v.y < 1;
    shade.position.set(v.x, Math.max(0.061, v.y + 0.061), v.z);
    shade.rotation.y = root.rotation.y;
    sparks.visible = power > 0.11;
    if (sparks.visible) {
      for (let j = 0; j < 174; j++) {
        const u = (j / 174 + t * 0.77) % 1;
        dots[j * 3] = 1.69 + u * 12;
        dots[j * 3 + 1] = 0.229 - u * 0.394 + Math.sin(j * 9) * u * 0.707;
        dots[j * 3 + 2] = (j % 2 ? 1 : -1) * (0.856 + u * Math.cos(j * 3));
      }
      dust.attributes.position.needsUpdate = true;
    }
    line.visible = !!v.hook && ground;
    if (line.visible) {
      const from = new T.Vector3(v.hook.x, 0.043, v.hook.z),
        dir = new T.Vector3(v.x, v.y + 0.11, v.z).sub(from);
      line.position.copy(from).addScaledVector(dir, 0.5);
      line.scale.y = dir.length();
      line.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
    }
    deer.forEach((fn) => fn(t, power));
    for (const q of s.players)
      if (aboard(q)) {
        const seat = q.seat,
          ride = seat > 1;
        pose(
          q.role,
          q,
          root,
          t,
          dt,
          s,
          ride
            ? [-4.781, 1.141 + 0.09 * Math.cos(21.4 * t) * power, seat === 2 ? -1.13 : 1.13]
            : [seat === 0 ? -1.169 : 0.12, 0.896, 0.086],
          -pi / 2,
          'fly',
        );
      }
    if (!riding) return;
    const a = v.yaw + orbit + (launch ? -0.85 * (1 - smooth(s.launch / 2.5)) : 0);
    const rise = clamp(0.425 + (v.air ? 0.166 : 0) - tilt, 0.16, 1.19),
      far = cam.aspect < 1 ? 13 : 9.6;
    const eye = root.position,
      sa = Math.sin(a),
      ca = Math.cos(a);
    const reach =
      s.phase === 'lobby' && eye.y < 5
        ? Math.min(far, 5.08 / Math.max(0.18, Math.abs(ca) * Math.cos(rise)))
        : far;
    cam.position.set(
      eye.x - sa * reach * Math.cos(rise),
      eye.y + 1.06 + Math.sin(rise) * reach,
      eye.z + ca * reach * Math.cos(rise),
    );
    cam.lookAt(eye.x + Math.sin(v.yaw) * 2.06, eye.y + 0.926, eye.z - Math.cos(v.yaw) * 2.06);
  };
}
