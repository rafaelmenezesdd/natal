import { cityPlan, citySettings, cityGrounds } from '../public/game/city.js';
import { decay } from '../public/game/stealth.js';
import { mission } from '../public/game/map.js';
import { CityDelivery } from '../public/game/dispatch.js';
import { assignEntries } from '../public/game/entries.js';

const actions = new Set([
  'KeyE',
  'KeyR',
  'KeyQ',
  'KeyB',
  'Space',
  'KeyL',
  'KeyU',
  'KeyH',
  'KeyF',
  'KeyT',
  'Escape',
  'Digit1',
  'Digit2',
  'Digit3',
]);
const idle = { x: 0, z: 0 };
const stateFields = [
  'choice',
  'noise',
  'alert',
  'wave',
  'crouch',
  'walked',
  'slips',
  'awakened',
  'charges',
  'puzzle',
  'assist',
  'unit',
  'cellar',
  'bedroom',
  'push',
  'roof',
  'skillTime',
  'cooldown',
  'exposure',
  'notice',
];
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) < 0.2;

export class Room {
  constructor(query = '') {
    this.config = citySettings(new URLSearchParams(query));
    this.grounds = cityGrounds(cityPlan(this.config));
    this.players = new Map();
    this.round = 0;
    this.epoch = 0;
    this.reset();
  }
  reset() {
    if (this.outcome === 'won') assignEntries(this.grounds.layout, ++this.round);
    this.epoch++;
    this.outcome = null;
    this.loss = null;
    this.time = 0;
    this.opened = new Set();
    this.signals = new Map();
    this.rescue = { id: null, helper: null, pull: 0, bot: false };
    this.gifts = new CityDelivery(this.grounds, undefined, this.config.count).gifts;
    for (const id of this.players.keys()) this.spawn(id);
  }
  spawn(id) {
    const g = new CityDelivery(this.grounds, undefined, this.config.count);
    Object.assign(g, {
      team: true,
      actorId: id,
      round: this.round,
      gifts: this.gifts,
      opened: this.opened,
      signals: this.signals,
      rescue: this.rescue,
      time: this.time,
      controls: idle,
      age: 0,
    });
    const starts = [0, -1.37, 1.37, 2.74];
    g.player.x =
      starts.find(
        (x) =>
          ![...this.players.values()].some(
            (p) => p.actorId !== id && !p.inside && near(p.player, { x, z: 9 }),
          ),
      ) ?? 0;
    this.players.set(id, g);
    this.sync();
    return id;
  }
  join(preferred) {
    if (this.outcome || this.players.size >= 4) return null;
    const id = [preferred, 0, 1, 2, 3].find(
      (i) => Number.isInteger(i) && i >= 0 && i < 4 && !this.players.has(i),
    );
    return this.spawn(id);
  }
  remove(id) {
    const g = this.players.get(id);
    if (!g) return;
    this.players.delete(id);
    if (this.rescue.helper === id) {
      this.rescue.helper = null;
      this.rescue.pull = 0;
    }
    if (id === 0) {
      this.rescue.id = null;
      this.rescue.helper = null;
      this.rescue.bot = false;
    }
    for (const gift of this.gifts) {
      if (gift === g.held || (gift.status === 'free' && gift.thrower === id)) {
        const [x, z] = mission.gifts[gift.id];
        Object.assign(gift, {
          status: 'free',
          inside: false,
          x,
          z,
          y: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          space: null,
          thrower: null,
        });
      }
    }
    this.sync();
  }
  sync() {
    const delivered = this.gifts.filter((g) => g.status === 'delivered').length;
    for (const g of this.players.values()) {
      g.delivered = delivered;
      if (g.assist >= 0 && this.gifts[g.assist].status === 'delivered') {
        g.assist = -1;
        g.choice = 0;
      }
      if (g.puzzle && this.opened.has(g.puzzle.id)) g.puzzle = null;
      if (g.done && !this.outcome) {
        this.outcome = g.failed ? 'lost' : 'won';
        if (g.failed) this.loss = { id: g.home.id, unit: g.unit, notice: g.notice };
      }
    }
    if (this.outcome)
      for (const g of this.players.values()) {
        if (!g.done) g.events.push(this.loss ? 'awake' : 'complete');
        g.done = true;
        g.failed = !!this.loss;
        g.awakened = +g.failed;
        g.puzzle = null;
      }
  }
  input(id, m) {
    const g = this.players.get(id);
    if (!g || !m || typeof m !== 'object') return;
    if (this.outcome) {
      if (m.t === 'retry' && m.epoch === this.epoch) this.reset();
      return;
    }
    if (m.t === 'move') {
      if (!Number.isFinite(m.x) || !Number.isFinite(m.z)) return;
      const n = Math.max(1, Math.hypot(m.x, m.z));
      g.controls = { x: m.x / n, z: m.z / n, run: !!m.run, crouch: !!m.crouch, push: !!m.push };
      g.age = 0;
      return;
    }
    const n = this.opened.size;
    if (m.t === 'key' && actions.has(m.key)) g.action(m.key);
    if (m.t === 'unit' && Number.isInteger(m.unit)) g.goTo(m.unit);
    if (this.opened.size > n)
      for (const p of this.players.values()) {
        if (g !== p) p.events.push('unlocked');
        if (p.goalHome && this.opened.has(p.goalHome.id)) p.choice = 0;
      }
    this.sync();
  }
  tick(dt) {
    if (this.outcome) return;
    this.time += dt;
    decay(this.signals, dt);
    for (const g of this.players.values()) {
      g.age += dt;
      g.tick(dt, g.age > 0.75 ? idle : g.controls);
      if (g.done) break;
    }
    this.sync();
  }
  snapshot(id) {
    const g = this.players.get(id);
    const team = [...this.players.values()].map((p) => ({
      id: p.actorId,
      space: p.space,
      player: p.player,
      held: p.held?.id ?? null,
      crouch: p.crouch,
      wave: p.wave,
      roof: p.roof,
      skill: p.skillTime,
    }));
    const mine = Object.fromEntries(stateFields.map((k) => [k, g[k]]));
    const events = g.events.splice(0);
    return {
      t: 'state',
      round: this.round,
      epoch: this.epoch,
      team,
      mine,
      gifts: this.gifts,
      opened: [...this.opened],
      rescue: this.rescue,
      signal: g.signal,
      time: this.time,
      delivered: g.delivered,
      home: g.home?.id ?? null,
      last: g.lastHome?.id ?? null,
      flight: g.flight ? { ...g.flight, h: g.flight.h.id } : null,
      events,
      outcome: this.outcome,
      loss: this.loss,
    };
  }
}
