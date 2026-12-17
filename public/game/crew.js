import {
  T,
  PI,
  group,
  put,
  oval,
  box,
  cylinder,
  sculpt,
  ring,
  star,
  pipe,
  material,
  red,
  fur,
  leather,
  pine,
  gold,
  snow,
  dark,
  halo,
  batch,
} from './shapes.js';

const skin = [0xffac78, 0xc57749, 0xffb780, 0xfffaff];
const brown = material(0x854623, 'wool');
const teal = material(0x137775, 'wool');
const hair = material(0x813116, 'wool');
const coal = material(0x211722);
const cream = material(0xfff6de);
const sides = [-1, 1];

function joint(parent, name, ...pos) {
  const bone = put(parent, new T.Bone(), ...pos);
  bone.name = name;
  return bone;
}

function medallion(parent, x, y, z) {
  oval(parent, gold, x, y, z, 0.098, 0.098, 0.024);
  oval(parent, 0x975121, x, y, z + 0.022, 0.077, 0.077, 0.013);
  star(parent, cream, x, y, z + 0.035, 0.068);
}

function cap(head, elf) {
  const hat = joint(head, 'hat', 0, 0.265, 0);
  const color = elf ? pine : red;
  const crown = sculpt(hat, color, [
    [-0.03, 0.42, 0.375],
    [0.09, 0.412, 0.375],
    [0.2, 0.335, 0.32, 0.026],
    [0.31, 0.265, 0.265, 0.09],
    [0.388, 0.19, 0.19, 0.18],
    [0.43, 0.12, 0.125, 0.27],
    [0.45, 0, 0, 0.325],
  ]);
  crown.scale.x = 1.03;
  const tail = joint(hat, 'hatTip', 0.254, 0.323, 0);
  sculpt(tail, color, [
    [elf ? -0.42 : -0.245, 0.018, 0.03, 0.312, -0.02],
    [-0.165, 0.113, 0.12, 0.292],
    [-0.025, 0.147, 0.15, 0.213],
    [0.087, 0.152, 0.166, 0.097],
    [0.117, 0.118, 0.118, 0.055],
    [0.126, 0, 0, 0],
  ]);
  oval(tail, elf ? gold : fur, 0.307, elf ? -0.435 : -0.237, 0, 0.126, 0.136, 0.13);
  const trim = ring(head, fur, 0, 0.235, 0, 0.37, 0.085);
  trim.rotation.x = PI / 2;
  trim.scale.y = 0.95;
  for (let i = 0; i < 28; i++) {
    const a = (i * PI) / 14;
    oval(
      head,
      fur,
      0.38 * Math.sin(a),
      0.238 + 0.008 * Math.sin(a * 7),
      0.35 * Math.cos(a),
      0.084,
      0.084,
      0.076,
      9,
    );
  }
  return tail;
}

function face(head, type) {
  const noel = type === 0,
    elf = type === 1,
    deer = type === 2,
    frost = type === 3;
  const still = group(head);
  const eyes = [];
  let accessory;
  oval(still, deer ? brown : frost ? snow : skin[type], 0, 0, 0, 0.433, 0.419, 0.4, 30);
  if (deer) {
    oval(still, skin[2], 0, -0.038, 0.173, 0.367, 0.34, 0.29, 24);
    ring(still, fur, 0, -0.022, 0.294, 0.349, 0.043);
    for (const s of sides) {
      oval(still, brown, 0.461 * s, 0.14, 0, 0.18, 0.105, 0.067).rotation.z = s * 0.35;
      oval(still, 0xe48877, 0.475 * s, 0.142, 0.046, 0.128, 0.067, 0.039).rotation.z = s * 0.35;
      const antler = group(still, 0.224 * s, 0.26, 0);
      antler.scale.x = s;
      pipe(
        antler,
        leather,
        [
          [0, 0, 0],
          [0.07, 0.24, 0],
          [0.23, 0.33, 0],
          [0.255, 0.44, 0],
        ],
        0.045,
      );
      pipe(
        antler,
        leather,
        [
          [0.094, 0.255, 0],
          [0.07, 0.36, 0],
          [0.073, 0.5, 0],
        ],
        0.04,
      );
      oval(antler, leather, 0.073, 0.5, 0, 0.044);
      oval(antler, leather, 0.255, 0.44, 0, 0.046);
    }
    for (let j = -1; j <= 1; j++)
      oval(still, leather, 0.078 * j, 0.2, 0.36, 0.09, 0.127, 0.074).rotation.z = -0.49;
  }
  if (elf) {
    for (let i = -3; i <= 3; i++) {
      const fraction = i / 3;
      oval(
        still,
        hair,
        0.224 * fraction,
        0.223 + 0.054 * Math.abs(fraction),
        0.315 - 0.06 * fraction * fraction,
        0.091,
        0.099,
        0.079,
      ).rotation.z = -0.68;
    }
    for (const s of sides) {
      oval(still, hair, s * 0.339, 0.116, 0.192, 0.107, 0.157, 0.096).rotation.z = s * 0.293;
      for (let j = 0; j < 5; j++) {
        const x = 0.391 + 0.037 * Math.sin(1.89 * j);
        oval(still, hair, s * x, -0.148 - j * 0.056, -0.144, 0.091 - j * 0.008, 0.096, 0.089);
      }
      oval(still, red, s * 0.399, -0.346, -0.126, 0.091, 0.031, 0.084);
      oval(still, hair, s * 0.426, -0.433, -0.139, 0.091, 0.097, 0.091);
    }
  }
  if (frost) {
    accessory = joint(head, 'topHat', 0, 0.318, 0);
    cylinder(accessory, dark, 0, 0, 0, 0.526, 0.515, 0.065, 32);
    cylinder(accessory, dark, 0, 0.214, 0, 0.339, 0.31, 0.407, 32);
    cylinder(accessory, red, 0, 0.094, 0, 0.325, 0.318, 0.106, 32);
    ring(accessory, dark, 0, 0.416, 0, 0.33, 0.024).rotation.x = PI / 2;
    medallion(accessory, 0.11, 0.1, 0.304);
  } else if (!deer) accessory = cap(head, elf);
  if (noel) {
    oval(still, cream, 0, -0.233, 0.159, 0.475, 0.327, 0.334, 24);
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.1,
        abs = Math.abs(i);
      oval(
        still,
        cream,
        x,
        -0.331 + 0.029 * abs,
        0.39 - 0.014 * i * i,
        0.127,
        0.27 - 0.023 * abs,
        0.123,
        18,
      ).rotation.z = -x * 0.92;
      oval(still, cream, x, -0.272, 0.235 - 0.026 * i * i, 0.11, 0.16, 0.124);
    }
    for (let i = 0; i < 11; i++) {
      const a = (i * PI) / 10;
      const x = 0.335 * Math.cos(a),
        z = -0.314 * Math.sin(a);
      oval(still, cream, x, 0.011, z, 0.147, 0.214, 0.146).rotation.z = -x;
      oval(still, cream, x, -0.154, z, 0.14, 0.159, 0.132).rotation.z = x * 0.83;
    }
  }
  for (const s of sides) {
    if (elf) {
      const ear = sculpt(still, skin[1], [
        [0, 0.074, 0.05],
        [0.117, 0.135, 0.076],
        [0.3, 0.07, 0.05, 0.02],
        [0.435, 0, 0, 0.07],
      ]);
      ear.position.set(0.323 * s, -0.08, 0);
      ear.rotation.z = -s * 1.1;
      for (let i = 0; i < 6; i++)
        oval(
          still,
          hair,
          s * (0.24 + 0.094 * Math.sin(i)),
          0.172 - i * 0.078,
          -0.18 + i * 0.047,
          0.144,
          0.122,
          0.126,
        );
      ring(still, gold, s * 0.478, -0.115, 0.069, 0.062, 0.012);
    }
    const eye = group(head, s * 0.143, 0.035, deer ? 0.431 : 0.362);
    eyes.push(eye);
    oval(eye, cream, 0, 0, 0, 0.088, 0.109, 0.053, 20);
    oval(eye, noel ? 0x185676 : 0x4b2930, -s * 0.008, 0, 0.04, 0.058, 0.081, 0.029);
    oval(eye, coal, -s * 0.008, -0.005, 0.06, 0.04, 0.065, 0.019);
    oval(eye, 0xffffff, -0.02, 0.028, 0.077, 0.017);
    const brow = oval(
      still,
      noel ? cream : coal,
      s * 0.148,
      0.165,
      deer ? 0.395 : 0.35,
      0.119,
      noel ? 0.043 : 0.027,
      0.05,
    );
    brow.rotation.z = s * (elf ? 0.08 : -0.19);
    oval(
      still,
      frost ? 0xffc4b7 : 0xf77763,
      s * 0.238,
      -0.063,
      deer ? 0.382 : 0.314,
      0.108,
      0.056,
      0.042,
    );
  }
  const mouth = group(head, 0, -0.17, noel ? 0.505 : deer ? 0.434 : 0.361);
  oval(mouth, 0x4b1824, 0, 0, 0, 0.116, 0.064, 0.022);
  oval(mouth, 0xf76565, 0, -0.03, 0.017, 0.068, 0.02, 0.009);
  if (noel) {
    for (const s of sides) {
      const whisker = group(still, 0, -0.113, 0.49);
      whisker.scale.x = s;
      pipe(
        whisker,
        cream,
        [
          [-0.027, 0.03, 0],
          [0.088, 0.015, 0.02],
          [0.2, -0.014, 0.006],
          [0.287, 0.014, -0.031],
          [0.34, 0.05, -0.06],
        ],
        0.048,
      );
      oval(whisker, cream, 0.137, 0.008, 0, 0.16, 0.068, 0.07).rotation.z = -0.175;
    }
  }
  if (frost) {
    cylinder(still, 0xff7213, 0, -0.038, 0.54, 0.01, 0.082, 0.35).rotation.x = PI / 2;
  } else {
    oval(
      still,
      deer ? material(0xff2624, 'light') : 0xff805b,
      0,
      -0.018,
      deer ? 0.517 : 0.472,
      noel ? 0.123 : 0.091,
      0.096,
      0.11,
      20,
    );
    if (deer) halo(still, 0, -0.035, 0.579, 0.5, 0.5, 0xff321a);
  }
  batch(still);
  return { eyes, mouth, accessory };
}

function arm(rig, side, color, type) {
  const shoulder = joint(rig, 'shoulder' + side, side * 0.412, 1.305, 0);
  const elbow = joint(shoulder, 'elbow' + side, 0, -0.303, 0);
  const radius = type === 3 ? 0.052 : 0.132;
  const shell = sculpt(
    shoulder,
    type === 3 ? leather : color,
    [
      [-0.58, 0],
      [-0.568, radius * 0.88],
      [-0.48, radius * 1.06],
      [-0.38, radius],
      [-0.32, radius],
      [-0.28, radius],
      [-0.23, radius * 1.04],
      [-0.14, radius * 1.15],
      [0, radius],
      [0.08, radius * 0.7],
      [0.104, 0],
    ],
    16,
  );
  // The elbow shares weight with the shoulder across three sleeve rings.
  const geo = shell.geometry.clone();
  const coords = geo.attributes.position;
  const indices = [],
    weights = [];
  for (let i = 0; i < coords.count; i++) {
    const t = T.MathUtils.smoothstep(-coords.getY(i), 0.21, 0.39);
    indices.push(0, 1, 0, 0);
    weights.push(1 - t, t, 0, 0);
  }
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(indices, 4));
  geo.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4));
  const sleeve = put(shoulder, new T.SkinnedMesh(geo, shell.material));
  shoulder.remove(shell);
  rig.updateWorldMatrix(true, true);
  sleeve.bind(new T.Skeleton([shoulder, elbow]));
  sleeve.castShadow = true;
  sleeve.frustumCulled = false;
  oval(elbow, fur, 0, -0.21, 0, 0.157, 0.085, 0.158);
  const glove = type === 3 ? teal : leather;
  oval(elbow, glove, 0, -0.359, 0.018, 0.12, 0.156, 0.125);
  oval(elbow, glove, -side * 0.037, -0.328, 0.128, 0.06, 0.094, 0.068).rotation.x = -0.46;
  return { shoulder, elbow, side };
}

function leg(body, s, color, type) {
  const hip = joint(body, 'hip' + s, s * 0.205, 0.697, 0);
  const knee = joint(hip, 'knee' + s, 0, -0.29, 0);
  oval(hip, color, 0, -0.135, 0, 0.172, 0.236, 0.176);
  const boot = type === 1 ? pine : type === 3 ? dark : leather;
  cylinder(knee, boot, 0, -0.163, 0, 0.146, 0.157, 0.289);
  cylinder(knee, boot, 0, -0.062, 0, 0.18, 0.173, 0.109);
  box(knee, 0x25181a, 0, -0.367, 0.073, 0.355, 0.083, 0.545, 0.04);
  oval(knee, boot, 0, -0.259, 0.082, 0.181, 0.148, 0.274, 20);
  for (let i = 0; i < 3; i++) {
    const lace = box(knee, gold, 0, -0.133 - i * 0.044, 0.157 + i * 0.039, 0.171, 0.018, 0.028);
    lace.rotation.z = i % 2 ? 0.21 : -0.21;
  }
  if (type === 1) {
    pipe(
      knee,
      pine,
      [
        [0, -0.25, 0.22],
        [0, -0.257, 0.364],
        [0, -0.16, 0.452],
      ],
      0.066,
    );
    oval(knee, gold, 0, -0.126, 0.456, 0.056);
  }
  return { hip, knee, side: s };
}

export function makeActor(type) {
  const model = new T.Group();
  const body = joint(model, 'pelvis', 0, 0, 0);
  const torso = joint(body, 'spine', 0, 0.77, 0);
  const suit = [red, pine, brown, snow][type];
  const coat = group(torso);
  sculpt(
    coat,
    suit,
    [
      [-0.18, 0],
      [-0.176, 0.532, 0.456],
      [-0.12, 0.595, 0.509],
      [0.027, 0.614, 0.532],
      [0.19, 0.589, 0.514],
      [0.344, 0.522, 0.467],
      [0.51, 0.448, 0.377],
      [0.611, 0.373, 0.3],
      [0.667, 0.205, 0.22],
      [0.69, 0],
    ],
    36,
  );
  if (type !== 3) {
    ring(coat, fur, 0, -0.11, 0, 0.565, 0.068).rotation.x = PI / 2;
    coat.children.at(-1).scale.y = 0.86;
    if (type === 2) oval(coat, fur, 0, 0.235, 0.425, 0.325, 0.342, 0.1);
    else {
      pipe(
        coat,
        fur,
        [
          [0, -0.121, 0.495],
          [0, 0.1, 0.51],
          [0, 0.31, 0.461],
          [0, 0.538, 0.35],
        ],
        0.068,
      );
      for (const y of [-0.015, 0.347, 0.49])
        oval(coat, gold, 0, y, y > 0.4 ? 0.455 : y > 0.3 ? 0.512 : 0.571, 0.049, 0.048, 0.024);
    }
    if (type === 2) oval(coat, fur, 0, 0.006, -0.516, 0.122, 0.109, 0.11);
    const belt = cylinder(coat, leather, 0, 0.152, 0, 0.595, 0.636, 0.164, 36);
    belt.scale.z = 0.88;
    box(coat, gold, 0, 0.151, 0.548, 0.284, 0.201, 0.057, 0.025);
    box(coat, leather, 0, 0.151, 0.575, 0.208, 0.132, 0.024, 0.018);
    box(coat, gold, 0.06, 0.151, 0.598, 0.112, 0.031, 0.024);
    medallion(coat, -0.327, 0.05, 0.48);
  } else {
    for (const y of [0, 0.2, 0.393]) oval(coat, coal, 0, y, 0.547 - y * y * 0.7, 0.062);
    ring(coat, red, 0, 0.605, 0, 0.35, 0.126).rotation.x = PI / 2;
  }
  batch(coat);
  const head = joint(torso, 'head', 0, 1.006, 0.048);
  const { eyes, mouth, accessory } = face(head, type);
  const scarf = type === 3 ? joint(torso, 'scarf', -0.27, 0.6, 0.26) : null;
  if (scarf) {
    box(scarf, red, -0.05, -0.174, 0.19, 0.176, 0.461, 0.112, 0.049).rotation.x = -0.44;
    medallion(scarf, -0.05, -0.325, 0.3);
  }
  const arms = sides.map((s) => arm(body, s, suit, type));
  const legs = sides.map((s) => leg(body, s, suit, type));
  const slender = type === 1 || type === 2;
  const size = [1, 0.815, 1.018, 0.945][type];
  model.scale.setScalar(size);
  if (slender) {
    torso.scale.x = 0.83;
    torso.scale.z = 0.9;
    coat.scale.x = 0.86;
    coat.scale.z = 0.85;
  }
  const grip = joint(body, 'parcel', 0, 1.13, 0.756);
  let phase = 0,
    speed = 0,
    squat = 0,
    reach = 0,
    bounce = 0,
    previousAir = false;
  function animate(t, dt, state) {
    const { velocity, grounded, carrying, crouch, wave, turn, sliding, vy } = state;
    const damp = T.MathUtils.damp;
    speed = damp(speed, velocity, 11, dt);
    reach = damp(reach, carrying ? 1 : 0, 14, dt);
    squat = damp(squat, crouch ? 1 : 0, 12, dt);
    const stride = Math.min(1, speed * 0.54);
    phase += dt * speed * (type === 1 ? 3 : 2.32);
    const swing = Math.sin(phase) * stride;
    if (grounded && previousAir) bounce = 0.15;
    previousAir = !grounded;
    bounce = damp(bounce, 0, 12, dt);
    const jump = grounded ? 0 : 1;
    const bob = Math.sin(t * 2.45) * 0.011 + Math.abs(Math.cos(phase)) * 0.043 * stride;
    body.position.y = -0.18 * squat - bounce + bob * 0.65;
    torso.position.y = 0.77 + bob * 0.35;
    torso.rotation.x = 0.022 * speed + 0.174 * squat + 0.04 * jump;
    torso.rotation.y = 0.07 * swing * (1 - reach);
    torso.rotation.z = -0.045 * swing - 0.13 * turn + (sliding ? 0.12 * Math.sin(t * 9) : 0);
    head.rotation.y = Math.sin(t * 1.25) * 0.155 * (1 - stride) + 0.18 * turn;
    head.rotation.x = Math.sin(t * 2) * 0.027 - 0.015 * speed - 0.16 * squat - 0.08 * jump;
    if (accessory) accessory.rotation.z = 0.075 * Math.sin(t * 3) + 0.126 * swing + 0.015 * vy;
    if (scarf) scarf.rotation.z = -0.1 - 0.125 * speed + 0.14 * Math.sin(phase);
    const blink = t % 3.82;
    for (const eye of eyes) eye.scale.y = 1 - 0.95 * Math.exp(-Math.pow((blink - 0.17) / 0.054, 2));
    mouth.scale.y = 1 + (wave ? 0.36 * Math.sin(t * 19) : 0) + 0.46 * jump;
    for (const { shoulder, elbow, side } of arms) {
      const greet = wave && side < 0 && !carrying;
      shoulder.rotation.z =
        side *
        (greet
          ? 2.36 + 0.3 * Math.sin(12 * t)
          : 0.41 + 0.038 * Math.cos(t * 3) + 0.74 * jump + (sliding ? 0.72 : 0) - 0.32 * reach);
      shoulder.rotation.x = (side * 0.68 * swing - 0.073) * (1 - reach) - 1.12 * reach;
      elbow.rotation.x = -0.26 - 0.19 * stride - 0.275 * reach;
      elbow.rotation.z = -side * 0.159 * reach;
      if (state.roof === 'stuck') {
        shoulder.rotation.z = side * (2.36 + 0.44 * Math.sin(t * 14 + side));
        elbow.rotation.x = -0.63;
        torso.rotation.z = 0.118 * Math.sin(t * 13);
        head.rotation.x = -0.29;
      } else if (state.roof === 'helper' || state.push) {
        shoulder.rotation.x = -1.4;
        shoulder.rotation.z = 0.11 * side;
        elbow.rotation.x = -0.34 + 0.29 * Math.cos(t * 11);
        torso.rotation.x = state.push ? 0.23 : -0.32 + 0.12 * Math.cos(t * 11);
      }
    }
    for (const { hip, knee, side } of legs) {
      hip.visible = state.roof !== 'stuck';
      const walk = sliding ? 0 : side * swing;
      const bend = Math.max(0, -side * Math.cos(phase)) * stride;
      hip.rotation.x =
        -0.66 * walk - 0.42 * bend - 0.63 * squat - jump * (side < 0 ? 0.96 : 0.27) - 2.3 * bounce;
      knee.rotation.x = 0.78 * bend + 1.23 * squat + 0.75 * jump + 4 * bounce;
      hip.rotation.z = side * (0.043 + (sliding ? 0.23 : 0));
      hip.position.y = 0.697 - bob * 0.65 + 0.18 * squat * 0.48 + bounce * 0.68;
    }
    if (state.disguise) {
      torso.rotation.set(0, 0, 0);
      head.rotation.set(0, 0, 0);
      for (const { shoulder, elbow, side } of arms) {
        shoulder.rotation.set(0, 0, side * 1.866);
        elbow.rotation.set(0, 0, 0);
      }
    }
    grip.position.y = 1.12 + bob - 0.023 * speed;
    grip.position.z = 0.733 + 0.06 * squat;
  }
  return { model, animate, grip };
}
