import {
  T,
  PI,
  tau,
  put,
  mesh,
  group,
  box,
  oval,
  cylinder,
  pipe,
  ring,
  star,
  material,
  wood,
  plank,
  red,
  gold,
  pine,
  dark,
  fur,
  lamp,
  snow,
  halo,
  shade,
  batch,
  radialTexture,
} from './shapes.js';
import { decorate } from './house.js';
import { fir, lantern, house, sleigh, parcel } from './props.js';
import { mission, randomSource, village, grounds, livingRoom } from './map.js';

export function sky(scene, rng) {
  const sphere = new T.Mesh(
    new T.SphereGeometry(95, 44, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 v;
    void main() {
      v=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
      fragmentShader: `varying vec3 v;
    void main() {
      vec3 p=normalize(v);
      float angle=atan(p.z,p.x);
      vec3 col=mix(vec3(.09,.16,.36),vec3(.005,.009,.065),smoothstep(.0,.59,p.y));
      float ribbon=.3+.069*sin(5.*angle)+.04*sin(11.*angle);
      float light=smoothstep(ribbon-.04,ribbon+.06,p.y)*(1.-smoothstep(ribbon+.04,ribbon+.28,p.y));
      col+=light*vec3(.009,.19,.165)*(.72+.14*sin(105.*angle)+.14*sin(74.*angle));
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
    }),
  );
  scene.add(sphere);
  const stars = [];
  for (let i = 0; i < 1550; i++) {
    const a = rng() * tau,
      b = rng() * 1.44;
    stars.push(67 * Math.sin(a) * Math.cos(b), 67 * Math.sin(b), 67 * Math.cos(a) * Math.cos(b));
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(stars, 3));
  const mat = new T.PointsMaterial({ color: 0xfff4de, size: 0.165, fog: false });
  scene.add(new T.Points(geo, mat));
  const moon = oval(
    scene,
    new T.MeshBasicMaterial({ color: 0xfff7df, fog: false }),
    -21,
    23,
    -54,
    3.45,
    3.45,
    3.45,
    32,
  );
  moon.castShadow = false;
  const glow = halo(scene, -21, 23, -51, 23, 0.52, 0xffdf9c);
  glow.material.fog = false;
}

export function blizzard(scene, rng, weather) {
  if (weather === 'clear') return () => {};
  const storm = weather === 'storm';
  const positions = new Float32Array((storm ? 3800 : 1200) * 3);
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = rng() * 42 - 21;
    positions[i + 1] = rng() * 18;
    positions[i + 2] = rng() * 42 - 21;
  }
  const flakes = new T.BufferGeometry();
  flakes.setAttribute('position', new T.BufferAttribute(positions, 3));
  const points = new T.Points(
    flakes,
    new T.PointsMaterial({
      color: 0xfcfcff,
      map: radialTexture(),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      size: 0.113,
    }),
  );
  points.frustumCulled = false;
  scene.add(points);
  return (dt, time) => {
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] += ((storm ? 3.4 : 0.156) + 0.39 * Math.sin(i + time)) * dt;
      positions[i + 1] -= (0.65 + 0.12 * (i % 7)) * dt;
      if (positions[i + 1] < 0) positions[i + 1] += 18;
      if (positions[i] > 21) positions[i] -= 42;
    }
    flakes.attributes.position.needsUpdate = true;
  };
}

export function lighting(scene, indoor) {
  const hemi = new T.HemisphereLight(
    indoor ? 0xffe5c3 : 0xadcfff,
    indoor ? 0xc78967 : 0xb3abec,
    indoor ? 1.44 : 1.29,
  );
  scene.add(hemi);
  const key = put(
    scene,
    new T.DirectionalLight(indoor ? 0xffcd91 : 0xffe1bd, indoor ? 1.39 : 1.91),
    -8,
    14,
    7,
  );
  key.castShadow = true;
  const n = indoor ? 7 : 19;
  Object.assign(key.shadow.camera, { left: -n, right: n, top: n, bottom: -n, near: 0.1, far: 55 });
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.normalBias = 0.028;
  key.shadow.bias = -0.00022;
  key.shadow.radius = 2.2;
  put(scene, new T.DirectionalLight(0x8fcfff, indoor ? 0.54 : 1.57), 6, 7, -10);
  return key;
}

// Secondary cottages use the same roof pitch and windows with fewer small meshes.
function backdropHome(decor, x, z, angle, style, scale, number) {
  const cottage = group(decor, x, 0, z);
  cottage.rotation.y = angle;
  cottage.scale.setScalar(scale);
  const siding = [wood, 0xa04229, 0x286554, 0xba6743][style];
  box(cottage, siding, 0, 2, -3, 8.8, 4, 6);
  for (let i = 0; i < 7; i++) box(cottage, siding, 0, 4 + i * 0.326, -3, 8.64 - i * 1.196, 0.36, 6);
  for (const s of [-1, 1]) {
    const beam = group(cottage, s * 2.39, 5.17, -3);
    beam.rotation.z = -s * 0.515;
    box(beam, dark, 0, 0, 0, 5.66, 0.429, 7.58);
    box(beam, snow, 0, 0.295, 0, 5.732, 0.289, 7.64, 0.116);
    box(cottage, wood, s * 4.26, 2, 0, 0.252, 4, 0.28);
    box(cottage, lamp, s * 2.667, 2, 0.04, 1.68, 1.86, 0.132);
    box(cottage, wood, s * 2.667, 2, 0.151, 0.091, 1.92, 0.11);
    box(cottage, wood, s * 2.667, 2, 0.151, 1.74, 0.094, 0.113);
    box(cottage, snow, s * 2.667, 1, 0.151, 1.944, 0.176, 0.399, 0.065);
    halo(cottage, s * 2.667, 2, 0.294, 3.35, 0.42);
  }
  box(cottage, red, 0, 1.421, 0.12, 1.84, 2.846, 0.302, 0.092);
  ring(cottage, pine, 0, 1.91, 0.318, 0.341, 0.09);
  if (number) {
    const sign = document.createElement('canvas');
    sign.width = sign.height = 128;
    const ctx = sign.getContext('2d');
    ctx.fillStyle = '#502119';
    ctx.fillRect(0, 0, 128, 128);
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#ffb443';
    ctx.strokeRect(4, 4, 120, 120);
    ctx.fillStyle = '#ffdc87';
    ctx.font = 'bold 105px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(number), 64, 101);
    const map = new T.CanvasTexture(sign);
    map.colorSpace = T.SRGBColorSpace;
    mesh(
      cottage,
      new T.PlaneGeometry(0.79, 0.79),
      new T.MeshBasicMaterial({ map }),
      1.381,
      1.874,
      0.182,
    );
    for (const side of [-1, 1]) {
      box(cottage, wood, side * 0.984, 1.437, 0.12, 0.169, 2.97, 0.39);
      box(cottage, wood, side * 0.634, 3.255, 0.416, 1.66, 0.183, 1.312).rotation.z = -side * 0.432;
      box(cottage, snow, side * 0.634, 3.387, 0.423, 1.706, 0.192, 1.394, 0.051).rotation.z =
        -side * 0.432;
      star(cottage, gold, side * 2.67, 3.205, 0.24, 0.21);
      oval(cottage, red, side * 0.288, 1.715, 0.361, 0.097);
    }
    oval(cottage, gold, 0.616, 1.233, 0.32, 0.102);
    for (let i = 0; i < 2; i++)
      box(cottage, wood, 0, 0.062 + i * 0.082, 1.284 - i * 0.602, 2.597, 0.152, 0.813, 0.047);
    for (let i = 0; i < 6; i++) {
      box(cottage, 0x98abc4, 0, -0.082, 2.183 + i * 0.793, 1.851, 0.24, 0.754, 0.046);
    }
    halo(cottage, 0, 3.184, 0.865, 2.23, 0.62);
    oval(cottage, lamp, 0, 3.156, 0.716, 0.118);
    shade(cottage, 0, 0.046, 1.8, 6, 5, 0xffb452, 0.42).material.blending = T.AdditiveBlending;
  }
  oval(cottage, lamp, 0, 4.987, 0.025, 0.53, 0.55, 0.13, 10);
  box(cottage, wood, 2.703, 5.75, -2, 0.921, 2.349, 0.882);
  box(cottage, snow, 2.703, 6.939, -2, 1.12, 0.239, 1.087);
  for (let j = -6; j <= 6; j++)
    oval(cottage, lamp, j * 0.67, 3.508 + j * j * 0.012, 0.182, 0.069, undefined, undefined, 6);
}

export function outside({ seed, density, buildings, weather }) {
  const scene = new T.Scene();
  scene.fog = new T.FogExp2(0x364780, weather === 'storm' ? 0.051 : weather === 'clear' ? 0.019 : 0.032);
  const rng = randomSource(seed);
  const layout = village(seed, density, buildings);
  sky(scene, rng);
  lighting(scene, false);
  const decor = group(scene);

  const ground = box(scene, material(0xb6ccf1, 'wool'), 0, -0.208, 0, 118, 0.4, 118);
  ground.castShadow = false;
  for (let i = 0; i < 29; i++) {
    const a = (i * tau) / 29;
    const r = 36 + rng() * 11;
    const ridge = cylinder(
      decor,
      0x394a85,
      r * Math.sin(a),
      0,
      r * Math.cos(a),
      1.5,
      13,
      10 + rng() * 16,
      8,
    );
    ridge.rotation.z = 0.46 * (rng() - 0.5);
  }
  for (const [x, z, h] of layout.trees) {
    if (Math.hypot(x, z) > 21) {
      for (let i = 0; i < 3; i++) {
        const y = h * (0.33 + i * 0.21),
          width = h * (0.28 - i * 0.068);
        cylinder(decor, 0x1f5354, x, y, z, 0.088, width, 0.449 * h, 9);
        cylinder(decor, snow, x, y + 0.368, z, 0.054, width * 0.89, 0.433 * h, 9);
      }
    } else fir(decor, x, z, h);
  }
  for (const { x, z, angle, style, scale, number } of layout.homes) {
    backdropHome(decor, x, z, angle, style, scale, number);
  }
  house(decor, 2.494, -8.05);

  put(scene, new T.PointLight(0xff922f, 13, 7), 1.08, 2.6, -6.51);
  for (const x of [-2.65, 2.65]) {
    for (const z of [-4.73, 5.55, 13.85]) {
      lantern(decor, x, z);
    }
  }
  for (let i = 0; i < 124; i++) {
    const z = -6.35 + Math.floor(i / 4) * 0.682;
    const x = ((i % 4) - 1.5) * 0.813 + 0.104 * Math.sin(z * 2);
    const stone = box(decor, i % 3 === 1 ? 0x879abe : 0x9bafcc, x, -0.066, z, 0.797, 0.19, 0.662, 0.084);
    stone.rotation.y = 0.1 * (rng() - 0.5);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 14; i++)
      oval(decor, snow, side * (2.01 + rng() * 0.262), -0.149, -6.2 + i * 1.558, 0.56, 0.308, 0.989, 9);
    for (const z of [-4.55, 13.75]) {
      for (let j = 0; j < 4; j++) {
        const x = side * (3.49 + j * 1.45);
        box(decor, wood, x, 0.488, z, 0.156, 0.972, 0.164);
        oval(decor, snow, x, 1, z, 0.151, 0.094, 0.151, 8);
      }
      for (const y of [0.372, 0.767]) box(decor, plank, side * 5.64, y, z, 4.5, 0.158, 0.092);
      box(decor, snow, side * 5.64, 0.884, z, 4.53, 0.102, 0.181, 0.05);
    }
  }
  const [x, z, w, d] = mission.ice;
  const sheet = new T.MeshStandardMaterial({ color: 0x55b5dc, roughness: 0.21, metalness: 0.18 });
  oval(decor, sheet, x, -0.01, z, w, 0.052, d, 44);
  for (let j = 0; j < 5; j++) {
    const band = ring(
      decor,
      0xa3daf6,
      x + rng() * 3 - 1.5,
      0.048,
      z + rng() * 2 - 1,
      0.28 + rng() * 0.77,
      0.016,
    );
    band.rotation.x = PI / 2;
    band.scale.y = 0.57;
  }
  for (let j = 0; j < 19; j++) {
    const a = (j * tau) / 19;
    oval(decor, snow, x + Math.cos(a) * w, -0.075, z + Math.sin(a) * d, 0.522, 0.243, 0.53, 10);
  }
  fir(decor, -6.521, 1.153, 6.88, true);

  put(scene, new T.PointLight(0xffaf47, 14, 6), -5, 2, 2.5);
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7;
    const present = parcel(decor, [red, pine, 0x274996][i % 3]);
    present.position.set(-6.521 + 1.621 * Math.sin(a), 0.326, 1.153 + 1.62 * Math.cos(a));
    present.rotation.y = a;
  }
  sleigh(decor, ...mission.sleigh);
  for (const {
    door: [dx, dz],
    side,
  } of layout.destinations.slice(1)) {
    const turn = side * 14.43;
    const lanes = [
      [side * 1.81, -2.58, turn, -2.58],
      [turn, -2.58, turn, dz],
    ];
    for (const [x0, z0, x1, z1] of lanes) {
      const steps = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.719);
      for (let i = 0; i < steps; i++) {
        const x = x0 + ((x1 - x0) * i) / steps,
          z = z0 + ((z1 - z0) * i) / steps;
        const tile = box(decor, 0x9bafcc, x, -0.083, z, 0.668, 0.193, 1.384, 0.056);
        tile.rotation.y = (z1 === z0 ? 0 : PI / 2) + Math.sin(i * 4) * 0.022;
      }
    }
  }
  batch(decor);
  const updateSnow = blizzard(scene, rng, weather);
  const smoke = [];
  for (let i = 0; i < 6; i++) {
    const puff = halo(scene, 5.26, 6.8, -10.73, 1, 0.56, 0xcccbea);
    smoke.push(puff);
  }
  return {
    scene,
    ...grounds(layout),
    update(dt, t) {
      updateSnow(dt, t);
      smoke.forEach((p, i) => {
        const age = (i / 6 + t * 0.21) % 1;
        p.position.set(5.26 + age * 1.42, 6.82 + age * 3.89, -10.73);
        p.scale.setScalar(1.38 + age * 2.82);
        p.material.opacity = 0.225 * (1 - age);
      });
    },
  };
}

// Keep the resident's state readable even if a chair blocks their face.
const reactions = new Map();
function reaction(symbol, background) {
  if (!reactions.has(symbol)) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 144;
    const ctx = c.getContext('2d');
    ctx.fillStyle = background;
    ctx.beginPath();
    ctx.roundRect(20, 6, 216, 110, 54);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(92, 99);
    ctx.lineTo(154, 96);
    ctx.lineTo(92, 140);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff6da';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 74px sans-serif';
    ctx.fillText(symbol, 128, 62);
    const texture = new T.CanvasTexture(c);
    texture.colorSpace = T.SRGBColorSpace;
    reactions.set(symbol, new T.SpriteMaterial({ map: texture, depthWrite: false }));
  }
  return reactions.get(symbol);
}
export function inside(style = 0, variant = 0, plan = livingRoom()) {
  const wall = variant === 2 ? 0x35616a : variant === 1 ? 0xc59568 : plank;
  const floor = variant === 2 ? 0x824532 : plank;
  const accent = [red, 0x22705b, 0x3b5495, 0x97254a][style];
  const scene = new T.Scene();
  scene.background = new T.Color(0x351f27);
  lighting(scene, true);
  const room = group(scene);
  for (let i = 0; i < 20; i++)
    box(room, i % 3 ? floor : wood, 0, -0.115, -4.756 + i * 0.5, 12, 0.229, 0.498, 0.016);
  for (let i = 0; i < 12; i++) {
    box(room, wall, 0, 0.262 + i * 0.507, -5, 12.1, 0.499, 0.26, 0.03);
    for (const s of [-1, 1]) box(room, wood, s * 6, 0.262 + i * 0.507, 0, 0.238, 0.5, 10, 0.029);
  }
  for (const x of [-5.79, -4.28, 0.96, 4.431, 5.79])
    box(room, wood, x, 2.996, -4.747, 0.244, 6, 0.297, 0.033);
  box(room, wood, 0, 4.364, -4.715, 11.947, 0.233, 0.31);
  const window = group(room, -1.723, 2.46, -4.741);
  box(window, dark, 0, 0, 0, 4.412, 3.327, 0.131);
  box(window, material(0x28467e, 'light'), 0, 0, 0.079, 4.221, 3.176, 0.139);
  for (let i = 0; i < 23; i++)
    oval(window, 0xcbe8ff, 1.985 * Math.sin(i * 34), 1.38 * Math.cos(i * 2), 0.162, 0.036);
  for (const x of [-1.31, 0, 1.31]) box(window, wood, x, 0, 0.19, 0.072, 3.243, 0.106);
  box(window, wood, 0, 0, 0.208, 4.336, 0.084, 0.151);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++)
      oval(window, accent, s * (1.86 + 0.128 * i), -0.031, 0.286, 0.15, 1.966, 0.146);
  }
  if (!plan.spawn) {
    box(room, wood, 2.6, 1.689, -4.669, 2.32, 3.56, 0.25, 0.115);
    box(room, red, 2.6, 1.628, -4.513, 2.036, 3.31, 0.212, 0.103);
    oval(room, gold, 1.863, 1.377, -4.316, 0.106);
    ring(room, pine, 2.6, 2.3, -4.32, 0.468, 0.109);
    star(room, gold, 2.6, 2.3, -4.304, 0.213);
  }
  for (let j = 0; j < 5; j++) {
    const middle = -4.77 + 2.378 * j;
    pipe(
      room,
      pine,
      [
        [middle - 1.2, 4.42, -4.489],
        [middle, 4.072, -4.397],
        [middle + 1.2, 4.42, -4.489],
      ],
      0.09,
    );
    for (let i = -3; i <= 3; i++) oval(room, lamp, middle + i * 0.342, 4 + i * i * 0.026, -4.29, 0.064);
  }
  const rug = cylinder(room, accent, -1.3, 0.013, -1.275, 2.18, 2.18, 0.023, 48);
  rug.scale.z = 0.833;
  ring(room, gold, -1.3, 0.032, -1.275, 2.01, 0.027).rotation.x = PI / 2;
  room.children.at(-1).scale.y = 0.833;
  const tree = plan.tree || mission.tree;
  fir(room, ...tree, 3.624, true, true);
  for (const s of [-1, 1])
    parcel(room, s > 0 ? pine : 0xce6140).position.set(tree[0] + s * 0.8, 0.34, tree[1] - 0.12);
  const fire = group(room, -5.231, 0, -1.9);
  fire.rotation.y = PI / 2;
  box(fire, 0x73382c, 0, 2.633, -0.264, 2.912, 5.26, 0.94, 0.148);
  box(fire, 0x281a1a, 0, 0.953, 0.236, 1.819, 1.742, 0.223, 0.096);
  box(fire, wood, 0, 2.18, 0.083, 3.351, 0.27, 1.473, 0.096);
  box(fire, 0xa47a60, 0, 0.142, 0.231, 3.396, 0.27, 1.867, 0.12);
  for (const s of [-1, 1])
    for (let j = 0; j < 4; j++)
      box(fire, 0xba6c46, s * 1.194, 0.484 + 0.447 * j, 0.332, 0.532, 0.426, 0.599, 0.048);
  for (let i = -2; i <= 2; i++) {
    const flame = oval(fire, lamp, i * 0.285, 0.61, 0.51, 0.201, 0.42 + 0.13 * Math.cos(i), 0.201);
    flame.rotation.z = i * 0.138;
  }
  if (variant) fire.removeFromParent();
  const light = put(scene, new T.PointLight(variant ? 0xffb45e : 0xff7826, 9, 7), -3.981, 1.183, -1.683);
  put(scene, new T.PointLight(0xffcb72, 7, 6), tree[0], 2.03, tree[1] + 1.25);
  if (variant === 1) {
    // Kitchen with painted cupboards, brass handles and a dining bench.
    const counter = group(room, -5.35, 0, -0.412);
    counter.rotation.y = PI / 2;
    for (let i = -2; i <= 2; i++) {
      const x = i * 1.15;
      box(counter, 0x174955, x, 0.651, 0, 1.141, 1.32, 1.126, 0.048);
      box(counter, 0x327167, x, 0.621, 0.553, 1.017, 1.016, 0.078, 0.039);
      box(counter, gold, x, 1.014, 0.618, 0.38, 0.055, 0.066);
      box(counter, 0x285851, x, 3.472, -0.045, 1.133, 1.372, 0.984, 0.044);
      oval(counter, gold, x, 3.132, 0.477, 0.059);
    }
    box(counter, fur, 0, 1.366, 0.043, 5.894, 0.177, 1.303, 0.074);
    for (const s of [-1, 1]) {
      cylinder(counter, dark, s * 0.407, 1.478, 0.09, 0.281, 0.281, 0.064, 20);
      box(room, wood, -2.113 + s * 0.77, 0.506, 1.455, 0.135, 1, 0.811);
    }
    box(room, wood, -2.061, 1.032, 1.46, 2.288, 0.191, 1.521, 0.088);
    box(room, accent, -2.063, 1.138, 1.46, 0.83, 0.046, 1.538);
    cylinder(room, fur, -2.063, 1.191, 1.46, 0.438, 0.378, 0.079);
    for (let j = 0; j < 4; j++)
      oval(
        room,
        j % 2 ? red : gold,
        -2.066 + 0.176 * Math.sin(j * 1.53),
        1.359,
        1.462 + 0.176 * Math.cos(j * 1.53),
        0.127,
      );
    cylinder(room, lamp, -2, 3.934, 1.46, 0.213, 0.531, 0.46);
    cylinder(room, dark, -2, 4.813, 1.46, 0.032, 0.032, 1.383);
  }
  if (variant === 2) {
    // An apartment overlooking the neighboring rooftops.
    for (let i = 0; i < 7; i++) {
      const h = 1 + ((i * 7) % 5) * 0.359;
      box(window, 0x132039, -1.76 + i * 0.582, -1.57 + h / 2, 0.163, 0.551, h, 0.021);
      for (let j = 0; j < 4; j++)
        if (0.39 + j * 0.411 < h)
          box(window, lamp, -1.76 + i * 0.582, -1.39 + j * 0.411, 0.18, 0.164, 0.174, 0.031);
    }
    box(room, 0x523341, -3.74, 0.397, -3.609, 2.7, 0.751, 1.96, 0.136);
    box(room, fur, -3.74, 0.872, -3.609, 2.695, 0.357, 1.934, 0.167);
    box(room, accent, -3.212, 1.01, -3.609, 1.64, 0.266, 1.945, 0.122);
    for (const j of [-1, 1]) oval(room, fur, -4.593, 1.184, -3.609 + j * 0.449, 0.391, 0.149, 0.429);
    box(room, wood, -0.33, 0.617, -4.026, 2.55, 1.254, 1.16, 0.044);
    box(room, dark, -0.33, 2.128, -4.212, 2.44, 1.406, 0.171, 0.066);
    box(room, 0x223348, -0.33, 2.128, -4.109, 2.247, 1.23, 0.058);
    box(room, dark, -0.33, 1.33, -4.15, 0.883, 0.151, 0.35);
  }
  halo(fire, 0, 0.824, 0.8, 3.648, 0.844);
  const sofa = group(room, 3.947, 0, 0.229);
  sofa.rotation.y = -PI / 2;
  box(sofa, pine, 0, 0.368, 0, 3.71, 0.693, 1.272, 0.221);
  box(sofa, pine, 0, 0.973, -0.49, 3.768, 1.349, 0.381, 0.188);
  for (const s of [-1, 1]) box(sofa, pine, s * 1.695, 0.676, 0, 0.372, 0.901, 1.437, 0.14);
  oval(sofa, fur, 1.06, 0.773, 0.026, 0.542, 0.223, 0.584);
  const head = new T.Group();
  const tone = [0xe9976b, 0x9a5839, 0xf3b989, 0xbb7049][style];
  oval(head, tone, 0, 0, 0, 0.363, 0.345, 0.348);
  oval(head, [0x532d21, 0x201824, 0x803f28, 0x48261f][style], 0.138, 0.148, -0.14, 0.333, 0.281, 0.368);
  oval(head, tone, -0.018, -0.038, 0.328, 0.082);
  const eyes = [-1, 1].map((s) =>
    oval(head, dark, -0.017 + s * 0.122, 0.046, 0.315, 0.048, 0.015, 0.024),
  );
  oval(head, dark, -0.012, -0.142, 0.313, 0.045, 0.027, 0.02);
  if (!plan.spawn) oval(sofa, 0x30638b, -0.337, 0.798, 0.037, 1.139, 0.593, 0.589);
  for (let i = 0; i < 4; i++) {
    box(
      room,
      [pine, red, gold, 0x164681][i],
      -0.475 + i * 0.426,
      0.166,
      1.459,
      0.382,
      0.293,
      0.292,
      0.054,
    );
    for (const j of [-0.11, 0.11]) oval(room, dark, -0.475 + i * 0.426 + j, 0.091, 1.622, 0.086);
  }
  batch(room);
  if (plan.spawn) return { scene, ...plan, update: decorate(scene, style) };
  sofa.add(head);
  const sleeping = reaction('Zzz', '#133a50'),
    stirring = reaction('?', '#aa620e'),
    startled = reaction('!', '#b82227');
  const icon = put(scene, new T.Sprite(sleeping), 3.82, 2.25, 1.19);
  return {
    scene,
    ...plan,
    update(dt, t, alert = 0, player, camera, noise = 0) {
      const awake = Math.min(1, alert * 3);
      const concerned = noise >= 0.62;
      icon.material = awake ? startled : concerned ? stirring : sleeping;
      icon.scale.set(awake ? 1.61 : 1.22, awake ? 0.918 : 0.694, 1);
      icon.position.y = 2.13 + 0.068 * Math.cos(2 * t) + 0.27 * awake;
      icon.position.x = 3.89 + (awake ? 0.07 * Math.sin(t * 35) : 0);
      head.position.set(0.987 - 0.274 * awake, 1.041 + awake * 0.425 + 0.019 * Math.cos(t * 2), 0.081);
      head.rotation.z = -0.23 * awake;
      head.rotation.y = 0.48 - 0.47 * awake + (concerned ? 0.124 * Math.sin(6 * t) : 0);
      for (const eye of eyes) eye.scale.y = 0.015 + awake * 0.049;
      light.intensity = 11 + 0.47 * Math.sin(t * 12) + 0.36 * Math.cos(t * 8);
    },
  };
}
