import { assignEntries } from './entries.js';
import { mission, randomSource, readMap } from './map.js';

// Generation v2. All positions use metres. A building's angle points out of the front door.
const names = [
  'Rua dos Sinos',
  'Rua da Aurora',
  'Rua das Luzes',
  'Rua do Cedro',
  'Rua da Neve',
  'Av. Estrela',
  'Av. dos Anjos',
  'Av. do Lago',
  'Av. Polar',
  'Av. das Renas',
];
export const models = [
  'Chalé',
  'Sobrado',
  'Casa alpina',
  'Edifício Aurora',
  'Residencial Estrela',
  'Torre Polar',
];
export const modelsEN = [
  'Cottage',
  'Townhouse',
  'Alpine house',
  'Aurora flats',
  'Star residence',
  'Polar tower',
];

export function citySettings(params) {
  const { seed, density, count, weather } = readMap(params);
  const range = (name, def, min, max) =>
    Math.min(max, Math.max(min, Math.round(Number(params.get(name)) || def)));
  return {
    mode: 'city',
    seed,
    density,
    count,
    weather,
    size: range('size', 9, 9, 16) === 16 ? 16 : params.get('size') === '12' ? 12 : 9,
    towers: range('towers', 40, 15, 80),
    width: range('width', 9, 7, 12),
    height: range('height', 6, 3, 8),
  };
}

export function address(h, unit = 0, english = false) {
  return h.street + ', ' + h.number + (unit ? (english ? ' · Apt. ' : ' · Apto. ') + unit : '');
}
export function closestStreet(layout, p) {
  const all = [...layout.rows, ...layout.cols];
  let best = Infinity,
    label = '';
  for (const s of all) {
    const d = Math.abs(s.at - (s.vertical ? p.x : p.z));
    if (d < best) {
      best = d;
      label = s.name;
    }
  }
  const plaza = layout.plaza;
  if (Math.abs(p.x) < plaza.w / 2 && Math.abs(p.z) < plaza.d / 2) return 'Praça de Natal';
  return label;
}

export function cityPlan(settings) {
  const { seed, size, width, towers, height, density } = settings;
  const rng = randomSource(Math.imul(seed ^ 0x6ce426a1, 2654435761));
  const int = (n) => Math.floor(rng() * n);
  const select = (arr) => arr[int(arr.length)];
  const nx = size === 9 ? 3 : 4,
    nz = size === 16 ? 4 : 3;
  const cx = nx === 3 ? 1 : 1 + int(2),
    cz = nz === 3 ? 1 : 1 + int(2);
  function roads(n, center, vertical) {
    const pool = names.slice(vertical ? 5 : 0, vertical ? 10 : 5);
    const streets = Array.from({ length: n + 1 }, () => ({
      name: pool.splice(int(pool.length), 1)[0],
      vertical,
      at: 0,
    }));
    for (let i = 0; i < n; i++)
      streets[i + 1].at = streets[i].at + width + (i === center ? 30 + int(3) : 25 + int(11));
    const offset = (streets[center].at + streets[center + 1].at) / 2;
    for (const street of streets) street.at -= offset;
    return streets;
  }
  const cols = roads(nx, cx, true),
    rows = roads(nz, cz, false);
  const bounds = [
    cols[0].at - width / 2 - 2,
    cols.at(-1).at + width / 2 + 2,
    rows[0].at - width / 2 - 2,
    rows.at(-1).at + width / 2 + 2,
  ];
  const homes = [],
    plots = [],
    trees = [],
    cars = [],
    lamps = [],
    benches = [],
    blocks = [];
  let plaza;
  const roadHalf = width / 2;
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const x = (cols[i].at + cols[i + 1].at) / 2,
        z = (rows[j].at + rows[j + 1].at) / 2;
      const w = cols[i + 1].at - cols[i].at - width,
        d = rows[j + 1].at - rows[j].at - width;
      const plot = { x, z, w, d, i, j };
      plots.push(plot);
      for (const s of [-1, 1]) {
        const lx = x + s * (w / 2 - 0.73),
          lz = z + s * (d / 2 - 0.73);
        lamps.push({
          x: lx,
          z: lz,
          horizontal: rows[j + (s > 0 ? 1 : 0)].name,
          vertical: cols[i + (s > 0 ? 1 : 0)].name,
        });
        blocks.push([lx, lz, 0.17, 0.17]);
      }
      if (i === cx && j === cz) {
        plaza = plot;
        continue;
      }
      const north = i === cx && j === cz - 1;
      const east = i === cx + 1 && j === cz;
      const across = north || (!east && (i === cx || (j !== cz && rng() < 0.49)));
      const length = across ? w : d,
        depth = across ? d : w;
      const slots = length >= 31 && rng() < 0.8 ? 3 : 2;
      const inner = north ? 3 : slots;
      const urban = (i + j + seed) % 3 === 0;
      for (const s of [-1, 1]) {
        const lane = across ? rows[j + (s > 0 ? 1 : 0)] : cols[i + (s > 0 ? 1 : 0)];
        const n = north && s === 1 ? inner : slots;
        const lot = length / n;
        const angle = across ? (s > 0 ? 0 : Math.PI) : (s * Math.PI) / 2;
        for (let k = 0; k < n; k++) {
          const offset = (k - (n - 1) / 2) * lot;
          const first = north && s === 1 && k === 1;
          const landmark = east && s === -1 && k === 0;
          const tall =
            !first &&
            (landmark || (north && s === 1 && k === 2) || rng() < towers / 100 + (urban ? 0.12 : -0.08));
          const type = first ? int(3) : landmark ? 5 : tall ? 3 + int(3) : int(3);
          const floors = tall ? (landmark ? height : 3 + int(height - 2)) : type === 1 ? 2 : 1;
          const facade = Math.min(tall ? 11.3 : 10.1, lot - 1.2 - rng() * 0.55);
          const deep = Math.min(depth / 2 - 6.5, 6.85 + rng() * 1.56);
          const setback = 2.85 + rng() * 0.65;
          const inward = depth / 2 - setback - deep / 2;
          const bx = x + (across ? offset : s * inward),
            bz = z + (across ? s * inward : offset);
          const position = (distance) => [
            bx + (across ? 0 : s * distance),
            bz + (across ? s * distance : 0),
          ];
          const home = {
            id: homes.length,
            x: bx,
            z: bz,
            angle,
            facade,
            deep,
            floors,
            tall,
            type,
            street: lane.name,
            w: across ? facade : deep,
            d: across ? deep : facade,
            vertical: !across,
            side: s,
            style: int(8),
            door: position(deep / 2 + 1.06),
            arrival: position(deep / 2 + setback - 0.28),
            approach: position(deep / 2 + setback + roadHalf),
            variant: int(3),
            district: plots.length - 1,
          };
          const prev = homes.at(-1);
          if (k > 0 && prev.style === home.style) home.style = (home.style + 3) % 8;
          if (k > 0 && prev.type === home.type && home.tall === prev.tall) {
            home.type = (home.tall ? 3 : 0) + ((home.type + 2) % 3);
            if (!home.tall) home.floors = home.type === 1 ? 2 : 1;
          }
          homes.push(home);
          if (first) plot.guide = home.id;
          blocks.push([bx, bz, home.w / 2 + 0.07, home.d / 2 + 0.07]);
        }
      }
      // Use the unused backs of the lots for trees. Cars occupy the parking lane.
      for (let k = 0; k < Math.round(density * 2); k++) {
        const offset = (k - 1) * length * 0.286;
        const tx = x + (across ? offset : 0),
          tz = z + (across ? 0 : offset);
        trees.push([tx, tz, 3.3 + rng() * 2.36]);
        blocks.push([tx, tz, 0.54, 0.54]);
      }
      if (rng() < 0.76) {
        const vertical = rng() < 0.5;
        const ax = x + (vertical ? w / 2 + 1.18 : -w * 0.18);
        const az = z + (vertical ? -d * 0.18 : d / 2 + 1.18);
        cars.push({ x: ax, z: az, vertical, color: int(5) });
        blocks.push([ax, az, vertical ? 0.84 : 1.91, vertical ? 1.91 : 0.84]);
      }
    }
  for (const road of [...rows, ...cols]) {
    for (const side of [-1, 1]) {
      const list = homes.filter((h) => h.side === side && h.street === road.name);
      list.sort((a, b) => (road.vertical ? a.z - b.z : a.x - b.x));
      list.forEach((h, k) => (h.number = 10 + k * 2 + (side === 1 ? 1 : 0)));
    }
  }
  for (const s of [-1, 1]) {
    for (const z of [-10.7, 10.7]) {
      trees.push([s * 11.65, z, 4.45 + rng() * 2]);
      blocks.push([s * 11.65, z, 0.94, 0.94]);
    }
    benches.push([s * 7, -9.56]);
    blocks.push([s * 7, -9.56, 1.54, 0.48]);
    for (const z of [-7, 5.55]) blocks.push([s * 3.35, z, 0.2, 0.2]);
  }
  blocks.push([-6.521, 1.153, 1.53, 1.53], [...mission.sleigh, 2.21, 1.12]);
  const guide = homes[plots.find((p) => p.guide !== undefined).guide];
  const starters = homes.filter((h) => !h.tall && Math.hypot(...h.door) < 38);
  const tutorial = seed % 4 === 0 ? guide : starters[(seed >>> 2) % starters.length];
  const flats = homes.filter((h) => h.tall && h.street !== tutorial.street);
  const nearby = flats.filter((h) => Math.hypot(...h.door) < 54 && h.district !== tutorial.district);
  const tower = select(nearby.length ? nearby : flats);
  if (homes.filter((h) => !h.tall).length === 1) {
    const extra = homes.find(
      (h) => h.id !== tower.id && h.tall && h.street !== tutorial.street && h.street !== tower.street,
    );
    if (extra) Object.assign(extra, { tall: false, type: 2, floors: 1 });
  }
  const other = homes.filter(
    (h) => !h.tall && h.id !== tutorial.id && h.street !== tutorial.street && h.street !== tower.street,
  );
  const last = select(other.length ? other : homes.filter((h) => !h.tall && h.id !== tutorial.id));
  for (const h of homes) h.narrow = !h.tall && (h.id + seed) % 2 === 0;
  tutorial.narrow = seed % 2 === 0;
  last.narrow = !tutorial.narrow;
  const destinations = [tutorial, tower, last].map((h) => ({
    ...h,
    unit: h.tall ? 100 * (1 + int(h.floors - 1)) + 1 : 0,
  }));
  return assignEntries({
    version: 2,
    seed,
    width,
    rows,
    cols,
    plots,
    plaza,
    homes,
    trees,
    cars,
    lamps,
    benches,
    blocks,
    bounds,
    destinations,
  });
}

export function cityGrounds(layout) {
  return { layout, blocks: layout.blocks, bounds: layout.bounds };
}
