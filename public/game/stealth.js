import { Delivery } from './simulation.js';
import { localPoint, chimneyHeight, flight, animateEntry } from './entries.js';
export const nurseryDoor = [0.15, -3.85];
export function household() {
  return { heat: 0, awake: 0, child: 0, warn: false, calm: 0 };
}
export function decay(signals, dt) {
  for (const a of signals.values()) {
    a.heat = Math.max(0, a.heat - 0.158 * dt);
    if (a.heat < 0.39) a.warn = false;
    a.calm = Math.max(0, a.calm - dt);
    if (a.awake && (a.awake += dt) > 15) a.awake = 0;
    if (a.child && (a.child += dt) > 11) a.child = 0;
  }
}
const stops = [
  [0.15, -4.6],
  [0.15, -3.64],
  [0.42, -1.16],
  [1.93, -0.71],
  [1.97, 2.26],
  [0.34, 0.23],
  [-1.59, -0.43],
  [0.41, -1.6],
  [0.15, -4.61],
];
export function watcher(a, bed) {
  if (!a) return null;
  if (bed) {
    const t = a.child;
    if (!t) return null;
    return {
      child: true,
      x: -3.26,
      z: -3.19,
      yaw: 1.02 + 0.93 * Math.sin(t * 1.25),
      seeing: t > 2.25,
      range: 6.8,
    };
  }
  if (!a.awake) return null;
  const u = Math.min(7.999, Math.max(0, (a.awake - 1.24) / 1.71));
  const i = Math.floor(u),
    [x, z] = stops[i],
    [x2, z2] = stops[i + 1],
    s = Math.min(1, (u - i) * 1.22);
  return {
    x: x + (x2 - x) * s,
    z: z + (z2 - z) * s,
    yaw: Math.atan2(x2 - x, z2 - z) + 0.46 * Math.sin(u * 5),
    range: 5.42,
    seeing: a.awake > 3.1,
  };
}
export function visible(w, p, blocks, crouched) {
  if (!w?.seeing) return false;
  const x = p.x - w.x,
    z = p.z - w.z,
    d = Math.hypot(x, z);
  if (d > w.range * (crouched ? 0.7 : 1)) return false;
  if (d > 0.95 && x * Math.sin(w.yaw) + z * Math.cos(w.yaw) < 0.54 * d) return false;
  for (const [bx, bz, bw, bd] of blocks) {
    if (Math.abs(w.x - bx) <= bw && Math.abs(w.z - bz) <= bd) continue;
    for (let i = 0.1; i < 1; i += 0.08)
      if (Math.abs(w.x + i * x - bx) < bw && Math.abs(w.z + i * z - bz) < bd) return false;
  }
  return true;
}

export class NightDelivery extends Delivery {
  reset() {
    super.reset();
    this.actorId ??= 0;
    this.signals = new Map();
    this.rescue = { id: null, helper: null, pull: 0, bot: false };
    this.bedroom = false;
    this.roof = null;
    this.push = null;
    this.exposure = 0;
    this.skillTime = this.cooldown = 0;
    this.notice = '';
  }
  get signal() {
    if (!this.home || this.lobby) return null;
    return this.signalFor(this.home.id, this.unit);
  }
  signalFor(id, unit = 0) {
    const key = id + '/' + unit;
    if (!this.signals.has(key)) this.signals.set(key, household());
    return this.signals.get(key);
  }
  get resident() {
    return this.cellar ? null : watcher(this.signal, this.bedroom);
  }
  get disguised() {
    return this.actorId === 3 && this.skillTime > 0;
  }
  sound(amount, a = this.signal) {
    if (!a || this.done) return;
    if (a.calm > 0) amount *= 0.13;
    if (this.actorId === 1 && this.crouch) amount *= 0.52;
    a.heat = Math.min(1, a.heat + amount);
    this.noise = a.heat;
    if (a.heat >= 0.62 && !a.warn) {
      a.warn = true;
      this.events.push('warning');
    }
    if (a.heat >= 1) {
      if (!a.awake) {
        a.awake = 0.001;
        this.events.push('investigate');
      }
      if (this.bedroom && !a.child) {
        a.child = 0.001;
        this.events.push('child');
      }
    }
  }
  noticeSight(dt) {
    const a = this.signal;
    this.noise = a?.heat || 0;
    this.alert = a?.awake ? 1 : 0;
    const w = this.resident;
    const seen = !this.disguised && visible(w, this.player, this.world.blocks, this.crouch);
    this.exposure = Math.min(1, Math.max(0, this.exposure + dt * (seen ? 1.32 : -1.72)));
    if (this.exposure >= 1) {
      this.done = this.failed = true;
      this.awakened = 1;
      this.notice = w?.child ? 'child' : 'adult';
      this.events.push('awake');
    }
  }
  skill() {
    if (this.cooldown || this.flight || this.push) return;
    if (this.actorId === 0) {
      if (!this.signal) return;
      this.signal.calm = 6;
      this.signal.heat = 0;
    }
    if (this.actorId === 1) {
      if (!this.lockTarget) return;
      this.unlock(this.lockTarget);
    }
    if (this.actorId === 2 && this.inside) return;
    if (this.actorId === 3 && !this.signal) return;
    this.skillTime = 5;
    this.cooldown = 19;
    this.events.push('skill');
  }
  get rescueHouse() {
    const id = this.rescue.id;
    return id === null ? null : this.grounds.layout.homes[id];
  }
  get roofAlarm() {
    return !this.inside && this.rescueHouse && this.actorId !== 0;
  }
  get roofHome() {
    return this.roof ? this.grounds.layout.homes[this.roof.id] : null;
  }
  get canHelp() {
    if (!this.roofAlarm || this.rescue.helper !== null || this.rescue.bot || this.roof || this.flight)
      return false;
    const h = this.rescueHouse;
    return Math.hypot(this.player.x - h.door[0], this.player.z - h.door[1]) < 3.6;
  }
  callRescue() {
    if (
      this.roof?.kind === 'stuck' &&
      this.rescue.helper === null &&
      (!this.team || this.roof.t >= 12)
    ) {
      this.rescue.bot = true;
      this.events.push('rescue');
    } else if (this.canHelp) {
      this.rescue.helper = this.actorId;
      this.flight = flight(this.player, this.rescueHouse, 'chimney');
      this.flight.help = true;
      this.events.push('chimney');
    }
  }
  rooftop(dt, input) {
    const r = this.rescue,
      p = this.player;
    if (this.flight) {
      const f = this.flight,
        { h, kind } = f;
      const done = animateEntry(p, f, dt);
      if (kind === 'chimney' && f.t >= 0.88 && (f.help || (this.actorId === 0 && h.narrow))) {
        this.flight = null;
        this.roof = { kind: f.help ? 'helper' : 'stuck', id: h.id, t: 0 };
        if (!f.help) {
          Object.assign(r, { id: h.id, pull: 0, helper: null, bot: false });
          this.sound(0.66, this.signalFor(h.id));
          this.events.push('stuck');
        }
        p.speed = p.vy = 0;
      } else if (done) {
        this.flight = null;
        this.teleport(h, 0, false, kind);
      }
      return;
    }
    const a = this.roof,
      h = this.roofHome;
    a.t += dt;
    const helper = a.kind === 'helper';
    let [x, z] = localPoint(h, -0.291 * h.facade, -1.07);
    const H = chimneyHeight(h);
    if (helper && r.id === h.id && input.push) {
      r.pull += dt * (this.actorId === 2 ? 0.99 : 0.59);
      if (input.run) {
        r.pull += dt * 0.86;
        this.sound(dt * 0.72, this.signalFor(h.id));
      }
    }
    if (!helper && r.bot && a.t > 1.8) r.pull += dt * 0.47;
    if (!a.pop && (r.pull >= 1 || r.id !== h.id)) {
      a.pop = 0.001;
      if (!helper) {
        this.events.push('pop');
        this.sound(0.36, this.signalFor(h.id));
        r.id = null;
        r.bot = false;
        r.helper = null;
      }
    }
    const side = helper ? 1.12 : 0;
    [x, z] = localPoint(h, -0.291 * h.facade + side, -1.07);
    p.x = x;
    p.z = z;
    p.yaw = h.angle + (helper ? -Math.PI / 2 : 0);
    p.y = H + (helper ? -0.44 : -0.79 + Math.sin(a.t * 14) * 0.068 + 0.44 * Math.min(1, r.pull));
    if (a.pop) {
      a.pop += dt;
      const t = Math.min(1, a.pop / 1.65),
        s = t * t * (3 - 2 * t);
      p.y = (1 - s) * p.y + Math.sin(t * Math.PI) * 4.36;
      p.x += (h.arrival[0] - x + side) * s;
      p.z += (h.arrival[1] - z) * s;
      p.yaw += Math.PI * 4 * s;
      if (t === 1) {
        this.roof = null;
        Object.assign(p, {
          x: h.arrival[0],
          z: h.arrival[1],
          grounded: true,
          y: 0,
          vy: 0,
          vx: 0,
          vz: 0,
        });
        this.events.push('land');
      }
    }
  }
}
