import { Expedition, resetPlayer } from './session.js';
import { roles, dist, clamp, smooth, inLot } from './plan.js';
import { walk, focus, sleeper, begin, turn } from './motion.js';
import { traffic, startFleet, board, hopOff, syncSeats, pilot, canSee } from './traffic.js';
import {
  stock,
  limits,
  winterPlan,
  capacity,
  cargo,
  fill,
  packed,
  lodge,
  aboard,
  nearSled,
  startPoint,
  atShop,
  labels,
} from './manifest.js';

const idle = (yaw) => ({ x: 0, z: 0, yaw, run: false, crouch: false });
const items = ['kit', 'pick', 'rope', 'ball', 'tarp'];
export class North extends Expedition {
  constructor(query) {
    super(query);
    this.version = 4;
    Object.assign(this.s, { rank: 0, score: 0, total: 1, completed: 0 });
    this.home();
  }
  layout(kind) {
    return winterPlan(this.s.seed, kind, this.s.rank);
  }
  home() {
    const s = this.s;
    this.preview = this.layout(s.first);
    Object.assign(s, {
      phase: 'lobby',
      flight: 0,
      launch: 0,
      gifts: null,
      round: 0,
      carrier: null,
      parcel: null,
      time: 0,
      open: {},
      noise: 0,
      drops: 0,
      people: [],
      sled: { ...startPoint, yaw: Math.PI / 2, cover: false, air: false, mode: 'safe', lean: 0, speed: 0 },
      job: this.preview.job,
      kind: s.first,
    });
    for (const p of s.players) this.arrive(p);
  }
  arrive(p) {
    resetPlayer(p, { landing: { x: 0, z: 5.24 } });
    Object.assign(p, {
      seat: -1,
      hold: 'kit',
      toy: null,
      yaw: 0.01,
      hang: null,
      zip: null,
      swap: null,
      guardRisk: 0,
      ready: false,
    });
    this.inputs.set(p.id, idle(p.yaw));
  }
  join() {
    if (this.s.launch > 0) return null;
    const id = super.join();
    if (id === null) return null;
    const p = this.players.get(id);
    Object.assign(p, { tarp: 0, large: 0, extra: 0, money: 105 });
    this.arrive(p);
    return id;
  }
  remove(id) {
    const s = this.s,
      driver = this.players.get(id)?.seat === 0;
    super.remove(id);
    if (driver) {
      const rider = s.players.find(aboard);
      if (rider) rider.seat = 0;
      else s.launch = 0;
    }
    if (s.phase === 'play') {
      for (const gift of s.gifts) if (!gift.done && gift.owner === id) gift.owner = -1;
      for (const p of s.players) fill(s, p);
    }
  }
  setup() {
    super.setup();
    const l = this.l,
      s = this.s;
    Object.assign(s, {
      phase: 'play',
      launch: 0,
      duration: 0,
      round: 0,
      carrier: null,
      job: l.job,
      gifts: cargo(l),
      sled: startFleet(l),
      rescues: 0,
      wakes: 0,
      recovered: 0,
      limit: l.job.seconds,
      clock: l.job.seconds,
    });
    s.people = [
      sleeper(l, false),
      ...l.bunks.map((b, index) => ({ ...sleeper(l, true), x: b.x, bunk: { ...b, index } })),
    ];
    const team = s.players.slice().sort((a, b) => a.seat - b.seat);
    if (!team.some((a) => a.seat === 0)) team[0].seat = 0;
    for (const p of team) {
      Object.assign(p, {
        guardRisk: 0,
        hold: 'kit',
        toy: null,
        hang: null,
        zip: null,
        swap: null,
        draw: 0,
      });
      this.inputs.set(p.id, idle(s.sled.yaw));
    }
    s.gifts.forEach((b, i) => (b.owner = team[i % team.length].id));
    for (const p of team) {
      for (const b of packed(s, p).slice(capacity(p))) b.owner = -1;
    }
    for (const p of team) fill(s, p);
    syncSeats(s);
    this.event('chime', 'Controle do trenó • ' + roles[team[0].role]);
  }
  noise(value, p) {
    super.noise(value, p);
    const kids = this.s.people.slice(1);
    if (kids[0]?.clock > 0 && this.s.noise >= 0.91) {
      kids.forEach((n, i) => {
        if (i && !n.clock) n.clock = -i * 1.83;
      });
    }
  }
  guardDog(dt) {
    const s = this.s,
      d = s.dog,
      l = this.l;
    for (const key of ['bark', 'distract', 'track']) d[key] = Math.max(0, (d[key] || 0) - dt);
    const visitors = s.players.filter(
      (p) => !aboard(p) && p.floor === 0 && p.z < -7.45 && p.z > -17.25 && Math.abs(p.x) < 12.86,
    );
    const target = visitors.find(
      (p) =>
        canSee(l, { ...d, yaw: d.angle }, p, p.slow ? 5.3 : 10, 0.13, 0.8) ||
        dist(p, d) < (p.speed > 5 ? 8 : p.slow ? 1.25 : 2.45),
    );
    if (target && !d.distract) {
      d.track = 2.6;
      d.last = { x: target.x, z: target.z };
    }
    const aim =
      d.distract && s.ball
        ? s.ball
        : d.track
          ? d.last
          : { x: Math.sin(s.time * 0.39) * 8.6, z: -11.34 + Math.cos(s.time * 0.53) * 1.82 };
    d.angle = turn(d.angle, Math.atan2(aim.x - d.x, aim.z - d.z), 1 - Math.exp(-dt * 6));
    d.moving = dist(d, aim) > 1.05;
    if (d.moving) {
      d.x = clamp(d.x + Math.sin(d.angle) * dt * (d.track ? 4.1 : 2.48), -12, 12);
      d.z = clamp(d.z + Math.cos(d.angle) * dt * 3, -16.8, -8.15);
      if (d.z < -13.1 && (Math.abs(d.x - 6.78) < 2.24 || Math.abs(d.x + 6.28) < 1.82)) d.z = -13.1;
    }
    if (!d.distract && d.track && !d.bark) {
      d.bark = 1.38;
      this.noise(0.57);
      this.event('bark', 'O cachorro viu movimento no quintal!');
    }
  }
  buy(p, m) {
    if (!atShop(p) || aboard(p)) return;
    const offer = stock.find(([key]) => key === m.item);
    if (!offer) return;
    const [k, name, cost] = offer;
    const delta = m.refund ? -1 : 1;
    if (p[k] + delta > limits[k] || p[k] + delta < 0 || p.money < cost * delta) return;
    p[k] += delta;
    p.money -= cost * delta;
    p.hold = p[k] && items.includes(k) ? k : 'kit';
    p.pose = 0.44;
    this.event('pick', name + (delta > 0 ? ' • comprado' : ' • devolvido'), p.id);
  }
  equip(p, item) {
    const s = this.s;
    if (aboard(p) || p.ride || p.puzzle || p.roof || p.hang) return;
    if (Number.isInteger(item)) {
      const gift = s.gifts?.[item];
      if (!gift || gift.done || gift.owner !== p.id) return;
      if (p.hold === 'toy' && p.toy === item) {
        p.hold = 'kit';
        p.toy = null;
        return;
      }
      p.toy = item;
      p.hold = 'toy';
      p.draw = 1.03;
      this.event('chime', labels[gift.kind] + ' • ' + gift.tag, p.id);
    } else if (items.includes(item) && (item === 'kit' || p[item])) {
      p.hold = item;
      p.toy = null;
      p.draw = 0;
      p.pose = 0.23;
    } else this.event('locked', 'Este item não está no seu inventário.', p.id);
  }
  input(id, m) {
    if (!m || typeof m !== 'object') return;
    const p = this.players.get(id),
      s = this.s;
    if (!p) return;
    if (s.phase === 'won' || s.phase === 'lost') {
      if (id !== s.host) return;
      if (m.t === 'retry' && s.phase === 'lost') {
        for (const a of s.players) Object.assign(a, a.loadout);
        this.setup();
      } else if (m.t === 'back') this.home();
      return;
    }
    if (m.t === 'abort' && id === s.host) {
      this.home();
      return;
    }
    if (m.t === 'equip') {
      this.equip(p, m.item);
      return;
    }
    if (m.t === 'seat') {
      if (!s.sled.air && s.sled.mode !== 'depot' && !p.zip && !p.hang) board(this, p, m.slot);
      return;
    }
    if (s.phase === 'lobby') {
      if (m.t === 'move') {
        if (![m.x, m.z, m.yaw].every(Number.isFinite)) return;
        const n = Math.max(1, Math.hypot(m.x, m.z));
        this.inputs.set(id, {
          x: m.x / n,
          z: m.z / n,
          yaw: m.yaw % 6.283185,
          run: !!m.run,
          crouch: !!m.crouch,
        });
        p.age = 0;
        return;
      }
      if (s.launch > 0) return;
      if (m.t === 'role' && !aboard(p)) return super.checkout(p, m);
      if (m.t === 'shop') return this.buy(p, m);
      if (m.t === 'route' && p.id === s.host && [0, 1, 2].includes(m.kind)) {
        s.kind = s.first = m.kind;
        this.preview = this.layout(s.first);
        s.job = this.preview.job;
        this.event('pick', 'Missão • Família ' + s.job.family);
        return;
      }
      if (m.t === 'shuffle' && id === s.host) {
        super.checkout(p, m);
        this.preview = this.layout(s.first);
        s.job = this.preview.job;
        return;
      }
      if (m.t === 'key') {
        if (m.key === 'KeyV') p.wave = 1.5;
        if (m.key === 'Space' && !aboard(p) && p.jump === 0) p.vy = 4.7;
        if (['KeyF', 'Space'].includes(m.key)) pilot(this, p, m.key);
      }
      return;
    }
    return super.input(id, m);
  }
  action(p, key) {
    const s = this.s,
      l = this.l;
    if (p.zip) return;
    const win =
      key === 'KeyE' &&
      s.drops === s.gifts.length &&
      !s.sled.air &&
      s.sled.mode === 'safe' &&
      (nearSled(s, p) || (s.sled.hook && p.floor === 0 && dist(p, s.sled.hook) < 3));
    if (aboard(p) && !win) {
      pilot(this, p, key);
      return;
    }
    if (p.ride || p.roof || p.puzzle || p.menu) return super.action(p, key);
    const a = focus(l, s, p);
    if (p.hang && key === 'KeyF') {
      p.zip = { from: { x: p.x, y: p.y, z: p.z }, t: 0 };
      p.hang = null;
      p.z = -5.84;
      p.floor = p.y = l.top;
      p.push = null;
      return;
    }
    if (p.hang && !['KeyE', 'Escape'].includes(key)) return;
    if (['KeyT', 'KeyF'].includes(key)) return pilot(this, p, key);
    if (key === 'KeyQ') {
      const bag = packed(s, p);
      const next = bag[bag.findIndex((b) => p.hold === 'toy' && b.i === p.toy) + 1];
      return this.equip(p, next?.i ?? 'kit');
    }
    if (
      key === 'KeyR' &&
      (nearSled(s, p) || (s.sled.hook && p.floor === 0 && dist(p, s.sled.hook) < 3)) &&
      !s.sled.air &&
      s.sled.mode !== 'depot' &&
      s.sled.mode !== 'tow'
    ) {
      fill(s, p);
      if (l.tower && !s.unlocked && !s.players.some((a) => a.pick || a.rope || a.role === 1)) {
        p.pick = 1;
        this.event('pick', 'Gazua reserva retirada do trenó.', p.id);
      } else this.event('pick', 'Saco mágico • ' + packed(s, p).length + ' de ' + capacity(p), p.id);
      return;
    }
    if (key === 'KeyR') return;
    if (win) {
      s.phase = 'won';
      s.rank++;
      s.completed++;
      s.score += s.drops;
      for (const q of s.players) q.money += s.job.reward;
      s.first = (s.first + 1) % 3;
      this.event('complete');
      return;
    }
    if (key === 'KeyE' && a?.kind === 'deliver') {
      const b = s.gifts[a.index];
      if (!b || b.owner !== p.id || b.done) return;
      if (p.hold !== 'toy' || p.toy !== b.i) {
        this.equip(p, b.i);
        return;
      }
      if (p.draw > 0.31) return this.event('pick', 'Deixe o presente crescer antes de entregar.', p.id);
      p.pose = 0.78;
      p.hold = 'kit';
      p.toy = null;
      b.done = true;
      b.at = s.time;
      s.drops++;
      this.event(
        s.drops === s.gifts.length ? 'delivered' : 'treeDone',
        s.drops === s.gifts.length ? 'Presentes entregues! Voltem ao trenó.' : 'Entregue • ' + b.tag,
      );
      return;
    }
    if (key === 'KeyB' && p.ball) {
      p.hold = 'ball';
      p.draw = 0;
    }
    if (key === 'KeyE' && a?.kind === 'rope' && p.rope) p.hold = 'rope';
    if ((key === 'KeyE' || key === 'KeyL') && a?.kind === 'lock' && p.pick) p.hold = 'pick';
    return super.action(p, key);
  }
  tick(dt) {
    const s = this.s;
    if (s.phase === 'lobby') {
      s.time += dt;
      if (s.launch > 0) {
        s.launch += dt;
        const k = smooth(s.launch / 2.6);
        s.sled.y = k * 22;
        s.sled.x = k * k * 29;
        s.sled.air = true;
        if (s.launch >= 2.6) {
          for (const p of s.players)
            p.loadout = { pick: p.pick, ball: p.ball, rope: p.rope, seat: p.seat };
          this.setup();
          return;
        }
      }
      for (const p of s.players) {
        p.age += dt;
        p.wave = Math.max(0, p.wave - dt);
        p.pose = Math.max(0, p.pose - dt);
        if (aboard(p)) continue;
        const c = p.age > 0.7 ? idle(p.yaw) : this.inputs.get(p.id);
        walk(p, c, lodge, s, dt);
        p.x = clamp(p.x, -24, 24);
        p.z = clamp(p.z, -16, 37);
        if (p.step > 1.16) {
          p.step = 0;
          this.event('step', '', p.id);
        }
      }
      syncSeats(s);
      return;
    }
    if (s.phase !== 'play') return;
    for (const p of s.players) {
      p.draw = Math.max(0, (p.draw || 0) - dt);
      if (p.zip) {
        p.zip.t += dt;
        if (p.zip.t >= 1.55) p.zip = null;
      }
    }
    traffic(this, dt);
    super.tick(dt);
    s.clock = Math.max(0, s.limit - s.time);
    if (!s.clock && s.phase === 'play') {
      s.phase = 'lost';
      s.caught = 'O prazo da entrega acabou.';
      this.event('awake');
    }
  }
}
