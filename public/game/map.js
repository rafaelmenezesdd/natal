export function randomSource(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export const mission = {
  entrance: [0, -6.45],
  tree: [-1.7, -2.72],
  exit: [2.6, -3.7],
  sleigh: [-3.5, 9.7],
  ice: [7, 3, 3.85, 3.14],
  gifts: [
    [-1.21, 6.5],
    [7, 3],
    [-9, -2],
  ],
};

export function readMap(params) {
  return {
    seed: Number(params.get('seed') || 2412) >>> 0,
    density: Math.max(0.55, Math.min(1.5, +params.get('density') || 1)),
    buildings: Math.max(4, Math.min(10, Math.round(+params.get('buildings') || 10))),
    count: params.get('count') === '1' ? 1 : 3,
    weather: ['clear', 'storm'].includes(params.get('weather')) ? params.get('weather') : 'snow',
  };
}

export function village(seed, density = 1, buildings = 10) {
  const rng = randomSource(seed);
  const homes = [];
  for (const side of [-1, 1]) {
    for (const z of [-9, 0.5, 11]) {
      homes.push({
        x: side * (17 + rng() * 1.5),
        z: z + rng() * 2 - 1,
        angle: (-side * Math.PI) / 2,
        style: 1 + Math.floor(rng() * 3),
        scale: 0.73 + rng() * 0.21,
      });
    }
  }
  for (const x of [-12, -3, 7, 16]) {
    homes.push({
      x,
      z: 22 + rng() * 2,
      angle: Math.PI,
      style: 1 + Math.floor(rng() * 3),
      scale: 0.7 + rng() * 0.22,
    });
  }
  // Keep house 12 and the sleigh fixed. Pick two addresses first, so sparse
  // districts can always host all three missions. Use independent random streams.
  const pick = randomSource(seed ^ 0x719ab7e3);
  const right = 3 + Math.floor(pick() * 3);
  const left = Math.floor(pick() * 3);
  const destinations = [{ number: 12, door: mission.entrance, arrival: [0, -5.83], side: 0, style: 0 }];
  for (const id of [right, left]) {
    const home = homes[id];
    const side = Math.sign(home.x);
    home.number = 2 + id;
    destinations.push({
      number: home.number,
      door: [home.x - side * 1.8, home.z],
      arrival: [home.x - side * 2.26, home.z],
      side,
      style: home.style,
    });
  }
  const others = homes.filter((h) => !h.number);
  while (homes.length > buildings && others.length) {
    const [home] = others.splice(Math.floor(pick() * others.length), 1);
    homes.splice(homes.indexOf(home), 1);
  }
  const trees = [];
  for (let i = 0; i < 46 * density; i++) {
    const a = i * 2.4,
      r = 24 + rng() * 7;
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r,
      h = 3.8 + rng() * 6;
    const clear = homes.every(
      (home) =>
        Math.hypot(x - home.x + 3 * Math.sin(home.angle), z - home.z + 3 * Math.cos(home.angle)) > 5.7,
    );
    if (clear) trees.push([x, z, h]);
  }
  for (const [x, z] of [
    [-10, -10],
    [10, -9],
    [-11.3, 6],
    [11.3, 10],
    [-8, 15],
    [8, 15],
    [-6, -7],
    [11, -5.45],
  ]) {
    trees.push([x + rng() * 0.9, z, 3.2 + rng() * 3]);
  }
  return { seed, density, homes, trees, destinations };
}

export function grounds(layout) {
  const blocks = [
    [-6.521, 1.153, 1.453, 1.453],
    [...mission.sleigh, 2.21, 1.12],
    [2.494, -11.396, 4.46, 3.96],
  ];
  for (const side of [-1, 1]) {
    blocks.push([side, -7.04, 0.143, 0.153]);
    for (const z of [-4.73, 5.55, 13.85]) blocks.push([side * 2.65, z, 0.21, 0.21]);
    for (const z of [-4.55, 13.75]) blocks.push([side * 5.64, z, 2.26, 0.082]);
  }
  for (const [x, z, h] of layout.trees) {
    if (Math.abs(x) < 19 && Math.abs(z) < 19) blocks.push([x, z, 0.24 * h, 0.24 * h]);
  }
  for (const { x, z, angle, scale } of layout.homes) {
    const back = angle === Math.PI;
    blocks.push([
      x - 3 * Math.sin(angle) * scale,
      z - 3 * Math.cos(angle) * scale,
      back ? 4.4 * scale : 3.03 * scale,
      back ? 3.03 * scale : 4.4 * scale,
    ]);
  }
  return { layout, blocks, bounds: [-18.25, 18.25, -14, 17] };
}

export function livingRoom() {
  return {
    blocks: [
      [-1.7, -2.72, 0.852, 0.721],
      [-5.274, -1.9, 0.93, 1.66],
      [3.947, 0.229, 0.658, 1.854],
    ],
    bounds: [-5.77, 5.77, -4.23, 3.21],
  };
}

export function withinIce(x, z) {
  const [cx, cz, w, h] = mission.ice;
  return ((x - cx) / w) ** 2 + ((z - cz) / h) ** 2 < 1;
}

export function collide(position, world, radius) {
  const { bounds, blocks } = world;
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  position.x = clamp(position.x, bounds[0] + radius, bounds[1] - radius);
  position.z = clamp(position.z, bounds[2] + radius, bounds[3] - radius);
  for (const [x, z, w, d] of blocks) {
    const dx = position.x - x,
      dz = position.z - z;
    const overX = w + radius - Math.abs(dx),
      overZ = d + radius - Math.abs(dz);
    if (overX <= 0 || overZ <= 0) continue;
    if (overX < overZ) position.x += Math.sign(dx || 1) * overX;
    else position.z += Math.sign(dz || 1) * overZ;
  }
}
