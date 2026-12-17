// Rasterize the same collision boxes as the player. A reverse flood from a
// destination can be reused as the player moves through the whole city.
export function streetNetwork({ bounds, blocks }) {
  const [x0, x1, z0, z1] = bounds;
  const width = Math.ceil(x1 - x0) + 1,
    depth = Math.ceil(z1 - z0) + 1;
  const walls = new Uint8Array(width * depth);
  const index = (x, z) => Math.round(x - x0) + Math.round(z - z0) * width;
  const coords = (i) => [(i % width) + x0, Math.floor(i / width) + z0];
  for (const [cx, cz, rx, rz] of blocks) {
    for (let z = Math.ceil(cz - rz - z0 - 0.55); z <= cz + rz - z0 + 0.55; z++)
      for (let x = Math.ceil(cx - rx - x0 - 0.55); x <= cx + rx - x0 + 0.55; x++)
        if (x >= 0 && z >= 0 && x < width && z < depth) walls[z * width + x] = 1;
  }
  for (let x = 0; x < width; x++) walls[x] = walls[x + width * (depth - 1)] = 1;
  for (let y = 0; y < depth; y++) walls[y * width] = walls[y * width + width - 1] = 1;
  function nearby(x, z) {
    const id = index(x, z);
    if (!walls[id]) return id;
    let best = Infinity,
      chosen = -1;
    for (let j = -4; j <= 4; j++)
      for (let i = -4; i <= 4; i++) {
        const k = id + j * width + i;
        if (walls[k] !== 0) continue;
        const [u, v] = coords(k);
        const d = (u - x) ** 2 + (v - z) ** 2;
        if (d < best) {
          best = d;
          chosen = k;
        }
      }
    return chosen;
  }
  const next = new Int32Array(walls.length),
    queue = new Int32Array(walls.length);
  let root = -1;
  const adjacent = [-1, 1, -width, width];
  function target(x, z) {
    const end = nearby(x, z);
    if (end === root) return;
    next.fill(-1);
    root = end;
    next[root] = root;
    queue[0] = root;
    let size = 1;
    for (let k = 0; k < size; k++) {
      const a = queue[k];
      for (const step of adjacent) {
        const b = a + step;
        if (walls[b] || next[b] !== -1) continue;
        next[b] = a;
        queue[size++] = b;
      }
    }
  }
  function path(player, goal) {
    target(goal.x, goal.z);
    let current = nearby(player.x, player.z);
    if (next[current] < 0) return [];
    const route = [[player.x, player.z]];
    let dir = 0;
    while (current !== root) {
      const step = next[current] - current;
      if (step !== dir) route.push(coords(current));
      dir = step;
      current = next[current];
    }
    route.push(coords(current), [goal.x, goal.z]);
    return route;
  }
  return {
    path,
    reachable(x, z) {
      return next[nearby(x, z)] >= 0;
    },
    target,
  };
}
