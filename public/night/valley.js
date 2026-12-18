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
import { randomSource } from '../game/map.js';
import { H, road, dist, inLot } from './plan.js';
const colors = [0xa3563d, 0x406777, 0xb76f4c, 0x566053, 0x954739, 0xd7ae7a];
export function sky(scene, rnd) {
  scene.background = new T.Color(0x233958);
  scene.fog = new T.FogExp2(0x334c75, 0.0086);
  const dome = group(scene);
  const shell = new T.Mesh(
    new T.SphereGeometry(554, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { tm: { value: 0 } },
      vertexShader:
        'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v;uniform float tm;void main(){
   vec3 d=normalize(v);
   float t=clamp(d.y,0.,1.);
   vec3 c=mix(vec3(.105,.167,.31),vec3(.004,.011,.06),smoothstep(-.03,.48,t));
   vec3 m=normalize(vec3(-.39,.34,-.93));
   float r=length(d-m);
   float band=.33+.09*sin(d.x*4.+d.z*2.+tm*.069)+.027*sin(d.x*9.+tm*.13);
   float a=exp(-16.*abs(t-band))*smoothstep(.03,.3,t)*(.42+.16*sin(d.x*78.+d.z*93.));
   c+=vec3(.018,.44,.31)*a+vec3(.128,.062,.18)*exp(-12.*abs(t-band-.098));
   c+=vec3(.39,.56,.65)*exp(-r*8.)+vec3(.53,.54,.59)*exp(-r*34.);
   if(r<.044)c=vec3(1.,.963,.78)*(.956+.045*sin(332.*d.x)*sin(199.*d.y));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`,
    }),
  );
  shell.renderOrder = -10;
  dome.add(shell);
  const points = [];
  for (let i = 0; i < 2200; i++) {
    const a = TAU * rnd(),
      r = 485,
      t = rnd() * 1.43;
    points.push(r * Math.sin(a) * Math.cos(t), r * Math.sin(t), r * Math.cos(a) * Math.cos(t));
  }
  const stars = new T.BufferGeometry();
  stars.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  dome.add(
    new T.Points(
      stars,
      new T.PointsMaterial({
        size: 1.72,
        sizeAttenuation: false,
        transparent: true,
        opacity: 0.77,
        color: 0xfff3cc,
        fog: false,
      }),
    ),
  );
  for (let band = 0; band < 3; band++) {
    const ridges = [],
      colors = [];
    const peaks = [];
    for (let i = 0; i < 155; i++) {
      const a = (i * TAU) / 155,
        h = 13 + band * 23 + Math.sin(a * 9 + band) * 14 + rnd() * 27;
      const r = 239 + band * 67 + rnd() * 38;
      peaks.push([Math.sin(a) * r, h, Math.cos(a) * r]);
    }
    for (let i = 0; i < 155; i++) {
      const a = peaks[i],
        b = peaks[(i + 1) % 155];
      for (const [x, y, z, t] of [
        [...a, 1],
        [...b, 1],
        [a[0], -44, a[2], 0],
        [b[0], -44, b[2], 0],
        [a[0], -44, a[2], 0],
        [...b, 1],
      ]) {
        ridges.push(x, y, z);
        const col = new T.Color(t ? [0x233954, 0x415779, 0x6583ad][band] : 0x0f1e36);
        colors.push(col.r, col.g, col.b);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(ridges, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    dome.add(
      new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false })),
    );
  }
  const flakes = new T.BufferGeometry(),
    f = new Float32Array(1650 * 3);
  for (let i = 0; i < f.length; i++) f[i] = (rnd() - 0.5) * 52;
  flakes.setAttribute('position', new T.BufferAttribute(f, 3));
  const storm = new T.Points(
    flakes,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying float fade;
        void main(){
          vec4 p=modelViewMatrix*vec4(position,1.);
          float d=max(.05,-p.z);
          gl_Position=projectionMatrix*p;
          // A flake crossing the lens fades away rather than filling the screen.
          gl_PointSize=clamp(22./d,1.5,8.);
          fade=smoothstep(.65,2.1,d)*(1.-smoothstep(19.,26.,length(position)));
        }`,
      fragmentShader: `
        varying float fade;
        void main(){
          float r=length(gl_PointCoord-.5);
          gl_FragColor=vec4(.79,.88,1.,fade*.89*(1.-smoothstep(.08,.5,r)));
        }`,
    }),
  );
  const offset = new T.Vector3();
  const wrap = (x) => x - 52 * Math.floor((x + 26) / 52);
  scene.add(storm);
  const hemi = put(scene, new T.HemisphereLight(0xb9d5ff, 0x97736a, 1.71));
  const sun = put(scene, new T.DirectionalLight(0xcbe3ff, 1.43), -23, 36, -13);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -23, right: 23, top: 22, bottom: -22, near: 0.1, far: 94 });
  sun.shadow.normalBias = 0.039;
  sun.shadow.bias = -0.00017;
  scene.add(sun.target);
  return (t, dt, camera, inside) => {
    const p = camera.position;
    dome.position.copy(p);
    shell.material.uniforms.tm.value = t;
    offset.subVectors(p, storm.position);
    storm.position.copy(p);
    storm.visible = !inside;
    hemi.intensity = T.MathUtils.damp(hemi.intensity, inside ? 1.17 : 1.73, 6, dt);
    sun.position.set(p.x - 23, p.y + 36, p.z - 13);
    sun.target.position.copy(p);
    sun.intensity = T.MathUtils.damp(sun.intensity, inside ? 0.17 : 1.62, 7, dt);
    if (!inside) {
      for (let i = 1; i < f.length; i += 3) {
        f[i] = wrap(f[i] - offset.y - dt * (1.15 + (i % 10) * 0.092));
        f[i - 1] = wrap(f[i - 1] - offset.x + dt * 0.32 * Math.sin(i + t * 0.5));
        f[i + 1] = wrap(f[i + 1] - offset.z + dt * 0.13);
      }
      flakes.attributes.position.needsUpdate = true;
    }
  };
}
function ground(scene, l, rnd) {
  const ice = paint(0xdce7f6, 'snow', 64, 64);
  const tile = (x, z, w, d) => box(scene, ice, x, -0.148, z, w, 0.266, d);
  if (l.tower) tile(0, 0, 1470, 1470);
  else {
    // Leave a physical opening down to the cellar. The house has its own floor.
    tile(-375 - 11.8, 0, 750, 1500);
    tile(375 + 9, 0, 750, 1500);
    tile(-1.4, -382.2, 20.8, 750);
    tile(-1.4, 382.2, 20.8, 750);
    tile(-10.4, -3.65, 2.8, 7.1);
    tile(-10.4, 4.65, 2.8, 5.1);
  }
  const roadMat = paint(0x687389, 'asphalt', 1, 42);
  const paths = group(scene);
  for (const [j, line] of l.city.lanes.entries()) {
    const vert = line.vertical;
    const get = (u, off, y) =>
      vert
        ? [road(line, u) + off - l.house.x, y, u - l.house.z]
        : [u - l.house.x, y, road(line, u) + off - l.house.z];
    for (const [offset, w, h, mat] of [
      [0, 10, 0.004, roadMat],
      [-5.95, 1.82, 0.018, 0xa7b1be],
      [5.95, 1.82, 0.018, 0xa7b1be],
      [-4.62, 0.139, 0.031, 0xe1ddcd],
      [4.62, 0.139, 0.031, 0xe1ddcd],
    ]) {
      const pos = [],
        uv = [],
        idx = [];
      for (let i = 0; i <= 220; i++) {
        const u = (i - 110) * 3.55;
        for (const s of sides) {
          pos.push(...get(u, offset + (s * w) / 2, h + (vert ? 0.006 : 0)));
          uv.push(s < 0 ? 0 : 1, i / 220);
        }
        const k = i * 2;
        if (i) idx.push(k - 2, k, k + 1, k - 2, k + 1, k - 1);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      const surf = material(mat).clone();
      surf.side = T.DoubleSide;
      mesh(paths, geo, surf);
    }
    for (let u = -333; u < 334; u += 8) {
      const [x, y, z] = get(u, 0, 0.041),
        [a, , b] = get(u + 2.8, 0, 0.041);
      box(paths, 0xe7d9ac, x, y, z, 0.117, 0.009, 3.53).rotation.y = Math.atan2(a - x, b - z);
    }
  }
  const signs = group(scene);
  for (const line of l.city.lanes.slice(0, 7)) {
    for (const col of l.city.lanes.slice(7)) {
      let x = col.center,
        z = line.center;
      for (let n = 0; n < 4; n++) {
        z = road(line, x);
        x = road(col, z);
      }
      x += 7.24 - l.house.x;
      z += 7.64 - l.house.z;
      cylinder(signs, steel, x, 1.88, z, 0.066, 0.11, 3.76, 7);
      for (const s of sides) {
        textPlate(
          signs,
          line.name,
          x,
          3.4,
          z + s * 0.083,
          3.9,
          0.69,
          '#fff8db',
          '#144e4b',
          s === 1 ? 0 : pi,
        );
        textPlate(signs, col.name, x + s * 0.086, 2.67, z, 3.9, 0.68, '#fff8db', '#144e4b', (s * pi) / 2);
        for (let m = -2; m < 3; m++)
          box(paths, 0xd9d9d4, x + 3.55 * s - 7.2, 0.047, z - 7.64 + m * 1.86, 0.58, 0.014, 1.24);
      }
    }
  }
  freeze(paths);
  freeze(signs);
  const forest = group(scene);
  for (let j = 0; j < 2140; j++) {
    const a = rnd() * TAU,
      r = 315 + rnd() * 197;
    const x = Math.cos(a) * r - l.house.x,
      z = Math.sin(a) * r - l.house.z;
    if (Math.abs(x + l.house.x) < 250 && Math.abs(z + l.house.z) < 315) continue;
    const h = 4.92 + rnd() * 17;
    for (let k = 0; k < 3; k++) {
      const w = h * (0.234 - 0.048 * k);
      cylinder(
        forest,
        k === 0 ? 0x132f40 : k === 1 ? 0x274658 : 0x8eadc1,
        x,
        h * (0.26 + 0.245 * k),
        z,
        0,
        1,
        1,
        6,
      ).scale.set(w, h * 0.52, w);
    }
  }
  freeze(forest);
}
export function gable(p, x, y, z, w, d, h, mat) {
  const pts = [-w / 2, 0, 0, w / 2, 0, 0, 0, h, 0],
    geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
  geo.computeVertexNormals();
  const surface = material(mat).clone();
  surface.side = T.DoubleSide;
  for (const s of sides) mesh(p, geo, surface, x, y, z + (s * d) / 2);
}
export function roof(p, y, span, depth, rise, color, opening = false) {
  const slant = Math.atan(rise / span);
  for (const sign of sides) {
    const slab = (x1, x2, z, d) => {
      const mid = (x1 + x2) / 2,
        cy = y + rise - (mid * rise) / span;
      const w = (x2 - x1) / Math.cos(slant) + 0.043;
      box(p, color, mid * sign, cy, z, w, 0.34, d).rotation.z = -slant * sign;
      box(p, 0xf6f8ff, mid * sign, cy + 0.194, z, w, 0.24, d + 0.045, 0.064).rotation.z = -slant * sign;
    };
    if (opening && sign === -1) {
      slab(0, 7.08, 0, depth);
      slab(7.08, span, (-depth / 2 + 1.46) / 2, depth / 2 + 1.46);
      slab(7.08, span, (depth / 2 + 3.56) / 2, depth / 2 - 3.56);
      if (span > 9.16) slab(9.16, span, 2.51, 2.1);
    } else slab(0, span, 0, depth);
    box(p, walnut, span * sign, y, 0, 0.225, 0.37, depth + 0.122);
  }
}
export function streetWindow(p, x, y, z, w, h, lit, decor = true) {
  box(p, 0x412d29, x, y, z, w + 0.247, h + 0.26, 0.187);
  box(p, lit ? glowMat(0xffb660) : 0x29405c, x, y, z + 0.119, w, h, 0.093);
  for (const s of sides) box(p, frame, x + (s * w) / 2, y, z + 0.217, 0.103, h + 0.194, 0.157);
  box(p, frame, x, y, z + 0.207, 0.085, h, 0.097);
  box(p, frame, x, y + 0.163 * h, z + 0.207, w, 0.085, 0.097);
  box(p, 0xf3f5ff, x, y - h / 2, z + 0.22, w + 0.475, 0.137, 0.378);
  if (decor)
    for (const s of sides) {
      box(p, 0x29504b, x + s * (w * 0.5 + 0.39), y, z + 0.1, 0.576, h + 0.19, 0.161);
      for (let i = -3; i < 4; i++)
        box(p, 0x406457, x + s * (w * 0.5 + 0.39), y + i * 0.224, z + 0.192, 0.49, 0.128, 0.039);
    }
}
function other(p, b, detail, rnd) {
  const tower = b.kind === 2,
    w = tower ? 18 : 16,
    z = tower ? 8.5 : 6.5,
    Ht = b.levels * H;
  const wall = colors[b.paint],
    trimColor = 0xecd7b0;
  box(p, detail ? paint(wall, tower ? 'brick' : 'siding', 3, b.levels) : wall, 0, Ht / 2, 0, w, Ht, z * 2);
  box(p, 0x75645b, 0, 0.32, 0, w + 0.19, 0.64, z * 2 + 0.17);
  if (detail && !tower) {
    for (const s of sides) {
      const x = s * 5.242;
      box(p, walnut, x, 0.826, z + 0.58, 5.83, 0.468, 0.927);
      for (let j = -2; j <= 2; j++) {
        oval(p, j % 2 ? holly : 0x19473c, x + j * 1.077, 0.922, z + 0.688, 0.78, 0.612, 0.631, 8);
        oval(p, snow, x + j * 1.077, 1.268, z + 0.722, 0.646, 0.331, 0.599, 8);
      }
      for (const y of [0.27, 0.82]) box(p, frame, x, y, z + 3.82, 6.273, 0.091, 0.111);
      for (let j = -7; j <= 7; j++) {
        box(p, frame, x + j * 0.418, 0.617, z + 3.88, 0.267, 1.213, 0.111);
        box(p, snow, x + j * 0.418, 1.235, z + 3.88, 0.284, 0.098, 0.155);
      }
      box(p, walnut, s * 1.585, 1.487, z + 1.866, 0.253, 2.974, 0.258);
    }
  }
  for (let i = 0; i < b.levels; i++) {
    const y = i * H;
    if (i) box(p, trimColor, 0, y, 0, w + 0.178, 0.226, z * 2 + 0.18);
    for (const s of sides) {
      const count = tower ? 3 : 2;
      for (let k = 1; k <= count; k++) {
        const x = s * (tower ? 2.54 : 3.01) * k,
          lit = rnd() > 0.36;
        if (detail) streetWindow(p, x, y + 1.82, z, 1.65, 1.92, lit, !tower && k === 1);
        else box(p, lit ? light : 0x263957, x, y + 1.87, z + 0.074, 1.45, 1.92, 0.18);
        box(p, lit ? 0x3c485c : light, x, y + 1.79, -z - 0.046, 1.47, 1.74, 0.16);
        if (detail && tower && i && k === 2) {
          box(p, trimColor, x, y + 0.19, z + 0.61, 4.51, 0.249, 1.49);
          box(p, steel, x, y + 1.17, z + 1.3, 4.46, 0.112, 0.108);
          for (let q = -4; q < 5; q++)
            box(p, steel, x + q * 0.518, y + 0.72, z + 1.3, 0.041, 0.974, 0.048);
        }
      }
      for (const q of [-1, 1])
        box(
          p,
          rnd() > 0.57 ? light : 0x263957,
          s * (w / 2 + 0.046),
          y + 1.8,
          q * z * 0.48,
          0.136,
          1.8,
          1.74,
        );
    }
    if (i) box(p, light, 0, y + 1.91, z + 0.098, 1.46, 1.93, 0.145);
  }
  if (tower) {
    box(p, 0xb5bdc0, 0, Ht, 0, w + 0.72, 0.52, z * 2 + 0.72);
    box(p, 0x667788, 1, Ht + 0.81, 0, 6, 1.64, 5);
    box(p, 0xe1eff5, 0, Ht + 0.31, 0, w + 0.85, 0.23, z * 2 + 0.76);
  } else {
    const rise = b.paint % 2 ? 3.13 : 4.43;
    gable(p, 0, Ht, 0, w, z * 2, rise, wall);
    roof(p, Ht - 0.34, w / 2 + 0.72, z * 2 + 1.42, rise + 0.48, 0x522b24);
    box(p, 0x834437, -5, Ht + 1.45, -1.4, 1.62, 3.95, 1.63);
    box(p, 0xd2e7f9, -5, Ht + 3.41, -1.4, 2.04, 0.29, 2.07);
    if (detail) {
      oval(p, light, 0, Ht + 1.38, z + 0.064, 0.681, 0.681, 0.091);
      ring(p, walnut, 0, Ht + 1.38, z + 0.171, 0.69, 0.107);
      for (const s of sides) box(p, trimColor, 7.85 * s, Ht / 2, z, 0.26, Ht, 0.26);
    }
  }
  box(p, walnut, 0, 1.54, z + 0.133, 2.29, 3.08, 0.27);
  box(p, b.paint % 2 ? 0x8b2a28 : 0x194137, 0, 1.445, z + 0.313, 1.97, 2.88, 0.147);
  box(p, trimColor, 0, 3.16, z + 0.93, 4.34, 0.267, 2.34);
  box(p, 0xe2eaf3, 0, 3.34, z + 0.94, 4.47, 0.186, 2.43);
  if (detail) {
    for (const s of sides) box(p, trimColor, s * 1.7, 1.51, z + 1.72, 0.206, 3.16, 0.221);
    ring(p, holly, 0, 1.98, z + 0.442, 0.45, 0.134);
    oval(p, brass, 0.649, 1.255, z + 0.444, 0.108);
    for (let i = -8; i <= 8; i++)
      oval(p, i % 4 ? light : glowMat(0xec5131), i * 0.251, 3.003, z + 2.11, 0.048, 0.073, 0.048, 6);
  }
  textPlate(p, String(b.number), -1.67, 1.94, z + 1.89, 1.33, 0.69);
}
function lampPost(p, x, z, near) {
  cylinder(p, steel, x, 2.53, z, 0.073, 0.136, 5.04, 8);
  cylinder(p, brass, x, 0.48, z, 0.14, 0.239, 0.92, 8);
  cylinder(p, steel, x, 4.93, z, 0.384, 0.14, 0.28, 6);
  cylinder(p, light, x, 5.44, z, 0.36, 0.263, 0.817, 6);
  cylinder(p, steel, x, 6.04, z, 0.045, 0.574, 0.46, 6);
  if (near) {
    for (let i = 0; i < 6; i++)
      box(
        p,
        steel,
        x + 0.313 * Math.sin((i * pi) / 3),
        5.43,
        z + 0.313 * Math.cos((i * pi) / 3),
        0.045,
        0.833,
        0.046,
      );
    glow(p, x, 5.47, z, 4.6, 0xffaa4e, 0.65);
    const pool = shade(p, x, 0.069, z, 12.6, 12.6, 0xffa13c, 0.47);
    pool.material.blending = T.AdditiveBlending;
    for (const s of sides)
      oval(p, wine, x + s * 0.226, 3.64, z + 0.076, 0.331, 0.19, 0.171).rotation.z = s * 0.394;
  }
}
export function valley(scene, l) {
  const rnd = randomSource(l.seed + 3432),
    skyTick = sky(scene, rnd);
  ground(scene, l, rnd);
  const tiles = [],
    lamps = [];
  for (const lot of l.city.lots) {
    const x = lot.x - l.house.x,
      z = lot.z - l.house.z;
    const detail = Math.hypot(x, z) < 117;
    const area = group(scene, x, 0, z);
    area.rotation.y = lot.s === 1 ? pi : 0;
    const regular = lot !== l.house && lot.id !== l.depot?.id;
    if (regular) other(area, lot, detail, randomSource(l.seed + 5783 + lot.id));
    let far;
    if (regular && detail) {
      far = group(scene, x, 0, z);
      far.rotation.y = area.rotation.y;
      other(far, lot, false, randomSource(l.seed + 5783 + lot.id));
    }
    const line = l.city.lanes[lot.line];
    const side = lot.id % 3 ? 1 : -1;
    const lx = x + side * 11.56;
    const lz = road(line, lx + l.house.x) - l.house.z + lot.s * 6.48;
    const lamp = group(area);
    lampPost(lamp, -lot.s * (lx - x), -lot.s * (lz - z), detail);
    if (far) lampPost(far, -lot.s * (lx - x), -lot.s * (lz - z), false);
    lamps.push({ x: lx, z: lz });
    for (const sign of sides) {
      const sx = sign * 12.43,
        sz = -9 - rnd() * 9,
        h = 5.63 + rnd() * 5.3;
      if (far)
        for (let i = 0; i < 2; i++) {
          const r = h * (0.244 - 0.055 * i);
          cylinder(far, 0x1a4543, sx, h * (0.34 + 0.336 * i), sz, 0, 1, 1, 7).scale.set(r, h * 0.51, r);
          cylinder(far, 0xd9eaf8, sx, h * (0.4 + 0.336 * i), sz, 0, 1, 1, 7).scale.set(
            r * 0.88,
            h * 0.48,
            r * 0.88,
          );
        }
      if (detail && lot !== l.house && rnd() < 0.58) pineTree(area, sx, sz, h);
      else
        for (let i = 0; i < 3; i++) {
          const r = h * (0.239 - 0.045 * i);
          cylinder(area, 0x1a4543, sx, h * (0.3 + 0.226 * i), sz, 0, 1, 1, 9).scale.set(r, h * 0.46, r);
          cylinder(area, 0xd9eaf8, sx, h * (0.36 + 0.226 * i), sz, 0, 1, 1, 9).scale.set(
            r * 0.862,
            h * 0.409,
            r * 0.862,
          );
        }
      if (lot !== l.house && detail)
        for (let j = 0; j < 3; j++) {
          const px = sign * (6.64 + j * 1.47);
          oval(area, 0xd9e4ef, px, 0.172, 10.42, 0.79, 0.72, 0.79, 9);
        }
    }
    freeze(area);
    if (far) freeze(far);
    tiles.push({ area, far, x, z });
  }
  const lighting = Array.from({ length: 3 }, () => put(scene, new T.PointLight(0xffb866, 37, 14, 1.78)));
  return (t, dt, camera, inside, quality) => {
    skyTick(t, dt, camera, inside);
    const v = camera.position;
    const limit = v.y < 0 ? 0 : inside ? 47 : v.y > 13 ? 190 : 133;
    for (const tile of tiles) {
      const d = dist(v, tile),
        near = !tile.far || d < [55, 75, 99][quality];
      tile.area.visible = d < limit && near;
      if (tile.far) tile.far.visible = d < limit && !near;
    }
    lamps.sort((a, b) => dist(v, a) - dist(v, b));
    lighting.forEach((lamp, i) => {
      lamp.position.set(lamps[i].x, 4.98, lamps[i].z);
      lamp.intensity = inside ? 0 : 37;
    });
  };
}
