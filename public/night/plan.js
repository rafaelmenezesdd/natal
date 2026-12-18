import { randomSource } from '../game/map.js';
export const H = 3.65,
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const roles = ['Papai Noel', 'Duende', 'Rena', 'Boneco de Neve'];
export const tools = [
  ['pick', 'Gazua', 40],
  ['rope', 'Corda', 35],
  ['ball', 'Bolinha', 15],
];
export const styles = ['Chalé', 'Sobrado', 'Edifício'];
const names = [
  'Rua da Aurora',
  'Alameda dos Cedros',
  'Rua dos Sinos',
  'Av. do Lago',
  'Rua da Neve',
  'Rua do Carvalho',
  'Alameda das Luzes',
  'Rua do Bosque',
  'Av. das Estrelas',
  'Rua da Ponte',
  'Alameda do Norte',
  'Av. dos Anjos',
];
export function road(line, u) {
  return (
    line.center +
    Math.sin(u / line.span + line.phase) * line.amp +
    Math.sin(u / 29 + line.phase) * line.amp * 0.18
  );
}
export function town(seed) {
  const rng = randomSource(seed ^ 0x706f1206),
    pool = names.slice(),
    lots = [],
    lanes = [];
  for (let i = 0; i < 7; i++) {
    const line = {
      name: pool.splice(Math.floor(rng() * pool.length), 1)[0],
      center: (i - 3) * 84,
      phase: rng() * 6.28,
      span: 49 + rng() * 38,
      amp: 6 + rng() * 7,
      vertical: false,
    };
    lanes.push(line);
    for (let j = -7; j <= 7; j++) {
      if ([-6, -2, 2, 6].includes(j)) continue;
      for (const s of [-1, 1]) {
        const x = j * 30 + (rng() - 0.5) * 3;
        const z = road(line, x) + s * 23.5;
        const tall = rng() < (Math.abs(j) < 4 ? 0.29 : 0.14);
        const kind = tall ? 2 : rng() < 0.43 ? 1 : 0;
        lots.push({
          id: lots.length,
          x,
          z,
          s,
          name: line.name,
          number: 10 + (j + 7) * 2 + (s === 1 ? 1 : 0),
          kind,
          levels: tall ? 4 + Math.floor(rng() * 3) : kind + 1,
          paint: Math.floor(rng() * 6),
          line: i,
        });
      }
    }
  }
  for (let i = 0; i < 4; i++)
    lanes.push({
      name: pool[i],
      center: (i * 4 - 6) * 30,
      phase: rng() * 6.28,
      span: 55 + rng() * 30,
      amp: 3 + rng() * 2.7,
      vertical: true,
    });
  const targets = [0, 1, 2].map((kind, i) => {
    const candidates = lots.filter(
      (l) => l.s === -1 && l.kind === kind && Math.abs(l.x) < 164 && Math.abs(l.line - 3) <= 2,
    );
    const house =
      candidates[Math.floor(rng() * candidates.length)] ||
      lots.find((l) => l.s === -1 && !l.kind && l.line === i);
    return Object.assign(house, { kind, levels: kind === 2 ? 5 : kind + 1 });
  });
  return { lanes, lots, targets };
}
// All geometry, navigation, collisions and interactions share the same local coordinates.
export function plan(seed, kind) {
  const city = town(seed),
    house = city.targets[kind],
    random = randomSource((seed * 39 + kind * 7813) >>> 0);
  const tower = kind === 2,
    duplex = kind === 1,
    level = tower ? 1 + Math.floor(random() * 4) : 0;
  const reverse = random() < 0.5,
    child = reverse ? 1 : -1,
    apt = level * 100 + (reverse ? 2 : 1);
  const dog = !tower && random() < 0.68,
    narrow = kind === 0 ? seed % 2 === 0 : seed % 2 !== 0;
  const unit = level * H,
    beds = duplex ? H : unit,
    top = house.levels * H;
  const startX = [-57, -31, 31, 58][Math.floor(random() * 4)];
  const line = city.lanes[house.line];
  const landing = { x: startX, z: road(line, house.x + startX) - house.z };
  const target = (x, y, z) => ({ x, y, z });
  const tree = target(-4.12, unit, 0.47),
    bed = target(child * 5.28, beds, -3.02);
  const walls = [],
    blocks = [],
    doors = [],
    windows = [],
    props = [],
    places = [],
    layers = [];
  const add = (x, z, w, d, y = 0, height = 3.5, type = 'wall') =>
    blocks.push({ x, z, w: w / 2, d: d / 2, low: y, high: y + height, type });
  const wall = (x, z, width, y, side = false, outer = false, from = 0, height = H) => {
    walls.push({ x, z, width, y: y + from, side, outer, height });
    add(x, z, side ? 0.19 : width, side ? width : 0.19, y + from, height);
  };
  function partition(y, side, axis, lo, hi, holes = [], outer = false) {
    const segment = (pos, w, b, h) => {
      if (w > 0.01) wall(side ? axis : pos, side ? pos : axis, w, y, side, outer, b, h);
    };
    for (const [pos, width, key, mode = 'door', seal = false] of holes.sort((a, b) => a[0] - b[0])) {
      const left = pos - width / 2,
        right = pos + width / 2;
      segment((lo + left) / 2, left - lo, 0, H);
      const win = mode === 'window',
        height = win ? 2.87 : 2.82;
      if (win) segment(pos, width, 0, 0.87);
      if (mode !== 'gap') {
        const info = { key, x: side ? axis : pos, z: side ? pos : axis, y, side, width, outer, seal };
        (win ? windows : doors).push(info);
        if (win) add(info.x, info.z, side ? 0.16 : width, side ? width : 0.16, y, 2.8, 'sill');
      }
      segment(pos, width, height, H - height);
      lo = right;
    }
    segment((lo + hi) / 2, hi - lo, 0, H);
  }
  function prop(name, x, y, z, w, d, h, turn = 0) {
    props.push({ name, x, y, z, w, d, h, turn });
    if (h > 0.15) add(x, z, w, d, y, h, 'prop');
  }
  for (const l of city.lots) {
    if (l === house) continue;
    add(
      l.x - house.x,
      l.z - house.z,
      l.kind === 2 ? 18 : 16,
      l.kind === 2 ? 17 : 13,
      0,
      l.levels * H + 3,
      'house',
    );
  }
  // The apartment block has an actual lift shaft, a landing on every floor and numbered neighbors.
  for (let f = 0; f < house.levels; f++) {
    const y = f * H,
      live = !tower || f === level,
      up = duplex && f === 1;
    const sleeping = y === beds;
    layers.push({ y, live, sleeping, up });
    if (tower) {
      partition(
        y,
        false,
        11,
        -9,
        9,
        f === 0
          ? [
              [0, 2.4, 'lobby'],
              [-5.7, 2.75, 'vestibule', 'window'],
            ]
          : [
              [-5.6, 2.63, 'view' + f, 'window'],
              [0, 2.8, 'viewB' + f, 'window'],
            ],
        true,
      );
      for (const x of [-9, 9]) wall(x, 9.1, 3.8, y, true, true);
      const doorX = reverse ? 2.7 : -2.7;
      partition(y, false, 7.2, -9, 9, [
        [doorX, 1.64, 'apt' + f, 'door', true],
        [-doorX, 1.64, 'other' + f, 'door', true],
      ]);
      if (!live) add(0, 0, 17.9, 14.2, y, H, 'house');
      partition(y, true, 5.05, 7.2, 11, [[9.1, 2.23, 'lift' + f]]);
      wall(8.12, 9.1, 3.8, y, true);
    } else {
      partition(
        y,
        false,
        7.2,
        -9,
        9,
        [
          [-2.78, 2.43, 'salon' + f, 'window'],
          [0, 2.05, f ? 'loft' : 'front', f ? 'window' : 'door', true],
          [4.38, 2.44, 'kitchen' + f, 'window'],
        ],
        true,
      );
    }
    partition(
      y,
      false,
      -7.2,
      -9,
      9,
      [
        [-3.04, 2.39, 'left' + f, 'window'],
        [3.04, 2.39, 'right' + f, 'window'],
        [0, 1.76, !tower && !f ? 'back' : 'hall' + f, !tower && !f ? 'door' : 'window'],
      ],
      true,
    );
    partition(y, true, -9, -7.2, 7.2, [], true);
    partition(y, true, 9, -7.2, 7.2, !duplex ? [[-0.15, 2.26, 'east' + f, 'window']] : [], true);
    if (!live) continue;
    partition(y, false, -2.25, -9, 9, [
      [-3.08, 1.7, 'leftRoom' + f],
      [0, 2.68, null, 'gap'],
      [3.08, 1.7, 'rightRoom' + f],
    ]);
    for (const s of [-1, 1]) {
      wall(s * 1.39, -4.725, 4.95, y, true);
      const kid = s === child;
      if (sleeping) {
        const cx = s * 5.62;
        prop(kid ? 'crib' : 'bed', cx, y, -5.32, kid ? 2.14 : 3.2, 3.22, 1.14);
        prop('nightstand', cx + s * (kid ? 1.67 : 2.08), y, -6.4, 0.88, 0.89, 1.18);
        prop('closet', s * 8.35, y, -3.74, 0.97, 2.18, 2.74, s > 0 ? -1 : 1);
        prop(kid ? 'toy' : 'bench', s * 2.35, y, -6.38, 1.28, 0.83, 0.76);
      } else {
        prop(kid ? 'desk' : 'bath', s * 5.86, y, -5.99, 4.15, 1.66, 1.12);
        prop(kid ? 'shelf' : 'sink', s * 8.31, y, -3.71, 0.91, 2.45, 2.54, -s);
      }
    }
    if (up) {
      prop('desk', -5.45, y, 6.36, 3.5, 1.12, 1.04, 2);
      prop('shelf', -8.23, y, 4.49, 0.94, 3.37, 2.81, 1);
      prop('sofa', -0.26, y, 4.92, 4.31, 1.38, 1.47, 2);
    } else {
      prop('tree', tree.x, y, tree.z, 1.62, 1.68, 2.94);
      prop('sofa', -4.33, y, 5.16, 4.21, 1.39, 1.43, 2);
      prop('table', -4.18, y, 3.25, 2.02, 1.12, 0.71);
      prop('fire', -8.12, y, 2.51, 1.66, 3.43, 3.44, 1);
      prop('shelf', -8.38, y, -0.96, 0.9, 2.12, 2.94, 1);
      prop('kitchen', duplex ? 3.77 : 4.83, y, 6.47, duplex ? 2.68 : 5.58, 1.18, 1.18, 2);
      if (!duplex) prop('fridge', 8.12, y, 3.61, 1.46, 1.59, 2.81, -1);
      prop('island', 4.48, y, 3.05, duplex ? 2.3 : 3.23, 1.25, 1.2);
      partition(y, true, 2.02, -0.17, 7.2, [[2.08, 2.84, null, 'gap']]);
    }
  }
  if (duplex) {
    add(6.36, 2.95, 0.16, 6.28, 0, 2 * H, 'rail');
    add(7.69, -0.17, 2.6, 0.13, 0, H - 0.22, 'riser');
    add(7.68, 5.97, 2.56, 0.14, H, 1.24, 'rail');
  }
  if (tower) {
    partition(top, true, 5.05, 7.2, 11, [[9.1, 2.23, 'lift5']]);
    wall(8.12, 9.1, 3.8, top, true);
    wall(6.58, 7.2, 3.1, top);
    wall(6.58, 11, 3.1, top);
    for (const s of [-1, 1]) add(9 * s, 1.9, 0.21, 18.4, top, 0.95, 'rail');
    for (const z of [-7.2, 11]) add(0, z, 18.1, 0.21, top, 0.95, 'rail');
  } else {
    for (const s of [-1, 1]) add(12.87 * s, -6.2, 0.19, 22, 0, 1.63, 'fence');
    add(0, -17.2, 25.93, 0.2, 0, 1.63, 'fence');
    add(6.78, -15.4, 3.64, 2.05, 0, 1.53, 'yard');
    add(-6.28, -14.8, 2.6, 2.34, 0, 1.56, 'yard');
    for (const i of [-1, 1]) {
      add(i * 7.66, 10.4, 9.7, 0.15, 0, 1.08, 'fence');
    }
    // A separate cellar under the living room connects two hinged hatches.
    for (const x of [-11.84, -2.13]) add(x, 2.4, 0.2, 8, -H, H);
    for (const z of [-1.55, 6.35]) add(-6.98, z, 9.91, 0.2, -H, H);
    prop('cellarShelf', -8.41, -H, -0.85, 4.84, 1.12, 2.79);
    prop('crate', -6.14, -H, 4.67, 2.41, 1.53, 1.13);
    prop('crate', -9.62, -H, 4.79, 1.54, 1.31, 1.69);
    for (const [key, x, z] of [
      ['hatch', -10.63, 1.08],
      ['trap', -5.95, 1.01],
    ]) {
      doors.push({ key, x, y: 0, z, width: 1.69, side: false, hatch: true });
      add(x, z, 1.6, 1.91, 0, 0.17, 'hatch');
    }
  }
  const flue = target(-8.11, top + 3.55, 2.51);
  const chimney = target(-10.65, 0, 5.34);
  for (const w of windows) {
    w.usable = tower
      ? w.y === unit && ['left', 'right'].includes(w.key.slice(0, -1))
      : w.y === 0 && /salon|left|right/.test(w.key);
    if (!tower) {
      const variant = (seed + kind * 53) % 6;
      if (w.key === 'salon0') w.usable = variant !== 1 && variant !== 3;
      if (w.key === 'left0') w.usable = variant !== 2 && variant !== 5;
      if (w.key === 'right0') w.usable = variant !== 0 && variant !== 4;
    }
  }

  const addr = house.name + ', ' + house.number + (tower ? ' · Apto. ' + apt : '');
  return {
    bolted: !tower && (seed + kind) % 3 === 1,
    city,
    house,
    kind,
    tower,
    level,
    apt,
    child,
    duplex,
    reverse,
    unit,
    beds,
    bed,
    tree,
    top,
    dog,
    narrow,
    landing,
    addr,
    flue,
    chimney,
    walls,
    doors,
    windows,
    props,
    blocks,
    layers,
    seed,
  };
}
export function inLot(p, plan) {
  return (
    Math.abs(p.x) < 9.12 &&
    p.z > -7.2 &&
    p.z < (plan.tower ? 11 : 7.2) &&
    p.y >= -0.1 &&
    p.y < plan.top - 0.12
  );
}
export function floorAt(p, plan) {
  if (p.y < -1.8) return -H;
  if (plan.tower) return Math.round(p.y / H) * H;
  if (!plan.duplex) return 0;
  if (p.x > 6.35 && p.x < 9 && p.z >= -0.21 && p.z < 5.94) return H * clamp((5.92 - p.z) / 6.09);
  return p.y > H * 0.5 ? H : 0;
}
