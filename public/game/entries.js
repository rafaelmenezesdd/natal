import { randomSource } from './map.js';
import { streetNetwork } from './route.js';

export const entrances = {
  pt: {
    back: 'Porta dos fundos',
    window: 'Janela',
    chimney: 'Chaminé',
    cellar: 'Porão',
    front: 'Portaria',
    door: 'Porta da frente',
    stairs: 'Subir a escada',
    locked: 'Porta trancada. Use a gazua ou outro acesso.',
    quiet: 'Passos leves. Há gente dormindo lá em cima.',
    route: 'Acesso',
    change: 'Trocar acesso',
    or: ' ou ',
    fly: 'Subindo até a chaminé!',
    hop: 'Saltando pela janela!',
    below: 'Desça pelo alçapão',
    climb: 'Chegue à escada do porão',
  },
  en: {
    back: 'Back door',
    window: 'Window',
    chimney: 'Chimney',
    cellar: 'Basement',
    front: 'Lobby',
    door: 'Front door',
    stairs: 'Go upstairs',
    locked: 'Locked. Use your magic pick or another entrance.',
    quiet: 'Quiet footsteps. Someone is asleep upstairs.',
    route: 'Entry',
    change: 'Change entry',
    or: ' or ',
    fly: 'Up to the chimney!',
    hop: 'Through the window!',
    below: 'Use the hatch',
    climb: 'Reach the basement stairs',
  },
};

// Local right/forward axes match the building transform, including west-facing lots.
export function localPoint(h, u, v) {
  const c = Math.cos(h.angle),
    s = Math.sin(h.angle);
  return [h.x + u * c + v * s, h.z - u * s + v * c];
}
export function entrance(h, kind) {
  const z = h.deep / 2;
  switch (kind) {
    case 'window':
      return localPoint(h, 0.342 * h.facade, z + 1.33);
    case 'chimney':
    case 'cellar':
      return localPoint(h, -0.335 * h.facade, z + 1.622);
    case 'back':
      return localPoint(h, 0, -z - 1.231);
    default:
      return h.door;
  }
}
export function chimneyHeight(h) {
  return h.type === 1 ? 10.66 : 7.8;
}
export function assignEntries(layout, round = 0) {
  const rng = randomSource(Math.imul(layout.seed ^ 0x618eb741, 0x9e3779b1));
  const left = rng() < 0.5 ? ['chimney', 'cellar'] : ['cellar', 'chimney'];
  const right = rng() < 0.5 ? ['back', 'window'] : ['window', 'back'];
  // A retry repeats the current round. After a win, deal another pair of
  // entries for each parcel without rebuilding the city or changing its seed.
  if (round % 2) left.reverse();
  if (round % 4 >= 2) right.reverse();
  const network = streetNetwork(layout);
  network.target(0, 9);
  let house = 0;
  for (const h of layout.destinations) {
    const routes = h.tall
      ? ['front', rng() < 0.5 !== Boolean(round % 2) ? 'back' : 'cellar']
      : [left[house], right[house++]];
    if (!h.tall && rng() < 0.5) routes.reverse();
    if (!h.tall && !routes.includes('chimney')) routes.push('chimney');
    h.routes = routes.map((kind) => {
      if (kind === 'chimney' && routes.includes('cellar')) {
        const point = [
          localPoint(h, -h.facade * 0.32, -h.deep / 2 - 1.48),
          localPoint(h, -h.facade / 2 - 1.2, 0),
        ].find((p) => network.reachable(...p));
        if (point) return { kind, point };
      }
      if (!network.reachable(...entrance(h, kind))) kind = h.tall ? 'cellar' : 'window';
      return { kind, point: entrance(h, kind) };
    });
  }
  return layout;
}
export function flight(p, h, kind) {
  return {
    kind,
    h,
    t: 0,
    x: p.x,
    z: p.z,
    duration: kind === 'chimney' ? 2.28 : kind === 'back' ? 0.51 : 0.92,
  };
}
export function animateEntry(p, route, dt) {
  route.t = Math.min(1, route.t + dt / route.duration);
  const { kind, h, t } = route;
  const smooth = (x) => x * x * (3 - 2 * x);
  const clamp = (x) => Math.min(1, Math.max(0, x));
  let to,
    d = smooth(t),
    y;
  if (kind === 'chimney') {
    const H = chimneyHeight(h);
    const rise = clamp(t / 0.49);
    const arc = clamp((t - 0.45) / 0.36);
    const fall = clamp((t - 0.81) / 0.19);
    to = localPoint(h, -0.291 * h.facade, -1.07);
    d = smooth(arc);
    y = H * smooth(rise) + 1.35 * Math.sin(arc * Math.PI) - 3.5 * fall * fall;
    p.yaw = h.angle + Math.PI + 2 * Math.PI * rise;
  } else if (kind === 'window') {
    to = localPoint(h, 0.342 * h.facade, h.deep / 2 - 0.87);
    y = 2.11 * Math.sin(t * Math.PI * 0.87);
    p.yaw = h.angle + Math.PI;
  } else if (kind === 'cellar') {
    to = entrance(h, kind);
    d = smooth(clamp(t * 2.4));
    y = -3.36 * clamp((t - 0.38) / 0.62) ** 2;
  } else {
    to = localPoint(h, 0, -h.deep / 2 + 0.99);
    y = 0;
    p.yaw = h.angle;
  }
  p.x = route.x + (to[0] - route.x) * d;
  p.z = route.z + (to[1] - route.z) * d;
  p.vy = (y - p.y) / dt;
  p.y = y;
  p.grounded = kind === 'back';
  p.speed = kind === 'back' ? 3 : 0;
  return t === 1;
}
