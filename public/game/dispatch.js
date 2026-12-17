import { assignEntries, animateEntry, flight } from './entries.js';
import { Delivery } from './simulation.js';
import { mission, livingRoom } from './map.js';

export const lobbyExit = [3.38, -3.79],
  lift = [-2.73, -3.79];
export function roomPlan(variant) {
  if (variant === 'cellar')
    return {
      bounds: [-5.72, 5.72, -4.2, 3.58],
      blocks: [
        [-5.21, 0.96, 0.53, 1.83],
        [0.59, -2.69, 0.77, 1.65],
        [3.794, -3.76, 1.29, 0.56],
        [-2.71, 2.612, 1.227, 0.58],
      ],
      exit: [-3.26, -3.22],
      spawn: [3.43, 2.06],
    };
  if (variant === 'lobby')
    return {
      bounds: [-5.76, 5.76, -4.24, 3.23],
      blocks: [
        [0.47, -3.87, 0.858, 0.618],
        [-4.99, 1.421, 0.75, 1.4],
        [4.945, 1.479, 0.69, 1.448],
      ],
      exit: lobbyExit,
      spawn: [3.22, -1.77],
    };
  const plan = livingRoom();
  plan.tree = [mission.tree, [-3.58, -2.55], [-3.7, 0.55]][variant];
  plan.exit = mission.exit;
  plan.spawn = [2.56, -2.236];
  plan.blocks[0] = [...plan.tree, 0.85, 0.72];
  if (variant === 1) plan.blocks.splice(1, 1, [-5.33, -0.36, 0.709, 3.23], [-2.06, 1.46, 1.144, 0.803]);
  if (variant === 2) plan.blocks.splice(1, 1, [-3.74, -3.609, 1.339, 0.93], [-0.33, -3.926, 1.29, 0.57]);
  return plan;
}
const position = ([x, z]) => ({ x, z });
const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
function interaction(kind, coord, p, r = 1.85) {
  const goal = position(coord);
  return { kind, goal, ready: distance(p, goal) < r };
}

// Unlike the village, any front door can be visited, with or without a parcel.
// Scenes are shared by template. A parcel keeps its logical address independently.
export class CityDelivery extends Delivery {
  constructor(grounds, makeRoom = roomPlan, count = 3) {
    super(grounds, null, count);
    this.makeRoom = makeRoom;
    this.cache = new Map();
  }
  reset() {
    this.round = this.round ?? 0;
    if (this.done && !this.failed) {
      this.round++;
      assignEntries(this.grounds.layout, this.round);
    }
    super.reset();
    this.home = null;
    this.unit = 0;
    this.room = null;
    this.cellar = false;
    this.flight = null;
    this.choice = 0;
  }
  get world() {
    return this.inside ? this.room : this.grounds;
  }
  get lobby() {
    return !this.cellar && !!this.home?.tall && !this.unit;
  }
  get entry() {
    return this.goalHome?.routes[this.choice];
  }
  get goalHome() {
    return this.held ? this.destinations[this.held.id] : null;
  }
  get rightDoor() {
    return this.home && this.goalHome?.id === this.home.id;
  }
  get rightRoom() {
    return this.rightDoor && this.unit === this.goalHome.unit;
  }
  get nearest() {
    let closest = null,
      best = Infinity;
    for (const h of this.grounds.layout.homes) {
      const d = distance(this.player, position(h.door));
      if (d < best) {
        best = d;
        closest = h;
      }
    }
    return { h: closest, d: best };
  }
  get task() {
    const p = this.player;
    if (!this.inside) {
      const base = super.task;
      const { h, d } = this.nearest;
      if (this.held) {
        const target = this.goalHome;
        const close = target.routes
          .map((r) => ({ ...r, d: distance(p, position(r.point)) }))
          .sort((a, b) => a.d - b.d)[0];
        if (close.d < 1.51) {
          return {
            kind: 'enter',
            home: target,
            method: close.kind,
            goal: position(close.point),
            ready: true,
          };
        }
        if (h.id === target.id || d >= 1.91)
          return {
            kind: 'enter',
            home: target,
            method: this.entry.kind,
            goal: position(this.entry.point),
            ready: false,
            locked: h.id === target.id && d < 1.91 && !h.tall,
          };
      }
      if (d < 1.91) {
        if (this.held) return { ...interaction('enter', h.door, p, 1.91), home: h };
        if (!base.ready) return { ...base, inspect: h };
      }

      return base;
    }
    const parcel = this.gifts.find((g) => g.status === 'free' && g.inside);
    if (parcel) return { kind: 'pick', goal: parcel, ready: distance(p, parcel) < 1.87 };
    if (this.cellar) return interaction('stairs', this.room.exit, p, 1.78);
    if (this.lobby) {
      const elevator = interaction('lift', lift, p, 2.17);
      const out = interaction('leave', lobbyExit, p, 2.25);
      if (elevator.ready) return elevator;
      if (out.ready && (!this.held || !this.rightDoor)) return out;
      if (this.rightDoor) return elevator;
      if (!this.held && distance(p, elevator.goal) < distance(p, out.goal)) return elevator;
      return out;
    }
    if (this.held && this.rightRoom) return interaction('deliver', this.room.tree, p, 2.19);
    return interaction(this.unit ? 'down' : 'leave', this.room.exit, p, 2.04);
  }
  teleport(home, unit = 0, fromLift = false, entry = 'front') {
    this.cellar = entry === 'cellar';
    this.home = home;
    this.inside = !!home;
    this.unit = unit;
    if (home) {
      const variant = this.cellar
        ? 'cellar'
        : this.lobby
          ? 'lobby'
          : home.tall
            ? 2
            : home.type === 1
              ? 1
              : home.type === 0
                ? 0
                : home.variant % 2;
      const style = (home.style + Math.floor(unit / 100)) % 4;
      const key = typeof variant === 'string' ? variant : variant + '-' + style;
      if (!this.cache.has(key)) this.cache.set(key, this.makeRoom(variant, style));
      this.room = this.cache.get(key);
    }
    let where = home ? (fromLift ? [-2.66, -1.91] : this.room.spawn) : this.lastHome.arrival;
    if (entry === 'window') where = [0.84, -2.41];
    if (entry === 'back' || entry === 'stairs') where = home.tall ? [0.2, 1.96] : [1.32, 2.362];
    if (entry === 'chimney') where = this.room.tree[0] === -1.7 ? [-3.565, -0.93] : [-0.45, -1.86];
    Object.assign(this.player, position(where), {
      y: 0,
      yaw: home ? (fromLift ? Math.PI / 2 : -Math.PI / 2) : this.lastHome.angle,
      vx: 0,
      vy: 0,
      vz: 0,
      grounded: true,
    });
    this.alert = this.noise = this.slide = 0;
    this.warned = false;
    this.events.push('door');
    if (entry === 'window') this.sound(0.32);
    if (entry === 'chimney') {
      this.player.y = 1.23;
      this.player.grounded = false;
      this.player.vy = -0.54;
    }
    if (home && this.held && (!this.rightDoor || (this.unit && !this.rightRoom)))
      this.events.push('wrong');
  }
  goTo(unit) {
    if (
      !this.lobby ||
      this.task.kind !== 'lift' ||
      !this.task.ready ||
      !Number.isInteger(unit) ||
      unit % 100 !== 1 ||
      unit < 101 ||
      unit > 100 * (this.home.floors - 1) + 1
    )
      return false;
    this.teleport(this.home, unit);
    return true;
  }
  sound(amount) {
    if (!this.lobby) super.sound(amount);
  }
  tick(dt, input) {
    if (!this.flight) return super.tick(dt, input);
    this.time += dt;
    if (animateEntry(this.player, this.flight, dt)) {
      const { h, kind } = this.flight;
      this.flight = null;
      this.teleport(h, 0, false, kind);
    }
  }
  action(code) {
    if (this.done || this.flight) return;
    if (code === 'KeyF' && !this.inside && this.held) {
      this.choice = 1 - this.choice;
      this.events.push('route');
      return;
    }
    if (code === 'KeyE') {
      const { kind, ready, home, inspect, method, locked } = this.task;
      if (locked) {
        this.events.push('locked');
        return;
      }
      if (kind === 'pick' && ready) this.choice = 0;
      if (inspect) {
        this.lastHome = inspect;
        this.teleport(inspect);
        return;
      }
      if (!ready) return;
      if (kind === 'enter') {
        this.lastHome = home;
        if (method && method !== 'front') {
          this.flight = flight(this.player, home, method);
          this.events.push(method);
        } else this.teleport(home);
        return;
      }
      if (kind === 'stairs') {
        const carriedNoise = this.noise;
        this.teleport(this.home, 0, false, 'stairs');
        if (!this.lobby) this.noise = carriedNoise;
        return;
      }
      if (kind === 'leave') {
        this.teleport(null);
        return;
      }
      if (kind === 'lift') {
        this.events.push('lift');
        return;
      }
      if (kind === 'down') {
        this.teleport(this.home, 0, true);
        return;
      }
    }
    super.action(code);
    if (code === 'KeyR' && this.inside) {
      Object.assign(this.player, position(this.room.spawn));
      for (const g of this.gifts)
        if (g.inside && g.status === 'free') Object.assign(g, position(this.room.spawn));
    }
  }
}
