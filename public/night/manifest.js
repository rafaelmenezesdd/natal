import { plan, H, dist, tools } from './plan.js';
export const seats = ['Piloto', 'Banco de trás', 'Rena • Faísca', 'Rena • Brisa'];
export const labels = {
  bike: 'Bicicleta',
  doll: 'Boneca',
  bear: 'Ursinho',
  rocket: 'Foguete',
  train: 'Trem',
  kit: 'Saco mágico',
  pick: 'Gazua',
  rope: 'Corda',
  ball: 'Bolinha',
  tarp: 'Lona',
};
export const stock = [
  ...tools,
  ['tarp', 'Lona de neve', 30],
  ['large', 'Saco maior', 70],
  ['extra', 'Segundo saco', 95],
];
export const limits = { pick: 3, rope: 1, ball: 3, tarp: 1, large: 1, extra: 1 };
export const capacity = (p) => 2 + p.large + 2 * p.extra;
export const packed = (s, p) => s.gifts?.filter((g) => g.owner === p.id && !g.done) || [];
export const letters = [
  'Lia',
  'Miguel',
  'Clara',
  'Sofia',
  'Davi',
  'Theo',
  'Alice',
  'Luís',
  'Nina',
  'Gael',
  'Helena',
  'Luna',
  'Bento',
  'Olívia',
  'Raul',
  'Ana',
];
export const families = ['Andrade', 'Dias', 'Santos', 'Carvalho', 'Silva', 'Lima', 'Rocha', 'Alves'];
export function offer(seed, kind, rank) {
  const number = rank < 3 ? rank + 1 : 1 + ((rank - 3 + (seed % 2)) % 3),
    start = (seed + kind * 5 + rank * 3) >>> 0;
  const names = Array.from({ length: number }, (_, i) => letters[(start + 7 * i) % letters.length]);
  const family = families[(start + kind) % families.length];
  const toys = ['doll', 'bear', 'rocket', 'train'];
  const list = ['bike', ...names.map((_, i) => toys[(rank + kind + i) % 4])];
  if (rank % 2 && names.length > 1) {
    const last = list.pop();
    list.unshift(last);
  }
  return {
    names,
    family,
    list,
    seconds: 240 + kind * 60 + number * 60,
    reward: 45 + number * 20 + kind * 10,
  };
}
// Shared layout for the walkable lodge, outdoor forecourt and general store.
export const startPoint = { x: 0, z: 15, y: 0 };
export const atShop = (p) => Math.abs(p.x) < 6.1 && p.z > 22.85 && p.z < 32;
export const atHome = (p) => Math.abs(p.x) < 10.2 && p.z < 8.1 && p.z > -9.1;
export const atBoard = (p) => dist(p, { x: 5.2, z: -7.45 }) < 3.55;
export const atMirror = (p) => dist(p, { x: -8.8, z: 2.5 }) < 2.8;
export const aboard = (p) => Number.isInteger(p.seat) && p.seat >= 0;
export const nearSled = (s, p) => dist(s.sled, p) < 5.6 && Math.abs((p.floor || 0) - s.sled.y) < 1.42;
export const lodge = { house: { x: 0, z: 0 }, doors: [], blocks: [], top: 6 };
const block = (x, z, w, d) => lodge.blocks.push({ x, z, w: w / 2, d: d / 2, low: 0, high: 6 });
for (const [width, rear, front] of [
  [10, -9, 8],
  [6, 32, 23],
]) {
  block(0, rear, width * 2, 0.3);
  for (const a of [-1, 1]) {
    block(a * width, (rear + front) / 2, 0.32, Math.abs(rear - front));
    block((a * (width + 1.75)) / 2, front, width - 1.75, 0.31);
  }
}
for (const args of [
  [0, -8.03, 4.5, 2],
  [-5, -5.15, 3.9, 4],
  [5.2, -8.13, 5.5, 1.46],
  [-9.25, 1.5, 1.5, 8],
  [9.12, -2, 1.72, 11],
  [5, 3.05, 5.3, 1.68],
  [-5, 4.7, 4.85, 2],
  [0, 15, 4, 2.2],
  [4.2, 15, 2.3, 3.3],
  [1.5, 29.4, 6.21, 1],
  [-5.25, 27, 1.37, 7.08],
  [5.25, 26, 1.37, 5],
  [0, 31.45, 10, 1.17],
  [-2.66, 26.45, 1.23, 3.7],
  [2.52, 26.48, 1.21, 2.3],
])
  block(...args);
export function winterPlan(seed, kind, rank = 0) {
  const l = plan(seed, kind),
    job = (l.job = offer(seed, kind, rank));
  l.rank = rank;
  // Keep each bedroom door against its inner wall, clear of the foot of the bed.
  for (const door of l.doors) if (door.key.startsWith('leftRoom')) door.reversed = true;
  const n = job.names.length;
  l.bunks = Array.from({ length: n }, (_, i) => ({
    x: l.child * (5.62 + (i - (n - 1) / 2) * 1.56),
    z: -5.62,
    y: l.beds,
  }));
  if (n > 1) {
    const clear = (o) => o.x * l.child > 1.4 && o.z < -2.6 && Math.abs((o.low ?? o.y) - l.beds) < 0.2;
    l.props = l.props.filter((o) => !clear(o));
    l.blocks = l.blocks.filter((b) => b.type !== 'prop' || !clear(b));
    l.bunks.forEach((a, i) => {
      l.props.push({ ...a, name: 'crib', w: 1.36, d: 2.77, h: 1.14, turn: 0, childIndex: i });
      l.blocks.push({ type: 'prop', x: a.x, z: a.z, w: 0.68, d: 1.37, low: a.y, high: a.y + 1.14 });
    });
  }
  l.targets = [l.tree, ...l.bunks.map((b) => ({ ...b, z: -3.38 }))];
  if (!l.tower) {
    l.blocks.push({ type: 'prop', x: -3.264, z: 4.934, w: 0.732, d: 0.732, low: -H, high: -H + 2.5 });
    l.blocks.push({ type: 'yard', x: 0, z: -16.45, w: 4.61, d: 0.56, low: 0, high: 1.45 });
  }
  const options = l.city.lots
    .filter((a) => a !== l.house && a.s === -1 && a.line === l.house.line)
    .sort((a, b) => Math.abs(Math.abs(a.x - l.house.x) - 59) - Math.abs(Math.abs(b.x - l.house.x) - 59));
  const lot = options[0],
    x = lot.x - l.house.x,
    z = lot.z - l.house.z;
  l.depot = { x, z: z + 4, y: 0, id: lot.id, street: lot.name, number: lot.number };
  l.blocks = l.blocks.filter((b) => b.type !== 'house' || b.x !== x || b.z !== z);
  const add = (x, z, w, d, h = 2) =>
    l.blocks.push({ x, z, w: w / 2, d: d / 2, low: 0, high: h, type: 'station' });
  add(x, z - 4.7, 18, 9, 6);
  for (const i of [-1, 1]) {
    add(x + i * 9, z + 4.6, 0.24, 10);
    add(x + i * 5.78, z + 9.45, 6.43, 0.21);
    add(i * 2.23, l.tower ? 12.64 : 8.84, 0.52, 0.52);
  }
  return l;
}
export function cargo(l) {
  return l.job.list.map((kind, i) => ({
    kind,
    i,
    owner: -1,
    done: false,
    tag: l.job.names[i - 1] || 'Árvore',
    point: l.targets[i],
  }));
}
export function fill(s, p) {
  let space = capacity(p) - packed(s, p).length;
  for (const g of s.gifts)
    if (!g.done && g.owner === -1 && space > 0) {
      g.owner = p.id;
      space--;
    }
}
export function held(s, p) {
  if (p.seat >= 0 || p.roof) return null;
  if (p.ride?.type === 'rappel' || p.hang) return 'rope';
  if (p.ride) return null;
  if (p.puzzle) return 'pick';
  if (p.hold === 'toy')
    return s.gifts?.find((a) => a.i === p.toy && a.owner === p.id && !a.done)?.kind || 'kit';
  if (p.hold === 'kit') return s.phase === 'lobby' ? null : 'kit';
  return p[p.hold] > 0 || p.pose > 0 ? p.hold : null;
}
