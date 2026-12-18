import { H, road, dist, clamp, smooth } from './plan.js';
import { aboard, nearSled } from './manifest.js';

export const street = (l, x, line = l.house.line) => road(l.city.lanes[line], x + l.house.x) - l.house.z;
export const laneDist = (l, v) => {
  let best = Infinity;
  for (const a of l.city.lanes) {
    const x = v.x + l.house.x,
      z = v.z + l.house.z;
    best = Math.min(best, Math.abs(a.vertical ? x - road(a, z) : z - road(a, x)));
  }
  return best;
};
export function motion(l, time, i, walking = false) {
  const lane = i < 5 ? l.house.line : (i - 5) % 7,
    j = i < 5 ? i : i + 3;
  const sign = j % 2 ? -1 : 1;
  const worldX =
    (((((i < 5 ? l.house.x : 0) +
      (i < 5 ? (walking ? [11, 62, -46, -22, 100] : [-12, 19, -70, 92, 56])[i] : i * 42) +
      sign * time * (walking ? 1.42 + (i % 3) * 0.11 : 7.4 + (i % 4)) +
      1568) %
      448) +
      448) %
      448) -
    224;
  const x = worldX - l.house.x,
    z = street(l, x, lane) + sign * (walking ? 6 : 2.13);
  const dx = sign * 0.35,
    dz = street(l, x + dx, lane) - street(l, x, lane);
  return { x, z, y: 0, yaw: Math.atan2(dx, dz) };
}
export function roof(l, v) {
  if (l.tower && Math.abs(v.x) < 8.4 && v.z < 10.6 && v.z > -7.5)
    return { x: -1.6, z: 1.7, y: l.top, main: true };
  for (const h of l.city.lots)
    if (h.kind === 2 && h.id !== l.house.id && h.id !== l.depot.id) {
      const x = h.x - l.house.x,
        z = h.z - l.house.z;
      if (Math.abs(v.x - x) < 9.3 && Math.abs(v.z - z) < 8.8)
        return { x, z: z - 4.35 * h.s, y: H * h.levels + 0.45, hook: { x: x + 3, z: z - h.s * 12, y: 0 } };
    }
  return null;
}
export function landing(l, v) {
  const top = roof(l, v);
  if (top) return { ...top, name: 'Cobertura', yaw: Math.PI / 2 };
  if (!l.tower && Math.abs(v.x) < 11.9 && v.z < -8 && v.z > -17)
    return { x: -1.65, z: -12.7, y: 0, name: 'Quintal', yaw: Math.PI / 2 };
  if (dist(v, l.depot) < 15) return null;
  if (Math.abs(v.x) < 12 && v.z > -11 && v.z < (l.tower ? 17 : 14)) return null;
  for (const a of l.blocks)
    if (a.type === 'house' && Math.abs(v.x - a.x) < a.w + 4.95 && Math.abs(v.z - a.z) < a.d + 4.95)
      return null;
  const next = { x: v.x, z: v.z, y: 0, name: laneDist(l, v) < 9 ? 'Via pública' : 'Clareira', yaw: v.yaw };
  const line = l.city.lanes.find(
    (k) => !k.vertical && Math.abs(street(l, v.x, l.city.lanes.indexOf(k)) - v.z) < 9,
  );
  if (line) {
    const z = road(line, v.x + l.house.x) - l.house.z;
    next.z = z + (v.z > z ? 4.4 : -4.4);
    next.yaw = Math.sin(v.yaw) > 0 ? Math.PI / 2 : -Math.PI / 2;
  }
  return next;
}
export function roadView(l, a, b, height = 1.65) {
  const n = Math.max(1, Math.ceil(dist(a, b) / 0.49));
  for (const q of [
    ...l.blocks,
    ...l.doors
      .filter((d) => !d.hatch && d.y < 1 && !d.side)
      .map((d) => ({ type: 'wall', low: 0, high: 2.8, w: d.width / 2, d: 0.1, x: d.x, z: d.z })),
  ]) {
    if (
      q.low > height ||
      q.high < height ||
      !['house', 'station', 'wall', 'fence', 'yard'].includes(q.type)
    )
      continue;
    if (
      q.x + q.w < Math.min(a.x, b.x) ||
      q.x - q.w > Math.max(a.x, b.x) ||
      q.z + q.d < Math.min(a.z, b.z) ||
      q.z - q.d > Math.max(a.z, b.z)
    )
      continue;
    for (let i = 1; i < n; i++)
      if (
        Math.abs(a.x + ((b.x - a.x) * i) / n - q.x) < q.w + 0.035 &&
        Math.abs(a.z + ((b.z - a.z) * i) / n - q.z) < q.d + 0.035
      )
        return false;
  }
  return true;
}
export function canSee(l, a, b, r, field = -0.1, h = 1.56) {
  const d = dist(a, b);
  if (d > r || Math.abs((a.y || 0) - (b.y || 0)) > 2.3) return false;
  if (d > 2.7 && ((b.x - a.x) * Math.sin(a.yaw) + (b.z - a.z) * Math.cos(a.yaw)) / d < field) return false;
  return roadView(l, a, b, h);
}
export function startFleet(l) {
  const a = l.landing;
  return {
    x: a.x,
    y: 23,
    z: a.z,
    yaw: a.x < 0 ? Math.PI / 2 : -Math.PI / 2,
    air: true,
    speed: 0,
    lean: 0,
    vy: 0,
    cover: false,
    mode: 'safe',
    grace: 9,
    heat: 0,
    report: null,
    patrol: { x: -72, z: street(l, -72) + 2, yaw: Math.PI / 2, dir: 1 },
    guard: { x: l.depot.x, z: l.depot.z + 2, yaw: 0 },
    hook: null,
  };
}
export function board(g, p, slot) {
  const s = g.s,
    v = s.sled;
  if (
    !aboard(p) &&
    (!nearSled(s, p) ||
      v.air ||
      v.cover ||
      v.mode === 'depot' ||
      v.mode === 'tow' ||
      p.ride ||
      p.roof ||
      p.puzzle ||
      p.menu ||
      p.jump)
  )
    return;
  if (s.launch > 0) return;
  const free = Array.from({ length: 4 }, (_, i) => i).filter((i) => !s.players.some((q) => q.seat === i));
  if (slot === 'random') {
    const choices = free;
    slot = (choices.length ? choices : free)[Math.floor(Math.random() * (choices.length || free.length))];
  }
  if (slot == null) slot = free[0];
  if (!Number.isInteger(slot) || slot < 0 || slot > 3 || p.seat === slot) return;
  const other = s.players.find((q) => q.seat === slot);
  if (other) {
    if (!aboard(p) || v.air || !(p.seat === 0 || other.swap === p.id)) {
      if (aboard(p) && !v.air) {
        p.swap = other.id;
        g.event(
          'chime',
          'Troca solicitada. Selecione o assento ' + (p.seat + 1) + ' para aceitar.',
          other.id,
        );
      }
      return;
    }
    other.seat = p.seat;
    other.swap = null;
  }
  p.swap = null;
  p.seat = slot;
  p.vx = p.vz = p.speed = p.jump = 0;
  p.push = null;
  g.event('door', '', p.id);
}
export function hopOff(g, p) {
  const s = g.s,
    v = s.sled;
  if (!aboard(p) || v.air || s.launch > 0) return;
  const h = v.hook || v;
  Object.assign(p, {
    x: h.x + (v.hook ? 0 : Math.cos(v.yaw) * 2.41),
    z: h.z + (v.hook ? 0 : Math.sin(v.yaw) * 2.41),
    y: h.y,
    floor: h.y,
    seat: -1,
    yaw: v.yaw,
    vx: 0,
    vz: 0,
    swap: null,
  });
  if (v.hook) p.zip = { from: { x: v.x, y: v.y + 1, z: v.z }, t: 0 };
  if (s.phase === 'lobby') {
    p.z = 12.2;
    p.x = 0;
  }
}
export function pilot(g, p, key) {
  const s = g.s,
    v = s.sled,
    l = g.l;
  if (key === 'KeyF') {
    if (!aboard(p)) {
      if (v.hook && !v.air && !v.cover && p.floor === 0 && dist(p, v.hook) < 3) {
        Object.assign(p, { x: v.x, z: v.z, y: v.y, floor: v.y });
        board(g, p);
        return;
      }
      if (v.mode === 'depot' && nearSled(s, p)) {
        if (Math.abs(p.x - l.depot.x) > 8.5 || p.z > l.depot.z + 5.1 || p.jump)
          return g.event('locked', 'Entre pelo portão da delegacia.', p.id);
        if (p.guardRisk > 0.25)
          return g.event('warning', 'Espere o guarda olhar para o outro lado.', p.id);
        v.mode = 'safe';
        v.grace = 12;
        v.guard.alert = 0;
        for (const q of s.players) q.guardRisk = 0;
        s.recovered++;
        g.event('unlocked', 'Trenó recuperado. Decole agora!');
      }
      if (v.cover && nearSled(s, p)) return g.event('locked', 'Retire a lona com T.', p.id);
      return board(g, p);
    }
    if (!v.air) return hopOff(g, p);
    if (p.seat !== 0 || v.descent) return;
    const point = landing(l, v);
    if (!point) return g.event('locked', 'Sem espaço para pousar. Tente uma rua ou cobertura.', p.id);
    v.descent = {
      point,
      x: v.x,
      y: v.y,
      z: v.z,
      yaw: v.yaw,
      t: 0,
      duration: 1.06 + Math.abs(v.y - point.y) * 0.039,
    };
    v.speed = 0;
    return;
  }
  if (
    key === 'KeyT' &&
    s.phase === 'play' &&
    !aboard(p) &&
    nearSled(s, p) &&
    !v.air &&
    v.mode !== 'depot'
  ) {
    if (!p.tarp && !v.cover) return g.event('locked', 'Compre uma lona no mercado.', p.id);
    v.cover = !v.cover;
    p.hold = 'tarp';
    p.pose = 0.59;
    g.event('window', v.cover ? 'Trenó coberto. Viaturas ainda podem ver a lona.' : 'Lona retirada');
    return;
  }
  if (p.seat === 0 && key === 'Space' && !v.air) {
    if (s.phase === 'lobby') {
      if (s.players.some((q) => !aboard(q))) return g.event('locked', 'Aguarde todos embarcarem.');
      if (!s.launch) {
        s.launch = 0.01;
        g.event('chimney', 'Próxima parada • ' + g.preview.addr);
      }
    } else {
      v.air = true;
      v.vy = 6.5;
      v.hook = null;
      v.pad = null;
      v.lift = 1.65;
      v.speed = 0;
      g.event('chimney');
    }
  }
}
export function syncSeats(s) {
  for (const p of s.players)
    if (aboard(p)) {
      const v = s.sled;
      p.x = v.x;
      p.z = v.z;
      p.y = p.floor = v.y;
      p.yaw = v.yaw;
    }
}
function steer(g, dt) {
  const s = g.s,
    v = s.sled,
    l = g.l;
  const driver = s.players.find((q) => q.seat === 0);
  if (!driver && s.players.every(aboard) && s.players.length) s.players[0].seat = 0;
  const c = driver && driver.age < 0.72 ? g.inputs.get(driver.id) : { x: 0, z: 0 };
  if (v.descent) {
    const a = v.descent,
      b = a.point;
    a.t += dt;
    const k = smooth(a.t / a.duration);
    for (const key of ['x', 'y', 'z']) v[key] = a[key] + (b[key] - a[key]) * k;
    v.yaw = a.yaw + Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)) * k;
    v.lean *= 1 - dt * 4;
    if (k >= 1) {
      v.air = false;
      v.vy = 0;
      v.lean = 0;
      v.pad = b.name;
      v.hook = b.hook || null;
      v.descent = null;
      v.grace = 7;
      g.event('land', 'Pouso • ' + b.name + '   F para descer');
    }
  } else {
    const k = 1 - Math.exp(-dt * 3.8);
    v.lean += (-c.x * 0.31 - v.lean) * k;
    v.yaw += dt * c.x * 1.73;
    v.speed += (-c.z * (c.run ? 34 : 17) - v.speed) * k;
    v.lift = Math.max(0, (v.lift || 0) - dt);
    const x = v.x + Math.sin(v.yaw) * v.speed * dt,
      z = v.z - Math.cos(v.yaw) * v.speed * dt;
    const minY = (a, b) => {
      let floor = 3.8;
      for (const h of l.city.lots) {
        const dx = Math.abs(a + l.house.x - h.x),
          dz = Math.abs(b + l.house.z - h.z);
        if (dx < 14.7 && dz < 14.6) floor = Math.max(floor, h.levels * H + (h.kind === 2 ? 4.5 : 6.4));
      }
      return floor;
    };
    const floor = minY(x, z);
    const height = v.lift > 0 ? 13 : c.up ? 10 : c.crouch ? -9 : 0;
    v.vy += (height - v.vy) * k;
    v.y = clamp(v.y + dt * v.vy, Math.min(floor, v.y + dt * 12), 56);
    if (v.y >= floor - 0.05 || (v.lift <= 0 && v.y > minY(v.x, v.z) - 0.1)) {
      v.x = clamp(x, -254 - l.house.x, 254 - l.house.x);
      v.z = clamp(z, -305 - l.house.z, 305 - l.house.z);
    }
  }
  syncSeats(s);
}
function sighting(g, source) {
  const v = g.s.sled;
  v.mode = 'report';
  v.report = { x: v.x, z: v.z, source, time: source === 'Viatura' ? 9 : 18 };
  v.heat = 0;
  g.event(
    'warning',
    source === 'Viatura' ? 'A patrulha avistou o trenó!' : 'Um pedestre denunciou o trenó!',
  );
}
export function traffic(g, dt) {
  const s = g.s,
    v = s.sled,
    l = g.l,
    a = v.patrol,
    station = l.depot;
  if (v.air) steer(g, dt);
  const r = v.report,
    now = s.time;
  if (v.search) {
    v.search.left -= dt;
    if (v.search.left <= 0) v.search = null;
    else if (!v.air && v.mode === 'safe' && v.y < 1 && dist(v.search, v) < 7) {
      v.search = null;
      sighting(g, 'Viatura');
      g.event('warning', 'A polícia ainda está procurando aqui. Mude de lugar!');
      return;
    }
  }
  const target = r ? r.x : v.search ? v.search.x : a.x + a.dir * 30;
  const side = clamp((target - a.x) * 0.85, -1, 1);
  a.x += dt * (r ? 14 : 8.4) * side;
  if (!r && Math.abs(a.x) > 117) a.dir = -Math.sign(a.x);
  a.z = street(l, a.x) + 2.1;
  a.yaw = Math.atan2(
    Math.sign(side || a.dir),
    Math.sign(side || a.dir) * (street(l, a.x + 0.5) - street(l, a.x - 0.5)),
  );
  v.grace = Math.max(0, v.grace - dt);
  const b = v.guard;
  b.x = station.x + Math.sin(now * 0.59) * 6.9;
  b.z = station.z + 3.6;
  b.yaw = Math.atan2(Math.cos(now * 0.59), Math.sin(now * 0.78) * 0.68);
  if (v.mode === 'tow') {
    v.tow += dt;
    const t = smooth(v.tow / 4.5);
    v.x = v.from.x + (station.x - v.from.x) * t;
    v.z = v.from.z + (station.z - v.from.z) * t;
    v.y = Math.sin(t * Math.PI) * 28;
    if (t >= 1) {
      Object.assign(v, { mode: 'depot', yaw: Math.PI / 2, y: 0, cover: false });
      g.event('locked', 'Apreendido • Recupere o trenó na delegacia.');
    }
    return;
  }
  if (v.mode === 'depot') {
    for (const p of s.players) {
      const watch =
        Math.abs(p.x - station.x) < 9.3 &&
        p.z < station.z + 5.97 &&
        canSee(l, b, p, p.slow ? 4.05 : 8.65, 0.43);
      p.guardRisk = clamp((p.guardRisk || 0) + dt * (watch ? 0.9 : -1.29));
      if (p.guardRisk >= 1) {
        s.phase = 'lost';
        s.caught = 'O guarda flagrou a equipe no pátio.';
      }
    }
    b.alert = Math.max(0, ...s.players.map((p) => p.guardRisk));
    return;
  }
  if (r) {
    r.time -= dt;
    if ((v.air && v.y > 3) || dist(r, v) > 7) {
      v.search = { x: r.x, z: r.z, left: Math.max(r.time, 12) };
      v.report = null;
      v.mode = 'safe';
      v.grace = 10;
      g.event('chime', 'A patrulha perdeu o rastro.');
      return;
    }
    if (r.time <= 0) {
      if (v.cover && laneDist(l, v) > 9) {
        v.mode = 'safe';
        v.report = null;
        v.grace = 12;
        g.event('chime', 'A patrulha foi embora.');
        return;
      }
      for (const q of s.players)
        if (aboard(q)) {
          v.air = false;
          hopOff(g, q);
        }
      v.mode = 'tow';
      v.from = { x: v.x, z: v.z };
      v.tow = 0;
      v.report = null;
      v.cover = false;
      v.air = false;
      v.descent = null;
      g.event('locked', 'Apreensão • A caminho da delegacia');
    }
    return;
  }
  if (v.air || v.y > 1 || v.grace || laneDist(l, v) > 14) return;
  const seen = canSee(l, a, v, v.cover ? 13 : 22, -0.38);
  let pass = false;
  if (!v.cover)
    for (let i = 0; i < 12 && !pass; i++) pass = canSee(l, motion(l, now, i, true), v, 11.5, -0.27);
  v.heat = clamp(v.heat + dt * (seen ? 0.83 : pass ? 0.36 : -0.29));
  if (v.heat >= 1) sighting(g, seen ? 'Viatura' : 'Pedestre');
}
