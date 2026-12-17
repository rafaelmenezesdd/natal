import { collide, mission, withinIce } from './map.js';

function at([x, z]) {
  return { x, y: 0, z };
}
function distance(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}
const exit = at(mission.exit),
  tree = at(mission.tree),
  sleigh = at(mission.sleigh);

export class Delivery {
  constructor(grounds, room, count = 3) {
    this.grounds = grounds;
    this.rooms = Array.isArray(room) ? room : [room];
    this.destinations = grounds.layout.destinations;
    this.count = count;
    this.reset();
  }

  reset() {
    this.player = { ...at([0, 9]), yaw: Math.PI, vy: 0, vx: 0, vz: 0, grounded: true };
    this.gifts = mission.gifts.slice(0, this.count).map((spot, id) => ({
      ...at(spot),
      id,
      inside: false,
      status: 'free',
      vx: 0,
      vy: 0,
      vz: 0,
    }));
    this.held = null;
    this.inside = false;
    this.delivered = 0;
    this.noise = 0;
    this.alert = 0;
    this.time = 0;
    this.address = 0;
    this.slips = 0;
    this.awakened = 0;
    this.done = false;
    this.failed = false;
    this.warned = false;
    this.steps = 0;
    this.walked = 0;
    this.wave = 0;
    this.slide = 0;
    this.crouch = false;
    this.events = [];
  }

  get world() {
    return this.inside ? this.rooms[this.address] || this.rooms[0] : this.grounds;
  }

  get task() {
    const player = this.player;
    if (this.inside) {
      if (this.held) return { kind: 'deliver', goal: tree, ready: distance(player, tree) < 2.42 };
      const gift = this.gifts.find((g) => g.inside && g.status === 'free');
      if (gift) return { kind: 'pick', goal: gift, ready: distance(player, gift) < 1.78 };
      return { kind: 'leave', goal: exit, ready: distance(player, exit) < 2 };
    }
    if (this.held) {
      const destination = this.destinations[this.held.id],
        door = at(destination.door);
      return {
        kind: 'enter',
        goal: door,
        number: destination.number,
        ready: distance(player, door) < 2.15,
      };
    }
    if (this.delivered === this.count)
      return { kind: 'finish', goal: sleigh, ready: distance(player, sleigh) < 3.35 };
    const free = this.gifts.filter((g) => g.status === 'free' && !g.inside);
    const gift = free.sort((a, b) => distance(a, player) - distance(b, player))[0];
    if (!gift) return { kind: 'assist', goal: sleigh, ready: false };
    return { kind: 'pick', goal: gift, ready: distance(player, gift) < 1.82 };
  }

  sees(gift) {
    return gift.inside === this.inside;
  }
  sound(amount) {
    if (this.inside && !this.alert) {
      this.noise = Math.min(1, this.noise + amount);
      if (this.noise >= 0.62 && this.noise < 1 && !this.warned) {
        this.warned = true;
        this.events.push('warning');
      }
      if (this.noise >= 1) {
        this.failed = this.done = true;
        this.awakened++;
        this.alert = 3;
        this.events.push('awake');
      }
    }
  }

  moveDoor(inside) {
    this.inside = inside;
    if (inside) this.address = this.held?.id ?? 0;
    const destination = this.destinations[this.address];
    Object.assign(this.player, at(inside ? [2.6, -2.4] : destination.arrival), {
      yaw: inside ? -Math.PI / 2 : (-destination.side * Math.PI) / 2,
      vx: 0,
      vz: 0,
      vy: 0,
      grounded: true,
    });
    this.noise = 0;
    this.alert = 0;
    this.events.push('door');
  }

  action(code) {
    if (this.done) return;
    const p = this.player;
    if (code === 'Space' && p.grounded) {
      p.vy = this.held?.id === 1 ? 4.09 : 5.88;
      p.grounded = false;
      this.events.push('jump');
    }
    if (code === 'KeyB') this.wave = 1.65;
    if (code === 'KeyR') {
      Object.assign(p, at(this.inside ? [1, -0.5] : [0, 9]), { vx: 0, vz: 0, vy: 0, grounded: true });
      for (const gift of this.gifts) {
        if (gift.status === 'free' && this.sees(gift))
          Object.assign(gift, at(gift.inside ? [0, 0] : mission.gifts[gift.id]), {
            vx: 0,
            vy: 0,
            vz: 0,
          });
      }
      this.events.push('reset');
    }
    if (code === 'KeyQ' && this.held) {
      const gift = this.held;
      const power = gift.id === 1 ? 2.4 : 5.83;
      Object.assign(gift, {
        status: 'free',
        inside: this.inside,
        x: p.x,
        y: p.y + 1.2,
        z: p.z,
        vx: Math.sin(p.yaw) * power,
        vz: Math.cos(p.yaw) * power,
        vy: 2.47,
      });
      this.held = null;
      this.events.push('throw');
    }
    if (code !== 'KeyE') return;
    const { kind, goal, ready } = this.task;
    if (!ready) return;
    switch (kind) {
      case 'pick':
        goal.status = 'held';
        this.held = goal;
        this.sound(0.08);
        this.events.push('pick');
        break;
      case 'enter':
        this.moveDoor(true);
        break;
      case 'leave':
        this.moveDoor(false);
        break;
      case 'deliver':
        this.held.status = 'delivered';
        this.held.inside = true;
        this.delivered++;
        this.held = null;
        this.wave = 0.8;
        this.events.push('delivered');
        break;
      case 'finish':
        this.done = true;
        this.events.push('complete');
    }
  }

  tick(dt, input) {
    if (this.done) return;
    this.time += dt;
    this.wave = Math.max(0, this.wave - dt);
    this.alert = Math.max(0, this.alert - dt);
    this.slide = Math.max(0, this.slide - dt);
    this.noise = Math.max(0, this.noise - dt * 0.158);
    if (this.noise < 0.39) this.warned = false;
    const p = this.player;
    const ice = !this.inside && withinIce(p.x, p.z);
    this.crouch = !!input.crouch && p.grounded;
    const speed =
      (this.crouch ? 1.48 : input.run ? 6.59 : 3.715) *
      (this.held?.id === 1 && this.actorId !== 0 ? 0.666 : 1) *
      (this.actorId === 2 && this.skillTime > 0 ? 1.56 : 1);
    const gain = 1 - Math.exp(-dt * (ice ? 1.28 : p.grounded ? 14 : 4));
    p.vx += (input.x * speed - p.vx) * gain;
    p.vz += (input.z * speed - p.vz) * gain;
    const moving = Math.hypot(p.vx, p.vz);
    if (ice && moving > 3.6 && !this.slide) {
      this.slips++;
      this.slide = 1.85;
      this.events.push('slide');
    }
    const yaw = Math.atan2(p.vx, p.vz) - p.yaw;
    p.turn = moving > 0.25 ? Math.atan2(Math.sin(yaw), Math.cos(yaw)) : 0;
    p.yaw += p.turn * (1 - Math.exp(-dt * 13));
    const before = { x: p.x, z: p.z };
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    p.vy -= 15.8 * dt;
    p.y += p.vy * dt;
    if (p.y <= 0) {
      if (!p.grounded) {
        this.sound(0.53);
        this.events.push('land');
      }
      p.vy = 0;
      p.y = 0;
      p.grounded = true;
    }
    collide(p, this.world, 0.42);
    const travel = distance(before, p);
    p.speed = travel / dt;
    p.sliding = ice && p.speed > 1;
    this.walked += travel;
    this.steps += travel;
    if (this.steps > 0.987 && p.grounded) {
      this.steps = 0;
      this.events.push('step');
      this.sound(this.crouch ? 0.017 : input.run ? 0.322 : 0.13);
    }
    if (
      this.inside &&
      !this.bedroom &&
      !this.lobby &&
      Math.abs(p.x - 0.16) < 1.03 &&
      Math.abs(p.z - 1.465) < 0.29 &&
      p.grounded &&
      !this.slide
    ) {
      this.slide = 1.68;
      this.sound(0.84);
      this.events.push('train');
    }
    for (const gift of this.gifts) {
      if (
        gift.status !== 'free' ||
        !this.sees(gift) ||
        (this.team && gift.thrower !== this.actorId) ||
        (!gift.y && !gift.vy)
      )
        continue;
      gift.x += gift.vx * dt;
      gift.z += gift.vz * dt;
      gift.vy -= 12 * dt;
      gift.y += gift.vy * dt;
      collide(gift, this.world, 0.46);
      if (gift.y <= 0) {
        gift.y = 0;
        gift.vy = 0;
        this.sound(0.72);
        this.events.push('land');
      }
    }
  }
}
