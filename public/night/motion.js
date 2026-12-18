import { H, clamp, smooth, dist, floorAt, inLot } from './plan.js';
const PI = Math.PI;
export const doorAt = (plan, key) => plan.doors.find((d) => d.key === key);
export const turn = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
function collision(p, x, z, w, d) {
  const dx = p.x - x,
    dz = p.z - z,
    ox = w + 0.353 - Math.abs(dx),
    oz = d + 0.353 - Math.abs(dz);
  if (ox <= 0 || oz <= 0) return;
  if (ox < oz) p.x += Math.sign(dx || 1) * ox;
  else p.z += Math.sign(dz || 1) * oz;
}
export function solid(plan, state, p) {
  for (const b of plan.blocks) {
    if (p.floor + 0.1 >= b.high || p.floor + 2 <= b.low || Math.abs(p.x - b.x) > b.w + 0.36) continue;
    collision(p, b.x, b.z, b.w, b.d);
  }
  for (const d of plan.doors) {
    if (d.hatch || Math.abs(d.y - p.floor) > 1.72) continue;
    if ((state.open[d.key] || 0) < 0.82)
      collision(p, d.x, d.z, d.side ? 0.08 : d.width / 2, d.side ? d.width / 2 : 0.08);
    else if (!d.key.startsWith('lift')) {
      // Once open the door occupies the hinge side, leaving a real gap.
      if (!d.side)
        collision(
          p,
          d.x - (d.reversed ? -1 : 1) * d.width * 0.5,
          d.z - d.width * 0.47,
          0.052,
          d.width * 0.47,
        );
    }
  }
  const { house } = plan;
  p.x = clamp(p.x, -277 - house.x, 277 - house.x);
  p.z = clamp(p.z, -331 - house.z, 331 - house.z);
}
export function walk(p, c, plan, state, dt) {
  const prev = { x: p.x, z: p.z },
    angle = c.yaw;
  p.yaw = angle;
  p.slow = c.crouch;
  const scale =
    (c.crouch ? 1.65 : c.run ? 6.85 : 3.88) *
    (p.role === 2 && p.buff > 0 ? 1.52 : 1) *
    (state.carrier === p.id && p.role !== 0 ? 0.89 : 1);
  const gain = 1 - Math.exp(-dt * 16);
  p.vx += ((c.x * Math.cos(angle) - c.z * Math.sin(angle)) * scale - p.vx) * gain;
  p.vz += ((c.x * Math.sin(angle) + c.z * Math.cos(angle)) * scale - p.vz) * gain;
  p.x += dt * p.vx;
  p.z += dt * p.vz;
  solid(plan, state, p);
  p.floor = floorAt({ ...p, y: p.floor }, plan);
  p.vy -= dt * 16;
  p.jump = Math.max(0, p.jump + dt * p.vy);
  if (!p.jump) p.vy = 0;
  p.y = p.floor + p.jump;
  const d = dist(prev, p);
  p.speed = d / dt;
  p.step += d;
  p.walked += d;
}
export const pinPosition = (time, pin) => 0.5 + 0.48 * Math.sin(time * (2.18 + 0.24 * pin) + pin * 0.43);
export const pinGoal = (seed, pin) => 0.22 + ((seed + pin * 73) % 57) / 100;
export function anchors(l) {
  return [-1, 1].map((s) => ({
    x: s * 3.04,
    z: -6.48,
    y: l.top,
    key: (s < 0 ? 'left' : 'right') + l.level,
  }));
}
export function focus(l, s, p) {
  const own = s.carrier === p.id,
    roof = p.floor === l.top && l.tower;
  if (p.ride || p.puzzle || p.roof || s.phase !== 'play') return null;
  const actions = [];
  function near(point, kind, r, info = {}) {
    const d = dist(point, p);
    if (d > r || Math.abs(p.floor - (point.y || 0)) > 1.45) return;
    const alignment =
      ((point.x - p.x) * Math.sin(p.yaw) - (point.z - p.z) * Math.cos(p.yaw)) / Math.max(0.01, d);
    if (alignment < -0.27 && d > 0.95 && !['lift', 'return', 'gift', 'pull'].includes(kind)) return;
    actions.push({
      kind,
      d:
        d -
        0.63 * alignment -
        (kind === 'deliver' ? (p.hold === 'toy' && info.index === p.toy ? 1.68 : 0.749) : 0),
      point,
      ...info,
    });
  }
  if (s.parcel) near(s.parcel, 'gift', 1.93);
  if (s.gifts) {
    for (const box of s.gifts) {
      if (!box.done && box.owner === p.id && (!box.i || (p.z < -2.34 && p.x * l.child > 1.5)))
        near(box.point, 'deliver', box.i ? 1.89 : 2.46, { index: box.i });
    }
  } else if (s.drops === 2) near(l.landing, 'return', 4.63);
  if (own && s.drops < 2 && (!s.drops || p.z < -2.25)) near(s.drops ? l.bed : l.tree, 'deliver', 2.41);
  if (s.stuck !== null && p.id !== s.stuck && s.helper === null && !s.bot)
    near({ x: 0, z: 8 }, 'pull', 3.71);
  if (!l.tower && !s.players.some((q) => q.ride?.type === 'chimney' || q.roof))
    near(l.chimney, 'chimney', 1.98);
  if (roof) for (const a of anchors(l)) near(a, 'rope', 2.24, { key: a.key });
  if (l.tower) {
    const floor = Math.round(p.floor / H);
    if (p.x > 5.07 && p.x < 8.1 && p.z > 7.24 && p.z < 10.94)
      return { kind: 'lift', point: { x: 7.5, z: 8.8, y: p.floor } };
    if (s.lift !== floor || s.liftTo !== null)
      near({ x: 5.05, y: p.floor, z: 9.1 }, 'call', 2.46, { floor });
  }
  for (const d of l.doors) {
    const key = d.key;
    if (key.startsWith('lift')) continue;
    if (d.hatch) {
      if (p.floor >= 0 && (key === 'trap') !== inLot(p, l)) continue;
      const point = { ...d, y: p.floor < 0 ? -H : 0 };
      near(point, 'hatch', 2.22, { key });
      continue;
    }
    const other = key.startsWith('other') || (key.startsWith('apt') && key !== 'apt' + l.level);
    const lock = d.seal && !s.unlocked && p.z > d.z;
    if (key === 'back' && l.bolted && p.z < d.z && !(s.open.back > 0)) near(d, 'barred', 2.1, { key });
    else if (other || lock) near(d, other ? 'wrong' : 'lock', 2.29, { key });
    else if ((s.open[key] || 0) < 0.995) near(d, 'push', 2.03, { key });
    else if (d.seal && !s.unlocked && p.z < d.z) near(d, 'unbolt', 2.17, { key });
  }
  for (const w of l.windows)
    if (w.usable && (!l.tower || p.hang === w.key))
      near(w, s.gifts && !(s.open[w.key] > 0.985) ? 'sash' : 'window', 2.12, { key: w.key });
  return actions.sort((a, b) => a.d - b.d)[0] || null;
}
export function animateRide(p, l, s, dt) {
  const f = p.ride;
  f.t += dt;
  const t = clamp(f.t / f.duration),
    ease = (from, to) => smooth((t - from) / (to - from));
  const lerp = (a, b, x) => a + (b - a) * x;
  if (f.type === 'rappel') {
    const w = l.windows.find((w) => w.key === f.key);
    p.x = lerp(f.start.x, w.x, ease(0, 0.29));
    p.z = lerp(f.start.z, -8.67, ease(0, 0.3));
    p.y = lerp(l.top, w.y, ease(0.25, 1)) + 0.86 * Math.sin(PI * clamp(t / 0.36));
    p.yaw = turn(f.start.yaw, PI, ease(0, 0.45));
    if (t === 1) {
      p.floor = w.y;
      p.hang = f.key;
      p.ride = null;
      return true;
    }
  } else if (f.type === 'window' || f.type === 'rope') {
    const w = l.windows.find((w) => w.key === f.key),
      roping = f.type === 'rope';
    const side = f.start.z > w.z ? 1 : -1;
    const sign = roping ? -1 : side;
    const rise = roping ? 0.58 : s.gifts ? 0.18 : 0.32;
    const open = ease(roping ? 0.45 : 0, rise);
    s.open[w.key] = Math.max(s.open[w.key] || 0, open);
    const over = ease(rise, 1);
    const out = roping ? ease(0, 0.14) : ease(0, 0.33);
    const down = roping ? ease(0.14, 0.49) : 1;
    p.x = lerp(f.start.x, w.x, out);
    p.z =
      lerp(f.start.z, w.z + sign * (roping ? 1.57 : 1.26), out) -
      sign * (roping ? 2.86 : w.key === 'salon0' && sign > 0 ? 2.08 : 2.72) * over;
    const y = lerp(f.start.y, w.y, down);
    p.y =
      y +
      Math.min(1, ease(rise, rise + (1 - rise) * 0.29) * 1.21) * (1 - ease(0.84, 1)) * 1.04 +
      (roping ? 0.42 * Math.sin(Math.PI * clamp(t / 0.14)) : 0);
    p.yaw = turn(f.start.yaw, sign === 1 ? 0 : PI, out);
    p.floor = w.y;
  } else if (f.type === 'hatch') {
    const d = doorAt(l, f.key),
      down = f.start.y >= 0;
    s.open[f.key] = Math.max(s.open[f.key] || 0, ease(0, 0.26));
    const a = ease(0, 0.35),
      b = ease(0.3, 0.76),
      c = ease(0.73, 1);
    p.x = lerp(f.start.x, d.x, a) + (down ? 0 : d.key === 'trap' ? 1.51 : 0) * c;
    p.z = lerp(f.start.z, d.z, a) + (down ? 1.58 : d.key === 'trap' ? 0 : 1.63) * c;
    p.y = down ? -H * b : -H * (1 - b);
    p.floor = down ? -H : 0;
    p.yaw = turn(f.start.yaw, PI, a);
  } else if (f.type === 'chimney' || f.type === 'climb') {
    const h = l.flue,
      help = f.type === 'climb',
      jam = !help && p.role === 0 && l.narrow;
    const a = ease(0, 0.36),
      b = ease(0.33, 0.6),
      c = ease(0.62, 1);
    const tx = h.x + (help ? 1.19 : 0);
    p.x = lerp(f.start.x, tx, b);
    p.z = lerp(f.start.z, h.z, b);
    p.y = h.y * a + Math.sin(b * PI) * 0.94;
    p.yaw = turn(f.start.yaw, PI / 2, b);
    if (help || jam) p.y -= c * (help ? 0.46 : 0.87);
    else {
      p.y *= 1 - c;
      p.x += ease(0.907, 1) * 1.86;
    }
    p.floor = 0;
    if (t === 1 && (help || jam)) {
      p.roof = help ? 'helper' : 'stuck';
      if (jam) {
        s.stuck = p.id;
        s.rescueAt = s.time;
        s.pull = 0;
      }
    }
  } else if (f.type === 'pop') {
    const a = smooth(t);
    p.x = lerp(f.start.x, -10.61, a);
    p.z = lerp(f.start.z, 5.53, a);
    p.y = (1 - a) * f.start.y + Math.sin(t * PI) * 3.22;
    p.floor = 0;
    p.yaw = f.start.yaw + 2 * PI * a;
  }
  if (t === 1) {
    if (!p.roof) {
      p.y = p.floor;
      solid(l, s, p);
    }
    p.ride = null;
    return true;
  }
  return false;
}
export function begin(p, type, key, duration) {
  p.ride = { type, key, t: 0, duration, start: { x: p.x, y: p.y, z: p.z, yaw: p.yaw } };
  p.jump = p.vx = p.vy = p.vz = p.speed = 0;
}
function sees(n, p, l, s) {
  const x = p.x - n.x,
    z = p.z - n.z,
    d = Math.hypot(x, z);
  if (
    Math.abs(p.y - n.y) > 1.65 ||
    d > (p.slow ? 4.61 : 7.13) ||
    (p.role === 3 && p.buff > 0) ||
    !n.watching
  )
    return false;
  if (d > 0.95 && x * Math.sin(n.angle) + z * Math.cos(n.angle) < 0.51 * d) return false;
  const blocked = (bx, bz, w, h) => {
    for (let i = 1; i < 24; i++)
      if (Math.abs(n.x + (x * i) / 24 - bx) < w + 0.06 && Math.abs(n.z + (z * i) / 24 - bz) < h + 0.06)
        return true;
    return false;
  };
  for (const b of l.blocks) {
    if (b.high < n.y + 1 || b.low > n.y + 1.4 || Math.abs(b.x - p.x) > 10 || Math.abs(b.z - p.z) > 10)
      continue;
    if (b.type === 'prop' && b.h === undefined && Math.abs(n.x - b.x) < b.w && Math.abs(n.z - b.z) < b.d)
      continue;
    if (blocked(b.x, b.z, b.w, b.d)) return false;
  }
  for (const b of l.doors)
    if (
      !(s.open[b.key] > 0.72) &&
      !b.hatch &&
      Math.abs(b.y - n.y) < 1 &&
      blocked(b.x, b.z, b.side ? 0.1 : b.width / 2, b.side ? b.width / 2 : 0.1)
    )
      return false;
  return true;
}
export function sleeper(l, kid) {
  const side = kid ? l.child : -l.child;
  return {
    kid,
    side,
    x: side * 5.62,
    y: l.beds,
    z: -5.74,
    angle: 0,
    rise: 0,
    stand: 0,
    clock: 0,
    watching: false,
  };
}
export function investigate(l, s, dt) {
  for (const n of s.people) {
    if (n.clock < 0) {
      n.clock = Math.min(-0.001, n.clock + dt);
      if (n.clock >= -0.001) n.clock = 0.001;
      continue;
    }
    if (!n.clock) continue;
    n.clock += dt;
    const d = n.side,
      door = (d === -1 ? 'leftRoom' : 'rightRoom') + Math.round(l.beds / H);
    const path = [
      [0, 5.62, -5.74, 0, 0],
      [1.38, 5.62, -5.74, 0, 0],
      [2.56, 5.62, -5.47, 1, 0],
      [3.87, 3.58, -4.89, 1, 1],
      [5.43, 3.08, -3.24, 1, 1],
      [6.77, 3.08, -3.24, 1, 1],
      [8.07, 3.08, -1.16, 1, 1],
      [9.53, 1.38, -0.91, 1, 1],
      [11.55, 0.46, 1.48, 1, 1],
      [14.2, 0.32, 4.92, 1, 1],
      [16.43, 0.32, 4.92, 1, 1],
      [19.27, 0.45, -0.84, 1, 1],
      [21.19, 3.08, -1.02, 1, 1],
      [22.61, 3.08, -3.14, 1, 1],
      [24.65, 3.47, -4.88, 1, 1],
      [25.9, 5.62, -5.47, 1, 0],
      [27.5, 5.62, -5.74, 0, 0],
    ];
    if (n.bunk) {
      path[0][1] = path[1][1] = path[2][1] = path[15][1] = path[16][1] = Math.abs(n.bunk.x);
      path[3][1] = path[14][1] = Math.abs(n.bunk.x);
      path[3][2] = path[14][2] = -3.6;
      for (let k = 9; k <= 12; k++) path[k][1] += (n.bunk.index || 0) * 0.32;
    }
    const t = n.clock;
    if (t >= 27.5) {
      Object.assign(n, sleeper(l, n.kid));
      if (n.bunk) n.x = n.bunk.x;
      if (!s.people.some((a) => a !== n && a.side === n.side && a.clock > 0)) s.open[door] = 0;
      continue;
    }
    let j = 1;
    while (path[j][0] < t) j++;
    const a = path[j - 1],
      b = path[j],
      u = smooth((t - a[0]) / (b[0] - a[0]));
    const val = (k) => a[k] + (b[k] - a[k]) * u;
    n.x = val(1) * d;
    n.z = val(2);
    n.rise = val(3);
    n.stand = val(4);
    const angle = Math.atan2((b[1] - a[1]) * d, b[2] - a[2]);
    n.angle = turn(n.angle, angle + Math.sin(t * 1.97) * 0.56, 1 - Math.exp(-dt * 3.82));
    n.watching = t > 3.13 && t < 25.75;
    n.motion = Math.hypot(b[1] - a[1], b[2] - a[2]) > 0 ? Math.sin(u * PI) : 0;
    if (t >= 5.36 && t < 23.43) s.open[door] = Math.max(s.open[door] || 0, smooth((t - 5.36) / 1.38));
  }
  for (const p of s.players) {
    const n = s.people.find((n) => sees(n, p, l, s));
    p.exposure = clamp(p.exposure + dt * (n ? 1.24 : -1.63));
    if (p.exposure === 1 && n) {
      s.phase = 'lost';
      s.caught = n.kid ? 'A criança viu a equipe.' : 'Um morador viu a equipe.';
    }
  }
}
