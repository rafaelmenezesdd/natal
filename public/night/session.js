import { plan, tools, dist, H, clamp, inLot } from './plan.js';
import {
  focus,
  walk,
  solid,
  begin,
  animateRide,
  sleeper,
  investigate,
  pinPosition,
  pinGoal,
} from './motion.js';
const idle = () => ({ x: 0, z: 0, run: false, push: false, crouch: false, yaw: 0 });
const spawn = (id, role) => ({
  id,
  role,
  ready: false,
  money: 80,
  pick: 0,
  ball: 0,
  rope: 0,
  x: 0,
  z: 0,
  y: 0,
  yaw: 0,
});
export const resetPlayer = (p, l) => {
  const a = l.landing;
  Object.assign(p, {
    x: a.x + (p.id % 2 ? 1 : -1) * 0.82,
    z: a.z - 2.14 - (p.id > 1 ? 1.46 : 0),
    y: 0,
    vy: 0,
    vx: 0,
    vz: 0,
    yaw: a.x > 0 ? -1.37 : 1.37,
    jump: 0,
    step: 0,
    slow: false,
    floor: 0,
    speed: 0,
    puzzle: null,
    exposure: 0,
    ride: null,
    roof: null,
    walked: 0,
    buff: 0,
    cd: 0,
    pose: 0,
    push: null,
    age: 0,
    wave: 0,
    menu: false,
  });
};
export function initial(seed = 2412) {
  return {
    phase: 'lobby',
    seed,
    round: 0,
    total: 3,
    first: 0,
    players: [],
    time: 0,
    host: 0,
    events: [],
    nonce: 0,
  };
}
const allowed = [
  'KeyE',
  'KeyQ',
  'KeyH',
  'KeyU',
  'KeyB',
  'KeyL',
  'KeyR',
  'KeyV',
  'KeyF',
  'KeyT',
  'Space',
  'Escape',
];
export class Expedition {
  constructor(query = '') {
    const params = new URLSearchParams(query);
    this.s = initial(Number(params.get('seed') || 2412) >>> 0);
    this.players = new Map();
    this.inputs = new Map();
    this.version = 3;
  }
  join() {
    if (this.s.phase !== 'lobby' || this.players.size >= 4) return null;
    const id = [0, 1, 2, 3].find((i) => !this.players.has(i));
    const role = [0, 1, 2, 3].find((i) => !this.s.players.some((p) => p.role === i));
    const p = spawn(id, role);
    this.players.set(id, p);
    this.inputs.set(id, idle());
    this.s.players.push(p);
    return id;
  }
  remove(id) {
    const s = this.s;
    this.players.delete(id);
    this.inputs.delete(id);
    s.players = s.players.filter((p) => p.id !== id);
    if (s.host === id) s.host = s.players[0]?.id;
    if (s.phase !== 'lobby' && s.carrier === id) {
      s.carrier = null;
      s.parcel = { ...this.l.landing, y: 0, z: this.l.landing.z - 1.53 };
    }
    if (s.helper === id) s.helper = null;
    if (s.phase === 'play' && s.stuck === id) this.release();
  }
  event(type, msg = '', id = null) {
    const s = this.s;
    s.events.push({ n: ++s.nonce, type, msg, id });
    if (s.events.length > 12) s.events.shift();
  }
  setup() {
    const s = this.s,
      kind = (s.first + s.round) % 3;
    const l = (this.l = this.layout?.(kind) || plan(s.seed, kind));
    Object.assign(s, {
      phase: 'fly',
      kind,
      time: 0,
      flight: 0,
      noise: 0,
      drops: 0,
      carrier: s.host,
      parcel: null,
      lift: 0,
      liftTo: null,
      liftY: 0,
      liftMove: null,
      open: { lift0: 1 },
      unlocked: false,
      calm: 0,
      stuck: null,
      helper: null,
      pull: 0,
      bot: false,
      ball: null,
      dog: l.dog ? { x: -6.67, z: -12.65, bark: 0, distract: 0, angle: 0 } : null,
      people: [sleeper(l, false), sleeper(l, true)],
      warning: false,
    });
    for (const p of s.players) {
      resetPlayer(p, l);
      this.inputs.set(p.id, { ...idle(), yaw: p.yaw });
    }
    this.event('pick');
  }
  launch() {
    this.s.phase = 'play';
    this.event('chime', 'Bilhete no bolso · I para ler');
  }
  release() {
    const s = this.s;
    for (const p of s.players)
      if (p.roof || p.ride?.type === 'climb') {
        p.roof = null;
        begin(p, 'pop', '', 1.62);
      }
    s.stuck = s.helper = null;
    s.bot = false;
    this.event('pop', 'Ploft! Noel livre!');
    this.noise(0.33);
  }
  noise(value, p = null) {
    const s = this.s,
      l = this.l;
    if (p && !inLot(p, l) && p.floor >= 0 && (Math.abs(p.x) > 12 || p.z < -12 || p.z > 12)) return;
    if (p && l.tower && Math.abs(l.unit - p.floor) > 1.6) return;
    s.noise = clamp(s.noise + value * (s.calm > 0 ? 0.16 : 1));
    if (s.noise > 0.61 && !s.warning) {
      this.event('warning', 'Silêncio!');
      s.warning = true;
    }
    if (s.noise >= 1) {
      const [adult, child] = s.people;
      if (!adult.clock) {
        s.wakes++;
        adult.clock = 0.01;
        this.event('investigate', 'Tem alguém aí?');
      }
      if (
        !child.clock &&
        ((p && p.z < -1.8 && p.x * l.child > 1 && Math.abs(p.floor - l.beds) < 1.4) || adult.clock > 2.3)
      ) {
        s.wakes++;
        child.clock = 0.01;
        this.event('child', 'É o Papai Noel?');
      }
    }
  }
  checkout(p, m) {
    const s = this.s;
    if (
      m.t === 'role' &&
      Number.isInteger(m.role) &&
      m.role >= 0 &&
      m.role < 4 &&
      !s.players.some((a) => a.role === m.role)
    ) {
      p.role = m.role;
      p.ready = false;
    }
    if (m.t === 'shop') {
      const item = tools.find((t) => t[0] === m.item);
      if (item) {
        const [key, , price] = item;
        const change = m.refund ? -1 : 1;
        if (
          p.money >= price * change &&
          p[key] + change >= 0 &&
          p[key] + change <= (key === 'rope' ? 1 : 3)
        ) {
          p[key] += change;
          p.money -= price * change;
          p.ready = false;
        }
      }
    }
    if (m.t === 'ready') p.ready = !p.ready;
    if (p.id !== s.host) return;
    if (m.t === 'route' && [0, 1, 2].includes(m.kind) && [1, 3].includes(m.total)) {
      s.first = m.kind;
      s.total = m.total;
      for (const a of s.players) a.ready = false;
    }
    if (m.t === 'shuffle') {
      s.seed = (s.seed * 1664525 + 1013904223) >>> 0;
      for (const a of s.players) a.ready = false;
    }
    if (m.t === 'go' && s.players.every((a) => a.id === s.host || a.ready)) {
      s.round = 0;
      s.rescues = 0;
      s.wakes = 0;
      s.duration = 0;
      for (const a of s.players) a.loadout = { pick: a.pick, ball: a.ball, rope: a.rope };
      this.setup();
    }
  }
  input(id, m) {
    if (!m || typeof m !== 'object') return;
    const s = this.s,
      p = this.players.get(id);
    if (!p) return;
    if (s.phase === 'lobby') return this.checkout(p, m);
    if (['won', 'lost'].includes(s.phase)) {
      if (id === s.host && m.t === 'back') {
        Object.assign(s, { phase: 'lobby', round: 0 });
        for (const pl of s.players) {
          Object.assign(pl, pl.loadout);
          pl.ready = false;
        }
      } else if (id === s.host && m.t === 'retry' && s.phase === 'lost') {
        for (const pl of s.players) Object.assign(pl, pl.loadout);
        this.setup();
      }
      return;
    }
    if (m.t === 'abort' && id === s.host) {
      for (const pl of s.players) {
        Object.assign(pl, pl.loadout);
        pl.ready = false;
      }
      s.phase = 'lobby';
      s.round = 0;
      return;
    }
    if (s.phase === 'fly') {
      if (m.t === 'skip' && id === s.host) this.launch();
      return;
    }
    if (m.t === 'move') {
      if (![m.x, m.z, m.yaw].every(Number.isFinite)) return;
      const n = Math.max(1, Math.hypot(m.x, m.z));
      this.inputs.set(id, {
        x: m.x / n,
        z: m.z / n,
        yaw: m.yaw % (2 * Math.PI),
        run: !!m.run,
        push: !!m.push,
        crouch: !!m.crouch,
        up: !!m.up,
      });
      p.age = 0;
      return;
    }
    if (
      m.t === 'floor' &&
      p.menu &&
      Number.isInteger(m.floor) &&
      m.floor >= 0 &&
      m.floor <= this.l.house.levels &&
      focus(this.l, s, p)?.kind === 'lift'
    ) {
      p.menu = false;
      this.lift(m.floor);
    }
    if (m.t === 'key' && allowed.includes(m.key)) this.action(p, m.key);
  }
  lift(to) {
    const s = this.s;
    if (s.liftTo !== null || s.lift === to) return;
    s.liftTo = to;
    const riders = s.players.filter(
      (p) => p.floor === s.lift * H && p.x > 5.04 && p.x < 8.13 && p.z > 7.18 && p.z < 11.04,
    );
    s.liftMove = {
      from: s.lift,
      t: 0,
      span: 0.65 + Math.abs(to - s.lift) * 0.83,
      riders: riders.map((p) => p.id),
    };
    for (const p of riders) {
      p.menu = false;
      p.vx = p.vz = 0;
      p.x = clamp(p.x, 5.73, 7.57);
      p.z = clamp(p.z, 7.89, 10.41);
    }
    this.event('door', 'Elevador em movimento');
  }
  unlock(p) {
    this.s.unlocked = true;
    for (const a of this.s.players) a.puzzle = null;
    this.event('unlocked', 'Porta destrancada para a equipe');
    p.pose = 0.41;
  }
  action(p, key) {
    const l = this.l,
      s = this.s;
    if (p.ride || s.liftMove?.riders.includes(p.id)) return;
    if (key === 'Escape') {
      p.menu = false;
      p.puzzle = null;
      p.push = null;
      return;
    }
    if (p.menu) return;
    if (p.puzzle) {
      if (key !== 'KeyE' && key !== 'Space') return;
      const k = p.puzzle;
      const pos = pinPosition(s.time - k.began, k.pin);
      if (Math.abs(pos - pinGoal(l.seed, k.pin)) < 0.133) {
        k.pin++;
        k.began = s.time;
        this.event('chime', '', p.id);
        if (k.pin === 3) {
          p.pick--;
          this.unlock(p);
        }
      } else {
        k.pin = 0;
        k.began = s.time;
        k.mistake = s.time;
        this.noise(0.38, p);
        this.event('miss', 'A trava escapou!', p.id);
      }
      return;
    }
    if (p.roof) {
      if (
        p.roof === 'stuck' &&
        key === 'KeyH' &&
        s.helper === null &&
        (s.players.length === 1 || s.time - s.rescueAt > 11)
      ) {
        s.bot = true;
        this.event('rescue', 'Duende a caminho!');
      }
      return;
    }
    const a = focus(l, s, p);
    if (key === 'KeyU' && !s.unlocked) {
      const d = l.doors.find((d) => d.key === (l.tower ? 'apt' + l.level : 'front'));
      if (dist(p, d) < 2.3 && Math.abs(p.floor - d.y) < 1 && p.z < d.z) this.unlock(p);
      return;
    }
    if (key === 'KeyH' && a?.kind !== 'pull') {
      if (p.cd > 0) return;
      if (p.role === 0 && inLot(p, l)) {
        s.calm = 7;
        s.noise *= 0.35;
      } else if (p.role === 1 && a?.kind === 'lock') this.unlock(p);
      else if (p.role === 0 || p.role === 1) return;
      p.cd = 18;
      p.buff = 5;
      this.event(
        'skill',
        ['Canção de ninar', 'Truque do duende', 'Disparada', 'Camuflagem'][p.role],
        p.id,
      );
      return;
    }
    if (key === 'KeyB') {
      if (!p.ball) {
        this.event('locked', 'Sem bolinha', p.id);
        return;
      }
      p.ball--;
      const vx = Math.sin(p.yaw),
        vz = -Math.cos(p.yaw);
      const yard = l.dog && p.z < -6.95 && Math.abs(p.x) < 13 && p.floor === 0;
      const x = yard ? clamp(p.x + vx * 9, -11.76, 11.76) : p.x + vx * 7;
      const z = yard ? clamp(p.z + vz * 9, -15.95, -8.82) : p.z + vz * 7;
      s.ball = { x, z, fromX: p.x, fromZ: p.z, y: p.floor, t: 0 };
      p.pose = 0.55;
      if (yard) s.dog.distract = 16;
      else this.noise(0.42, p);
      this.event('throw');
      return;
    }
    if (key === 'KeyV') {
      p.wave = 1.55;
      return;
    }
    if (
      key === 'KeyR' &&
      l.tower &&
      dist(p, l.landing) < 5 &&
      !s.players.some((a) => a.pick || a.rope || a.role === 1)
    ) {
      p.pick = 1;
      this.event('pick', 'Gazua reserva retirada do trenó.');
      return;
    }
    if (key === 'KeyR' && dist(p, l.landing) < 5 && s.parcel) {
      s.parcel = { x: p.x, y: 0, z: p.z };
      return;
    }
    if (key === 'KeyQ' && s.carrier === p.id) {
      s.carrier = null;
      s.parcel = { x: p.x, z: p.z, y: p.floor };
      this.noise(0.23, p);
      this.event('throw');
      return;
    }
    if (key === 'Space' && !p.jump) {
      p.vy = 4.85;
      return;
    }
    if (!a || !['KeyE', 'KeyL', 'KeyH'].includes(key)) return;
    if (key === 'KeyL' && a.kind !== 'lock') return;
    switch (a.kind) {
      case 'wrong':
        this.event('locked', 'Confira o número no bilhete.', p.id);
        break;
      case 'lock':
        if (p.pick) p.puzzle = { pin: 0, began: s.time, mistake: -3, key: a.key };
        else
          this.event(
            'locked',
            l.tower ? 'Tente o telhado ou o Duende.' : 'Procure os fundos, o porão ou uma janela.',
            p.id,
          );
        break;
      case 'unbolt':
        this.unlock(p);
        break;
      case 'gift':
        s.parcel = null;
        s.carrier = p.id;
        this.event('pick');
        break;
      case 'sash':
      case 'push':
        p.push = a.key;
        break;
      case 'window':
        begin(p, 'window', a.key, s.gifts ? 1.54 : 1.83);
        p.hang = null;
        this.noise(s.gifts ? 0.06 : 0.25, p);
        this.event('window');
        break;
      case 'hatch':
        begin(p, 'hatch', a.key, 2.42);
        this.noise(0.22, p);
        this.event('cellar');
        break;
      case 'chimney':
        if (s.stuck !== null) break;
        begin(p, 'chimney', null, 3.68);
        this.event('chimney');
        break;
      case 'pull':
        s.helper = p.id;
        begin(p, 'climb', null, 2.54);
        this.event('chimney');
        break;
      case 'call':
        this.lift(a.floor);
        break;
      case 'lift':
        p.menu = true;
        break;
      case 'rope':
        if (p.rope) {
          begin(p, s.gifts ? 'rappel' : 'rope', a.key, s.gifts ? 2.92 : 4.2);
          this.event('window');
        } else this.event('locked', 'Você precisa de uma corda.', p.id);
        break;
      case 'deliver':
        p.pose = 0.73;
        s.drops++;
        if (s.drops === 2) s.carrier = null;
        this.event(
          s.drops === 1 ? 'treeDone' : 'delivered',
          s.drops === 1 ? 'Agora, o quarto da criança.' : 'Entregue! Voltem ao trenó.',
        );
        break;
      case 'return':
        if (s.round + 1 < s.total) {
          s.round++;
          this.setup();
        } else {
          s.phase = 'won';
          this.event('complete');
        }
    }
  }
  tick(dt) {
    const s = this.s,
      l = this.l;
    if (s.phase === 'fly') {
      s.flight += dt;
      if (s.flight >= 8.35) this.launch();
      return;
    }
    if (s.phase !== 'play') return;
    s.time += dt;
    s.duration += dt;
    s.noise = Math.max(0, s.noise - 0.104 * dt);
    s.calm = Math.max(0, s.calm - dt);
    if (s.noise < 0.39) s.warning = false;
    if (s.ball) s.ball.t += dt;
    if (s.liftMove) {
      const m = s.liftMove;
      m.t += dt;
      s.open['lift' + m.from] = clamp(1 - m.t * 1.8);
      const t = clamp((m.t - 0.58) / m.span);
      s.liftY = H * (m.from + (s.liftTo - m.from) * t * t * (3 - 2 * t));
      for (const p of s.players) if (m.riders.includes(p.id)) p.floor = p.y = s.liftY;
      if (t === 1) {
        s.open['lift' + s.liftTo] = clamp((m.t - 0.58 - m.span) * 1.9);
        if (s.open['lift' + s.liftTo] >= 1) {
          s.lift = s.liftTo;
          s.liftTo = s.liftMove = null;
          this.event('chime');
        }
      }
    }
    if (s.bot) s.pull += dt * 0.38;
    if (s.stuck !== null && s.pull >= 1) {
      s.rescues++;
      this.release();
    }
    for (const p of s.players) {
      p.age += dt;
      const c = p.age > 0.7 ? { ...idle(), yaw: p.yaw } : this.inputs.get(p.id);
      for (const k of ['cd', 'buff', 'wave', 'pose']) p[k] = Math.max(0, p[k] - dt);
      if (p.seat >= 0 || p.zip) continue;
      if (p.ride) {
        const type = p.ride.type;
        if (animateRide(p, l, s, dt)) {
          if (type === 'chimney' && p.roof) {
            this.event('stuck', 'Ho, ho… socorro!');
            this.noise(0.58);
          } else if (type !== 'climb') this.noise(type === 'window' && s.gifts?.length ? 0.05 : 0.18, p);
          c.yaw = p.yaw;
        }
        continue;
      }
      if (p.roof) {
        if (p.roof === 'helper' && c.push) {
          s.pull += dt * (p.role === 2 ? 1.03 : 0.59) * (c.run ? 1.73 : 1);
          this.noise(dt * (c.run ? 1.12 : 0.12));
        }
        continue;
      }
      if (p.puzzle || p.menu || s.liftMove?.riders.includes(p.id)) {
        p.speed = 0;
        continue;
      }
      if (p.push) {
        if (!c.push || ((s.open[p.push] || 0) < 0.995 && focus(l, s, p)?.key !== p.push)) p.push = null;
        else {
          const delta = dt * (c.run ? 2.58 : c.crouch ? 0.51 : 0.89);
          s.open[p.push] = clamp((s.open[p.push] || 0) + delta);
          this.noise(delta * (c.run ? 1.23 : c.crouch ? 0.056 : 0.29), p);
          if (s.open[p.push] >= 1) {
            if (p.push === 'front' || p.push === 'apt' + l.level) s.unlocked = true;
            p.push = null;
            this.event('door');
          }
          p.speed = p.vx = p.vz = 0;
          continue;
        }
      }
      const air = p.jump;
      if (c.push && !p.push) {
        const a = focus(l, s, p);
        if (a?.kind === 'push' || a?.kind === 'sash') {
          p.push = a.key;
          continue;
        }
      }
      if (p.hang) continue;
      walk(p, c, l, s, dt);
      if (p.role === 3 && p.speed > 0.08) p.buff = 0;
      if (air && !p.jump) {
        this.noise(0.53, p);
        this.event('land', '', p.id);
      }
      if (p.step > 1.16) {
        p.step = 0;
        if (inLot(p, l) || p.floor < 0)
          this.noise(p.slow ? (p.role === 1 ? 0.012 : 0.039) : c.run ? 0.264 : 0.128, p);
        this.event('step', '', p.id);
      }
    }
    const dog = s.dog;
    if (dog && this.guardDog) this.guardDog(dt);
    else if (dog) {
      dog.distract = Math.max(0, dog.distract - dt);
      dog.bark = Math.max(0, dog.bark - dt);
      const visitor = s.players.find(
        (p) => p.floor === 0 && p.z < -7.4 && p.z > -17.25 && Math.abs(p.x) < 12.87,
      );
      const target =
        dog.distract && s.ball ? s.ball : visitor || { x: Math.sin(s.time * 0.38) * 5, z: -11.53 };
      dog.angle = Math.atan2(target.x - dog.x, target.z - dog.z);
      dog.moving = dist(dog, target) > 1.36;
      if (dog.moving) {
        dog.x += Math.sin(dog.angle) * dt * 3.3;
        dog.z += Math.cos(dog.angle) * dt * 3.3;
      }
      if (!dog.distract && visitor && dist(dog, visitor) < 6.6 && !dog.bark) {
        dog.bark = 1.27;
        this.noise(0.55);
        this.event('bark', 'Au! Au!');
      }
    }
    investigate(l, s, dt);
  }
  snapshot(id) {
    return { t: 'state', s: this.s };
  }
}
