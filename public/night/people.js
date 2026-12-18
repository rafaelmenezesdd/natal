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
import { makeActor } from '../game/crew.js';
import { parcel, sleigh } from '../game/props.js';
import { smooth, clamp, dist } from './plan.js';
import { sculpt } from '../game/shapes.js';
import { turn } from './motion.js';
const leather = paint(0x572c20, 'cloth'),
  fur = paint(0xffefd7, 'cloth');
export function performer(type) {
  const a = makeActor(type),
    m = a.model;
  const spine = m.getObjectByName('spine'),
    head = m.getObjectByName('head');
  const details = group(spine),
    hat = group(head);
  const jacket = [wine, holly, paint(0xba6d3a, 'cloth'), cream][type];
  if (!type) {
    for (let i = -7; i <= 7; i++) {
      const x = i * 0.054;
      oval(
        hat,
        fur,
        x,
        -0.407 + x * x * 0.84,
        0.479 - x * x * 1.246,
        0.064,
        0.096 + 0.043 * Math.cos(4 * i),
        0.074,
        12,
      ).rotation.z = -x * 1.92;
    }
    for (let j = 0; j < 2; j++) {
      const line = ring(details, brass, 0, 0.094 + 0.113 * j, 0, 0.634 - 0.024 * j, 0.007);
      line.rotation.x = pi / 2;
      line.scale.y = 0.884;
    }
  }
  for (const s of sides) {
    if (type < 3) {
      const strap = group(details, s * 0.286, 0.337, -0.396);
      box(strap, leather, 0, 0, 0, 0.092, 0.468, 0.076, 0.019).rotation.z = -s * 0.324;
      box(strap, brass, 0, 0.018, -0.047, 0.114, 0.094, 0.029);
    }
    if (type === 1) {
      for (let j = 0; j < 3; j++)
        oval(hat, 0x9f6549, s * (0.185 + j * 0.042), -0.067 - 0.019 * (j % 2), 0.365 - j * 0.021, 0.013);
      ring(hat, brass, s * 0.507, 0.036, 0.029, 0.062, 0.012);
      box(details, tartan, s * 0.39, 0.144, 0.44, 0.248, 0.216, 0.168, 0.044);
    }
    if (type === 2) {
      const hoof = group(details, s * 0.264, 0.273, 0.451);
      const strap = ring(hoof, brass, 0, 0, 0, 0.068, 0.011);
      oval(hoof, brass, 0, -0.062, 0.005, 0.067);
    }
    const cuff = group(m.getObjectByName('elbow' + s), 0, -0.17, 0);
    cylinder(cuff, brass, 0, 0.043, 0, 0.153, 0.159, 0.023);
    for (let i = 0; i < 9; i++)
      oval(
        cuff,
        fur,
        Math.sin((i * TAU) / 9) * 0.132,
        -0.046,
        Math.cos((i * TAU) / 9) * 0.132,
        0.043,
        0.056,
        0.045,
        8,
      );
    freeze(cuff);
  }
  if (type === 3) {
    for (let i = -3; i < 4; i++) box(details, cream, -0.314 + i * 0.028, 0.162, 0.54, 0.014, 0.096, 0.018);
    const hatBand = m.getObjectByName('topHat');
    if (hatBand) {
      oval(hatBand, holly, 0.217, 0.132, 0.246, 0.117, 0.056, 0.043);
      oval(hatBand, wine, 0.154, 0.12, 0.304, 0.061);
    }
  } else {
    box(details, leather, -0.014, 0.072, -0.53, 0.643, 0.451, 0.243, 0.07);
    box(details, jacket, -0.014, 0.127, -0.659, 0.651, 0.193, 0.064, 0.025);
    oval(details, brass, 0, 0.061, -0.703, 0.051);
  }
  for (let j = 0; j < 18; j++) {
    const t = (j / 18) * TAU;
    if (type !== 3)
      oval(details, fur, 0.573 * Math.sin(t), -0.105, 0.482 * Math.cos(t), 0.083, 0.064, 0.074, 9);
  }
  freeze(details);
  freeze(hat);
  const original = a.animate;
  const pelvis = m.getObjectByName('pelvis');
  const joints = sides.map((s) => {
    const [hip, knee, arm, elbow] = ['hip', 'knee', 'shoulder', 'elbow'].map((n) =>
      m.getObjectByName(n + s),
    );
    const details = group(knee);
    for (let k = 0; k < 4; k++) {
      const lace = box(details, brass, 0.135 * s, -0.143 - k * 0.037, 0.123, 0.035, 0.014, 0.042, 0.005);
      lace.rotation.y = s * 0.3;
    }
    box(details, leather, 0.141 * s, -0.142, 0.003, 0.043, 0.159, 0.164, 0.015);
    box(details, brass, 0.171 * s, -0.125, 0.024, 0.031, 0.071, 0.081, 0.008);
    for (let j = 0; j < 3; j++)
      oval(elbow, leather, s * 0.083, -0.359 + j * 0.039, 0.024, 0.056, 0.032, 0.085, 10);
    return { s, hip, knee, arm, elbow };
  });
  let run = 0,
    chestBounce = 0,
    brace = 0;
  let sway = 0,
    step = 0;
  a.animate = (t, dt, v) => {
    const s = v.velocity || 0;
    sway = T.MathUtils.damp(sway, s * 0.19, 7, dt);
    step += dt * (s * 2.4 + 0.41);
    original(t, dt, { velocity: 0, turn: 0, vy: 0, grounded: true, ...v });
    // Blend gait and shoulder timing continuously with travel speed.
    run = T.MathUtils.damp(
      run,
      v.grounded && !v.crouch && !v.seated ? clamp((s - 3.96) / 2.65) : 0,
      10,
      dt,
    );
    brace = T.MathUtils.damp(brace, v.carrying ? 1 : 0, 14, dt);
    chestBounce = T.MathUtils.damp(chestBounce, Math.cos(step * 2 - 0.45) * run * 0.058, 17, dt);
    pelvis.position.y += chestBounce + run * 0.037;
    spine.rotation.x += 0.137 * run;
    spine.rotation.y += 0.136 * run * Math.sin(step + 0.54);
    spine.rotation.z += run * 0.067 * Math.cos(step);
    head.rotation.x -= run * 0.113;
    for (const { s: side, hip, knee, arm, elbow } of joints) {
      const cycle = step + (side < 0 ? pi : 0),
        front = Math.sin(cycle),
        kick = Math.max(0, -Math.cos(cycle + 0.46));
      hip.rotation.x = T.MathUtils.lerp(hip.rotation.x, -0.912 * front - 0.387 * kick - 0.073, run);
      knee.rotation.x = T.MathUtils.lerp(knee.rotation.x, 0.224 + 1.22 * kick, run);
      if (!v.roof && !v.push && !v.wave) {
        arm.rotation.x = T.MathUtils.lerp(arm.rotation.x, 0.949 * front + 0.31, run * (1 - brace * 0.8));
        elbow.rotation.x -= run * (0.591 + 0.26 * front);
        if (v.tool && ['pick', 'ball', 'tarp', 'rope'].includes(v.tool) && side === -1) {
          arm.rotation.x *= 0.34;
          arm.rotation.z -= 0.22;
        }
      }
      if (v.window) {
        const u = v.window,
          over = Math.sin(pi * u),
          k = Math.sin(pi * clamp(u * 1.31 - (side > 0 ? 0.0 : 0.27)));
        hip.rotation.x -= 1.07 * k;
        knee.rotation.x += 0.823 * k;
        arm.rotation.x = -0.871 - 0.591 * over;
        arm.rotation.z = side * 0.381;
      }
      if (v.climb) {
        arm.rotation.x = -2.29 + Math.sin(t * 7) * side * 0.47;
        hip.rotation.x = -0.451 + Math.cos(t * 7) * side * 0.439;
        knee.rotation.x = 0.733;
      }
    }
    if (v.window) {
      spine.rotation.x += 0.36 * Math.sin(v.window * pi);
      spine.rotation.z += 0.218 * Math.sin(v.window * TAU);
    }
    if (v.seated) {
      for (const side of sides) {
        m.getObjectByName('hip' + side).rotation.x = v.mount ? -0.794 : -1.24;
        m.getObjectByName('hip' + side).rotation.z = side * (v.mount ? 0.62 : 0.148);
        m.getObjectByName('knee' + side).rotation.x = 1.16;
        m.getObjectByName('shoulder' + side).rotation.x = -1.083 + 0.062 * Math.sin(t * 2 + side);
      }
    }
    spine.rotation.x += Math.cos(t * 2.1 + type) * 0.018;
    spine.rotation.z += Math.sin(step) * Math.min(0.072, sway * 0.054);
    head.rotation.y += Math.sin(t * 0.76 + type) * 0.164;
    head.rotation.z = 0.035 * Math.sin(t * 1.41 + type) - 0.14 * spine.rotation.z;
    if (v.idle)
      for (const side of sides) {
        m.getObjectByName('shoulder' + side).rotation.x -=
          0.136 + 0.129 * Math.cos(side + t * 1.63 + type);
      }
  };
  return a;
}
const tartan = paint(0x934332, 'wool');
export function person(scene, kid, style) {
  const root = group(scene),
    body = group(root),
    chest = group(body, 0, 0.917, 0),
    head = group(chest, 0, 0.944, 0);
  const pajamas = paint(kid ? [0x296769, 0xa84049, 0x375383, 0x674279][style % 4] : 0x593852, 'wool'),
    skin = [0xe19663, 0xd09673, 0xa86143, 0xfdc28f][style % 4],
    hair = [0x3c2424, 0x56291b, 0x2b1b1e, 0x914224][style % 4];
  body.scale.setScalar(kid ? 0.687 + (style % 3) * 0.018 : 0.918);
  if (kid) head.scale.setScalar(1.107);
  const cap = group(head);
  const accents = group(chest);
  for (const side of sides) {
    const collar = oval(accents, cream, side * 0.128, 0.659, 0.166, 0.114, 0.099, 0.051, 12);
    collar.rotation.z = -side * 0.37;
    pipe(
      accents,
      cream,
      [
        [side * 0.27, 0.06, 0.171],
        [side * 0.214, 0.217, 0.201],
        [side * 0.231, 0.466, 0.187],
        [side * 0.244, 0.568, 0.152],
      ],
      0.012,
    );
    oval(cap, 0xc37257, side * 0.336, 0.063, 0.04, 0.038, 0.056, 0.036, 10);
    for (let j = 0; j < 3; j++)
      oval(
        cap,
        0x965641,
        side * (0.092 + j * 0.046),
        -0.005 + 0.017 * (j % 2),
        0.331 - 0.012 * j,
        0.008,
        0.009,
        0.01,
        8,
      );
    if (kid && style % 3 === 1) {
      oval(cap, hair, side * 0.32, 0.201, -0.109, 0.166, 0.213, 0.159);
      ring(cap, brass, side * 0.31, 0.28, 0.012, 0.096, 0.019);
    }
  }
  if (kid && style % 3 === 2) {
    cylinder(cap, pajamas, 0, 0.416, -0.02, 0.188, 0.372, 0.25, 17);
    cylinder(cap, cream, 0, 0.316, 0, 0.363, 0.378, 0.107, 20);
    oval(cap, pajamas, 0.115, 0.557, -0.058, 0.23, 0.156, 0.259);
    oval(cap, cream, 0.327, 0.564, -0.097, 0.126);
  }
  box(accents, cream, 0, 0.311, 0.253, 0.032, 0.61, 0.018);
  if (kid) star(accents, brass, -0.169, 0.43, 0.222, 0.069);
  for (let i = 0; i < 7; i++) {
    const a = i * 0.612 - 0.143;
    oval(
      cap,
      hair,
      0.283 * Math.cos(a),
      0.32 + 0.102 * Math.sin(a),
      0.229 * Math.sin(a),
      0.108,
      0.172,
      0.126,
      11,
    ).rotation.z = 0.3 * Math.cos(a);
  }
  freeze(accents);
  freeze(cap);
  sculpt(chest, pajamas, [
    [-0.142, 0.368, 0.278],
    [0.022, 0.36, 0.268],
    [0.186, 0.31, 0.226],
    [0.511, 0.36, 0.256],
    [0.68, 0.292, 0.227],
    [0.728, 0.132, 0.129],
  ]);
  cylinder(chest, cream, 0, 0.664, 0, 0.189, 0.294, 0.109);
  for (let j = 0; j < 4; j++) oval(chest, brass, 0, 0.12 + j * 0.145, 0.243, 0.023);
  oval(head, skin, 0, 0.068, 0, 0.338, 0.417, 0.343, 24);
  oval(head, hair, 0, 0.24, -0.086, 0.37, 0.367, 0.346, 22);
  for (let j = -4; j <= 4; j++)
    oval(
      head,
      hair,
      j * 0.068,
      0.381 - 0.01 * j * j,
      0.194 - 0.007 * j * j,
      0.09,
      0.141,
      0.111,
    ).rotation.z = -0.38;
  const eyes = [],
    legs = [],
    arms = [];
  for (const side of sides) {
    const s = side;
    oval(head, skin, s * 0.333, 0.068, 0, 0.064, 0.094, 0.057);
    oval(head, 0xe28b6e, s * 0.174, 0.003, 0.278, 0.072, 0.041, 0.025);
    const eye = group(head, s * 0.131, 0.124, 0.316);
    oval(eye, 0xffefde, 0, 0, 0, 0.054, 0.06, 0.023, 12);
    oval(eye, style % 2 ? 0x45312d : 0x284154, 0, 0, 0.015, 0.043, 0.057, 0.024, 12);
    oval(eye, 0x1a1618, 0, 0.002, 0.029, 0.027, 0.041, 0.016, 12);
    oval(eye, cream, -0.012, 0.023, 0.041, 0.01);
    eyes.push(eye);
    oval(head, hair, s * 0.127, 0.216, 0.306, 0.079, 0.018, 0.019).rotation.z = s * 0.118;
    const leg = group(body, s * 0.166, 0.864, 0);
    legs.push(leg);
    oval(leg, pajamas, 0, -0.351, 0, 0.139, 0.459, 0.138);
    oval(leg, walnut, 0, -0.763, 0.069, 0.148, 0.107, 0.24);
    oval(leg, cream, 0, -0.7, 0.11, 0.144, 0.074, 0.108);
    const arm = group(chest, s * 0.321, 0.546, 0);
    arms.push(arm);
    oval(arm, pajamas, s * 0.083, -0.344, 0, 0.121, 0.449, 0.139).rotation.z = s * 0.167;
    oval(arm, skin, s * 0.15, -0.752, 0, 0.112, 0.133, 0.116);
    cylinder(arm, cream, s * 0.138, -0.632, 0, 0.115, 0.112, 0.093);
    if (!kid) oval(head, hair, s * 0.283, 0.208, 0.081, 0.096, 0.173, 0.132);
  }
  oval(head, skin, 0, 0.047, 0.349, 0.069, 0.062, 0.078);
  oval(head, 0x6c322e, 0, -0.072, 0.326, 0.063, 0.018, 0.022);
  const shadow = pool(scene, 0, 0.05, 0, 1.81, 1.1);
  return (n, t, dt) => {
    root.position.set(n.x, n.y + (1 - n.stand) * (kid ? 0.683 : 0.497), n.z);
    root.rotation.y = n.angle * n.rise;
    const phase = t * (kid ? 9 : 6) + style * 0.57;
    body.position.y =
      0.017 * Math.sin(t * 2.07 + style) * (1 - n.stand) +
      0.041 * (n.motion || 0) * Math.abs(Math.sin(phase));
    body.rotation.y = 0.059 * (n.motion || 0) * Math.sin(phase);
    chest.rotation.z = 0.056 * Math.sin(phase) * n.stand * (n.motion || 0);
    if (!n.stand) body.rotation.z = 0.06 * Math.sin(t * 0.75 + style) * (1 - n.rise);
    else body.rotation.z = 0;
    const run = n.motion || 0;
    chest.rotation.x = -1.48 * (1 - n.rise) + 0.13 * n.stand + 0.024 * Math.sin(t * 2.021);
    head.rotation.x = -0.186 * (1 - n.rise) + 0.063 * Math.sin(t * 1.387);
    head.rotation.z = 0.064 * Math.cos(1.36 * t);
    shadow.position.set(n.x, n.y + 0.064, n.z);
    shadow.visible = n.stand > 0.76;
    for (let i = 0; i < 2; i++) {
      const gait = Math.sin(phase + pi * i) * run * n.stand;
      legs[i].rotation.x = -(1 - n.stand) * 1.45 + 0.57 * gait;
      arms[i].rotation.x = 0.063 * (1 - n.rise) - 0.238 * n.rise - 0.39 * gait;
      arms[i].rotation.z = (i === 1 ? 1 : -1) * (0.102 + 0.084 * n.rise);
      eyes[i].scale.y = 0.072 + 0.92 * n.rise * (1 - Math.exp(-Math.pow(((t % 3.75) - 0.14) / 0.063, 2)));
    }
  };
}
export function dogModel(scene) {
  const g = group(scene),
    coat = paint(0xa86a3f, 'cloth'),
    dark = paint(0x432c26, 'cloth');
  const head = group(g, 0, 0.927, 0.536),
    feet = [],
    tail = group(g, 0, 0.707, -0.667);
  oval(g, coat, 0, 0.683, 0, 0.341, 0.377, 0.789);
  oval(g, cream, 0, 0.65, 0.422, 0.303, 0.326, 0.329);
  oval(head, coat, 0, 0, 0, 0.35, 0.369, 0.364);
  oval(head, cream, 0, -0.077, 0.319, 0.254, 0.166, 0.22);
  oval(head, night, 0, 0.009, 0.49, 0.137, 0.082, 0.087);
  oval(head, wine, 0, -0.198, 0.411, 0.066, 0.101, 0.027);
  for (const s of sides) {
    oval(head, dark, 0.319 * s, 0.068, 0, 0.137, 0.285, 0.152).rotation.z = s * 0.59;
    oval(head, night, 0.149 * s, 0.081, 0.305, 0.049);
    for (const sign of sides) {
      const leg = group(g, s * 0.183, 0.579, sign * 0.452);
      oval(leg, coat, 0, -0.169, 0, 0.12, 0.313, 0.139);
      oval(leg, cream, 0, -0.466, 0.037, 0.132, 0.103, 0.154);
      feet.push(leg);
    }
  }
  cylinder(g, wine, 0, 0.726, 0.427, 0.352, 0.377, 0.11);
  oval(g, brass, 0, 0.653, 0.793, 0.075);
  pipe(
    tail,
    coat,
    [
      [0, 0, 0],
      [0, 0.157, -0.267],
      [0, 0.396, -0.41],
      [0, 0.57, -0.396],
    ],
    0.086,
  );
  oval(tail, cream, 0, 0.573, -0.396, 0.092);
  pool(g, 0, 0.042, 0, 1.47, 2.73);
  return (p, t, dt) => {
    g.position.set(p.x, 0, p.z);
    g.rotation.y = turn(g.rotation.y, p.angle, 1 - Math.exp(-dt * 9));
    head.rotation.x = p.distract ? 0.65 : p.bark > 1 ? -0.38 : Math.cos(t * 2) * 0.09;
    tail.rotation.y = Math.sin(t * 15) * 0.79;
    feet.forEach(
      (leg, i) =>
        (leg.rotation.x = p.moving ? Math.sin(t * 13 + (i === 0 || i === 3 ? 0 : pi)) * 0.686 : 0),
    );
  };
}
export function wagon(scene) {
  const g = group(scene);
  sleigh(g, 0, 0);
  for (const s of sides) {
    for (const x of [-1.16, 0.17]) {
      box(g, holly, x + 0.344, 1.241, s * 0.428, 0.224, 0.813, 0.771, 0.085).rotation.z = -0.114;
      for (let j = -2; j < 3; j++)
        box(g, holly, x + 0.211, 1.311, s * 0.43 + j * 0.129, 0.159, 0.726, 0.133, 0.046).rotation.z =
          -0.118;
      box(g, brass, x + 0.347, 1.673, s * 0.428, 0.214, 0.054, 0.812, 0.022);
    }
    for (let j = -6; j <= 6; j++) oval(g, brass, j * 0.306, 0.698, s * 0.994, 0.027);
    pipe(
      g,
      brass,
      [
        [-2.276, 0.661, s * 0.958],
        [-2.581, 0.922, s * 0.958],
        [-2.316, 1.054, s * 0.958],
        [-2.243, 0.747, s * 0.958],
        [-2.592, 0.418, s * 0.958],
      ],
      0.041,
    );
    const a = group(g, -2.025, 1.047, s * 1.126);
    cylinder(a, light, 0, 0.029, 0, 0.158, 0.131, 0.359, 8);
    cylinder(a, brass, 0, 0.265, 0, 0.038, 0.237, 0.124, 8);
    ring(a, brass, 0, 0.434, 0, 0.104, 0.025);
    glow(a, 0, 0, 0, 1.165);
  }
  return g;
}
