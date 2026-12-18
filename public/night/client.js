import { clamp, plan, inLot, styles, roles } from './plan.js';
import { North } from './route.js';
import { winterPlan, aboard, atShop, atBoard, atMirror, nearSled } from './manifest.js';
import { renderer } from './view.js';
import { audioOn, effect, music, paperSound } from '../game/sound.js';
import { $, show, txt, letter, atlas, lobby, hud, mechanism, jobs, shop, places } from './post.js';

const params = new URLSearchParams(location.search);
const seed = params.get('seed') || crypto.getRandomValues(new Uint32Array(1))[0];
const canvas = $('world'),
  keys = new Set(),
  coarse = matchMedia('(pointer:coarse)').matches;
let v,
  local,
  ws,
  code = '',
  id,
  s,
  p,
  l,
  phase = '',
  screen = '',
  lastEvent = 0,
  prevRide,
  guide = false;
let yaw = 0,
  pitch = 0,
  joyX = 0,
  joyZ = 0,
  drag,
  last = performance.now(),
  lastRender = 0;
let aimStart = 0;
let sound = true,
  quality = -1,
  alertTimer,
  initCount = 0;
const lock = () => document.pointerLockElement === canvas;
const playing = () => (s?.phase === 'play' || s?.phase === 'lobby') && p;
const active = () => playing() && !screen && !p.puzzle && !p.menu;
const click = (name, fn) => $(name).addEventListener('click', fn);
const send = (m) => {
  if (local) local.input(id, m);
  else if (ws?.readyState === 1) ws.send(JSON.stringify(m));
};
function toast(msg) {
  clearTimeout(alertTimer);
  txt('toast', msg);
  alertTimer = setTimeout(() => txt('toast', ''), 2400);
}
function movement() {
  const key = (k) => (keys.has(k) ? 1 : 0);
  const moving = active();
  if (playing())
    send({
      t: 'move',
      x: moving ? key('KeyD') - key('KeyA') + joyX : 0,
      z: moving ? key('KeyS') - key('KeyW') + joyZ : 0,
      yaw,
      run: moving && !!(key('ShiftLeft') || key('ShiftRight')),
      crouch: moving && !!(key('KeyC') || key('ControlLeft') || key('ControlRight')),
      push: moving && keys.has('KeyE'),
      up: moving && keys.has('Space'),
    });
}
function rest() {
  keys.clear();
  drag = null;
  joyX = joyZ = 0;
  $('stick').firstElementChild.style.transform = '';
  movement();
}
function unlock() {
  if (lock()) document.exitPointerLock();
}
function capture() {
  if (active() && !lock() && !coarse) {
    aimStart = performance.now();
    try {
      canvas.requestPointerLock?.()?.catch(() => {});
    } catch {}
  }
}
let orbit = 0,
  wasSeated = false,
  plans,
  cacheKey = '',
  lastHint = 0;
function refreshPlans() {
  const key = [s.seed, s.rank].join('/');
  if (key !== cacheKey) {
    cacheKey = key;
    plans = [0, 1, 2].map((i) => winterPlan(s.seed, i, s.rank));
  }
  l = plans[s.kind];
}
function readMail() {
  const a = p || { role: 0, id: 0, pick: 0, rope: 0, ball: 0, large: 0, extra: 0 };
  letter(s ? l : plan(Number(seed) >>> 0, 0), s || {}, a);
}
function paintMenu() {
  if (screen === 'lobby') lobby(s, p, code);
  if (screen === 'counter') shop(p);
  if (screen === 'seating') places(s, p);
  if (screen === 'jobs') jobs(s, p, plans);
}
function seatMenu() {
  if (s?.sled?.air) return toast('Troque de lugar depois de pousar.');
  if (!s || !p || p.ride || p.hang || p.puzzle || p.menu) return;
  if (aboard(p) || (nearSled(s, p) && !s.sled.air && !s.sled.cover && s.sled.mode !== 'depot'))
    change('seating');
  else toast('Chegue perto do trenó descoberto.');
}
function modal(name = '') {
  if (name === screen) return;
  if (screen === 'lobby') lastRender = 0;
  if (screen === 'bag' || name === 'bag') paperSound(name === 'bag');
  if (screen) show(screen, false);
  screen = name;
  if (name) {
    unlock();
    rest();
    show(name);
    $(name).scrollTop = 0;
    if (name !== 'info' && s && p) paintMenu();
    if (name === 'info') {
      show('abort', phase === 'play' && s.host === id);
      show('out', !!s);
      txt('resume', playing() ? 'Continuar' : 'Voltar');
      txt(
        'tip',
        ws && playing()
          ? 'A partida em equipe continua durante a consulta.'
          : 'Clique na cena e mova o mouse. Você também pode arrastar ou usar as setas.',
      );
    }
    if (name === 'atlas') atlas(l, s, p, guide);
    if (name === 'bag') readMail();
  }
  show('utility', name === 'info' || (!name && !s));
  show('hud', !!playing() && !name);
}
function change(name) {
  if (playing() && !p.menu && !p.puzzle) {
    modal(screen === name ? '' : name);
    if (!screen && name !== 'bag') capture();
  }
}
const levels = ['Leves', 'Médios', 'Altos'];
function setQuality(i) {
  quality = i;
  v?.settings(i);
  txt('quality', 'Gráficos · ' + levels[i]);
}
click('quality', () => setQuality((quality + 1) % 3));
click('sound', () => {
  sound = !sound;
  audioOn(sound);
  txt('sound', sound ? 'Som ligado' : 'Som desligado');
  if (!sound) window.speechSynthesis?.cancel();
});
click('manual', () => modal('info'));
click('preview', () => {
  audioOn(sound);
  modal('bag');
});
click('choose', () => change('jobs'));
click('closet', () => change('lobby'));
click('switch', seatMenu);
click('offers', (e) => {
  const node = e.target.closest('[data-route]');
  if (!node) return;
  send({ t: 'route', kind: +node.dataset.route });
  effect('chime');
  modal();
  capture();
});
click('seats', (e) => {
  const slot = e.target.dataset.place;
  if (slot == null) return;
  send({ t: 'seat', slot: slot === 'random' ? slot : +slot });
  modal();
  capture();
});
click('quick', (e) => {
  const a = e.target.closest('[data-tool]');
  if (a) send({ t: 'equip', item: a.dataset.tool });
});
click('insideBag', (e) => {
  const a = e.target.closest('[data-equip]');
  if (a) {
    send({ t: 'equip', item: +a.dataset.equip });
    modal();
    capture();
  }
});
click('pause', () => change('info'));
click('map', () => change('atlas'));
click('inventory', () => change('bag'));
click('guide', () => {
  guide = !guide;
  atlas(l, s, p, guide);
});
for (const a of document.querySelectorAll('.close'))
  a.onclick = () => {
    modal();
    capture();
  };
for (const a of document.querySelectorAll('.leave'))
  a.onclick = () => {
    ws?.close();
    location.replace(location.pathname + (params.has('seed') ? '?seed=' + seed : ''));
  };
for (const a of document.querySelectorAll('.dismiss')) a.onclick = () => send({ t: 'key', key: 'Escape' });
for (const a of ['retry', 'back', 'shuffle', 'abort']) click(a, () => send({ t: a }));
click('tap', () => send({ t: 'key', key: 'KeyE' }));
click('roles', (e) => {
  const n = e.target.closest('[data-role]');
  if (n) send({ t: 'role', role: +n.dataset.role });
});
click('shop', (e) => {
  const { add, remove } = e.target.dataset;
  if (add || remove) send({ t: 'shop', item: add || remove, refund: !!remove });
});
click('invite', async () => {
  if (!code) return modal('info');
  const url = location.origin + location.pathname + '?room=' + code;
  try {
    await navigator.clipboard.writeText(url);
    toast('Convite copiado!');
  } catch {
    prompt('Link de convite', url);
  }
});
function controls() {
  const names = ['Térreo', '1º andar', '2º andar', '3º andar', '4º andar', 'Cobertura'];
  $('floors').innerHTML = names
    .map((name, i) => '<button data-level="' + i + '">' + name + '</button>')
    .reverse()
    .join('');
}
click('floors', (e) => {
  if (e.target.dataset.level !== undefined) send({ t: 'floor', floor: +e.target.dataset.level });
});
function ready() {
  try {
    if (!v) {
      v = renderer(canvas);
      setQuality(quality < 0 ? v.quality() : quality);
    }
    return true;
  } catch (err) {
    console.error(err);
    modal('online');
    show('form', false);
    txt('message', 'Não foi possível abrir o 3D');
    txt('status', 'Ative a aceleração gráfica e use um navegador com WebGL 2.');
    return false;
  }
}
function connect(room) {
  if (!ready()) return;
  const n = ++initCount;
  modal('online');
  show('form', false);
  txt('message', 'Conectando à oficina…');
  txt('status', 'A primeira conexão pode levar até um minuto.');
  const base = ['localhost', '127.0.0.1'].includes(location.hostname)
    ? 'http://127.0.0.1:8787'
    : 'https://natal-salas-rafael.onrender.com';
  const error = (why) => {
    if (n !== initCount) return;
    s = null;
    phase = '';
    unlock();
    modal('online');
    show('form', false);
    txt('message', 'Sala indisponível');
    txt('status', why);
  };
  fetch(base + '/healthz', { cache: 'no-store', signal: AbortSignal.timeout(90000) })
    .then((response) => {
      if (!response.ok) throw Error();
      ws = new WebSocket(base.replace(/^http/, 'ws') + '/play');
      ws.onopen = () => send({ t: 'join', version: 4, query: 'seed=' + seed, code: room });
      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.t === 'welcome') {
          code = msg.code;
          id = msg.id;
        }
        if (msg.t === 'state') {
          netPrevious = s;
          netAt = performance.now();
          s = msg.s;
        }
      };
      ws.onclose = (e) =>
        error(
          e.code === 4004
            ? 'Confira o código da sala.'
            : e.code === 4001
              ? 'A sala está cheia ou já iniciou a viagem.'
              : 'Conexão encerrada. Crie uma nova sala ou jogue solo.',
        );
    })
    .catch(() => error('Servidor de equipe inacessível. Tente novamente em instantes.'));
}
click('start', () => {
  audioOn(sound);
  if (!ready()) return;
  local = new North('seed=' + seed);
  id = local.join();
  s = local.s;
});
click('create', () => {
  audioOn(sound);
  connect('');
});
click('join', () => {
  modal('online');
  show('form');
  txt('message', 'Entrar na oficina');
  txt('status', 'Use o código de oito caracteres.');
  $('code').focus();
});
$('form').onsubmit = (e) => {
  e.preventDefault();
  const k = $('code').value.trim().toUpperCase();
  if (!/^[0-9A-F]{8}$/.test(k)) return txt('status', 'O código tem oito caracteres.');
  audioOn(sound);
  connect(k);
};
function phaseChange() {
  phase = s.phase;
  modal();
  unlock();
  for (const name of ['home', 'lobby', 'hud', 'report', 'utility']) show(name, false);
  txt('toast', '');
  rest();
  refreshPlans();
  lastRender = 0;
  if (phase === 'lobby' || phase === 'play') {
    yaw = p.yaw;
    pitch = phase === 'lobby' ? 0.065 : 0.011;
    orbit = 0;
    prevRide = false;
    wasSeated = aboard(p);
    show('hud');
    $('curtain')
      .getAnimations()
      .forEach((a) => a.cancel());
    $('curtain').animate([{ opacity: 0.97 }, { opacity: 0 }], { duration: 840, easing: 'ease-out' });
    return;
  }
  show('report');
  show('retry', s.host === id && phase === 'lost');
  show('back', s.host === id);
  txt('summary', phase === 'won' ? 'Entrega concluída' : 'Fim da tentativa');
  txt('outcome', phase === 'won' ? 'Família ' + s.job.family : s.caught);
  txt(
    'stats',
    s.drops +
      ' de ' +
      s.gifts.length +
      ' presentes  •  ' +
      Math.ceil(s.duration) +
      ' s  •  ' +
      s.rescues +
      ' resgates  •  ' +
      s.wakes +
      ' despertares' +
      (phase === 'won' ? '  •  +' + s.job.reward + ' moedas' : ''),
  );
}
function events() {
  for (const e of s.events) {
    if (e.n <= lastEvent) continue;
    lastEvent = e.n;
    if (e.id !== null && e.id !== id) continue;
    if (e.msg && !(screen === 'bag' && ['pick', 'chime'].includes(e.type))) toast(e.msg);
    effect(e.type, l && inLot(p, l));
    if (sound && ['child', 'investigate'].includes(e.type) && window.speechSynthesis) {
      const line = new SpeechSynthesisUtterance(e.msg);
      line.lang = 'pt-BR';
      line.pitch = e.type === 'child' ? 1.48 : 0.84;
      line.rate = 0.92;
      window.speechSynthesis.speak(line);
    }
  }
}
const angle = (x, y) => {
  if (p && aboard(p)) orbit += x;
  else yaw += x;
  pitch = clamp(pitch - y, aboard(p) ? -0.59 : -1.23, aboard(p) ? 0.29 : 1.23);
};
function button(key) {
  if (key === 'Escape') {
    if (p?.menu || p?.puzzle) send({ t: 'key', key });
    else if (screen && screen !== 'online') modal();
    else if (playing()) change('info');
    return;
  }
  if (!playing()) {
    if (key === 'KeyI' && screen === 'bag') modal();
    else if (key === 'KeyI' && !screen && !phase) modal('bag');
    return;
  }
  if (key === 'KeyI') {
    change('bag');
    return;
  }
  if (key === 'KeyY') {
    seatMenu();
    return;
  }
  if (key === 'KeyG') {
    guide = !guide;
    if (screen === 'atlas') atlas(l, s, p, guide);
    return;
  }
  if (phase === 'lobby' && !aboard(p)) {
    if (key === 'KeyJ' || key === 'KeyP') {
      change(key === 'KeyJ' ? 'jobs' : 'lobby');
      return;
    }
    if (!screen && key === 'KeyE') {
      if (atShop(p)) return change('counter');
      if (atBoard(p)) return change('jobs');
      if (atMirror(p)) return change('lobby');
      if (nearSled(s, p)) return seatMenu();
    }
  }
  if (key === 'KeyM' && phase === 'play') {
    change('atlas');
    return;
  }
  if (screen && screen !== 'lock') return;
  keys.add(key);
  const num = Number(key.replace('Digit', ''));
  if (num >= 1 && num <= 5) {
    send({ t: 'equip', item: ['kit', 'pick', 'rope', 'ball', 'tarp'][num - 1] });
    return;
  }
  if (
    ['KeyE', 'KeyH', 'KeyQ', 'KeyB', 'KeyU', 'KeyL', 'KeyV', 'KeyR', 'Space', 'KeyF', 'KeyT'].includes(key)
  ) {
    if (!screen) movement();
    send({ t: 'key', key });
  }
}
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.metaKey || e.altKey) return;
  if (
    playing() &&
    (!e.ctrlKey ||
      ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyE', 'KeyF', 'KeyH', 'KeyL', 'Space', 'KeyQ'].includes(e.code))
  )
    e.preventDefault();
  if (!e.repeat) button(e.code);
});
addEventListener('keyup', (e) => {
  if (keys.delete(e.code) && playing()) movement();
});
addEventListener('blur', () => {
  rest();
  if (local && active()) modal('info');
});
canvas.onpointerdown = (e) => {
  if (!active()) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  if (e.pointerType === 'mouse') {
    if (lock() && e.button === 0 && !aboard(p) && phase === 'play') {
      const key = { ball: 'KeyB', tarp: 'KeyT', pick: 'KeyL', kit: 'KeyQ' }[p.hold] || 'KeyE';
      button(key);
    } else capture();
  } else canvas.setPointerCapture(e.pointerId);
};
addEventListener('mousemove', (e) => {
  if (
    lock() &&
    active() &&
    !p.ride &&
    performance.now() - aimStart > 160 &&
    Math.abs(e.movementX) < 380 &&
    Math.abs(e.movementY) < 290
  )
    angle(e.movementX * 0.00255, e.movementY * 0.00255);
});
addEventListener('pointermove', (e) => {
  if (lock() || !active() || drag?.id !== e.pointerId) return;
  angle((e.clientX - drag.x) * 0.005, (e.clientY - drag.y) * 0.005);
  drag.x = e.clientX;
  drag.y = e.clientY;
});
addEventListener('pointerup', (e) => {
  drag = null;
  if (e.pointerType === 'mouse') {
    for (const code of ['KeyB', 'KeyT', 'KeyL', 'KeyQ', 'KeyE']) keys.delete(code);
    movement();
  }
});
addEventListener('wheel', (e) => {
  if (!active() || aboard(p) || !lock() || !e.deltaY) return;
  const allowed = ['kit', 'pick', 'rope', 'ball', 'tarp'].filter((k) => k === 'kit' || p[k]);
  const index = Math.max(0, allowed.indexOf(p.hold));
  send({ t: 'equip', item: allowed[(index + Math.sign(e.deltaY) + allowed.length) % allowed.length] });
});
for (const node of document.querySelectorAll('[data-hold]')) {
  node.onpointerdown = (e) => {
    node.setPointerCapture(e.pointerId);
    button(node.dataset.hold);
  };
  node.onlostpointercapture = () => {
    keys.delete(node.dataset.hold);
    movement();
  };
}
const stick = $('stick');
stick.onpointermove = (e) => {
  if (!stick.hasPointerCapture(e.pointerId)) return;
  const b = stick.getBoundingClientRect(),
    x = e.clientX - b.x - b.width / 2,
    z = e.clientY - b.y - b.height / 2,
    d = Math.max(39, Math.hypot(x, z));
  joyX = x / d;
  joyZ = z / d;
  stick.firstElementChild.style.transform = 'translate(' + joyX * 39 + 'px,' + joyZ * 39 + 'px)';
};
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId);
  stick.onpointermove(e);
};
stick.onlostpointercapture = () => {
  joyX = joyZ = 0;
  stick.firstElementChild.style.transform = '';
};
setInterval(() => {
  if (ws && playing()) movement();
}, 60);

// Interpolate the displayed positions only. Server snapshots still decide every action.
let netPrevious,
  netAt = 0;
function display(now) {
  const prior = netPrevious;
  if (!ws || !prior || prior.phase !== s.phase || now - netAt >= 50) return s;
  const u = clamp((now - netAt) / 50);
  const blend = (a, b) => {
    if (!a || !b || Math.hypot(a.x - b.x, a.z - b.z) > 4 || a.seat !== b.seat) return b;
    const q = { ...b };
    for (const k of ['x', 'y', 'z', 'walked', 'rise', 'stand', 'exposure', 'draw', 'lean'])
      if (Number.isFinite(a[k]) && Number.isFinite(b[k])) q[k] = a[k] + (b[k] - a[k]) * u;
    for (const k of ['angle', 'yaw'])
      if (Number.isFinite(a[k]) && Number.isFinite(b[k]))
        q[k] = a[k] + Math.atan2(Math.sin(b[k] - a[k]), Math.cos(b[k] - a[k])) * u;
    return q;
  };
  const next = {
    ...s,
    time: prior.time + (s.time - prior.time) * u,
    players: s.players.map((a) =>
      blend(
        prior.players.find((b) => b.id === a.id),
        a,
      ),
    ),
    sled: blend(prior.sled, s.sled),
    people: s.people.map((n, i) => blend(prior.people[i], n)),
    dog: blend(prior.dog, s.dog),
    open: { ...s.open },
  };
  for (const k in s.open) next.open[k] = (prior.open[k] || 0) * (1 - u) + s.open[k] * u;
  return next;
}
function frame(now) {
  requestAnimationFrame(frame);
  const delta = Math.min(0.4, Math.max(0, (now - last) / 1000)),
    dt = Math.min(0.18, delta),
    t = now / 1000;
  last = now;
  if (!s) return;
  p = s.players.find((a) => a.id === id);
  if (!p) return;
  if (s.phase !== phase) phaseChange();
  if (playing() && wasSeated && !aboard(p)) yaw = p.yaw;
  if (active()) {
    const k = (key) => +keys.has('Arrow' + key);
    angle(dt * 1.93 * (k('Right') - k('Left')), dt * 1.4 * (k('Down') - k('Up')));
  }
  if (
    local &&
    (!screen ||
      screen === 'lock' ||
      screen === 'lift' ||
      (screen !== 'info' && phase === 'play') ||
      s.launch > 0)
  ) {
    movement();
    for (let left = delta; left > 0.00001; left -= 1 / 60) local.tick(Math.min(left, 1 / 60));
    if (s.phase !== phase) phaseChange();
  }
  events();
  if (!playing()) return;
  if (phase === 'lobby') {
    refreshPlans();
    music();
  }
  if (phase === 'lobby' && screen === 'lobby') {
    paintMenu();
    v.showLobby(s, id, t, dt);
    return;
  }
  if (aboard(p) !== wasSeated) {
    yaw = p.yaw;
    pitch = 0.009;
    orbit = 0;
    wasSeated = aboard(p);
  }
  if (aboard(p) && Math.abs(s.sled.speed) > 2 && !drag && !lock()) orbit *= Math.exp(-dt * 3);
  if (screen) paintMenu();
  if (prevRide && !p.ride) {
    yaw = p.yaw;
    pitch = -0.03;
  }
  prevRide = !!p.ride;
  if (p.puzzle) {
    modal('lock');
    mechanism(l, s, p);
  } else if (p.menu) {
    modal('lift');
  } else if (['lock', 'lift'].includes(screen)) {
    modal();
  }
  if (!screen) {
    hud(l, s, p, guide, yaw, lock(), code);
    const f = p.ride;
    const descent = f?.type === 'chimney' && (!l.narrow || p.role !== 0) ? f.t / f.duration : 0;
    $('soot').style.opacity = clamp(Math.min((descent - 0.57) * 9, (1 - descent) * 16));
  }
  if (screen === 'atlas' && ws) atlas(l, s, p, guide);
  if (screen === 'bag' && now - lastHint > 220) {
    letter(l, s, p);
    lastHint = now;
  }
  if (s.launch > 0) $('curtain').style.opacity = clamp((s.launch - 2.1) * 2);
  else $('curtain').style.opacity = 0;
  const still = screen && screen !== 'lift';
  if (!still || now - lastRender > (ws ? 300 : 1300) || lastRender === 0) {
    const renderState = display(now);
    v.render(
      renderState,
      renderState.players.find((q) => q.id === id),
      l,
      yaw,
      pitch,
      t,
      dt,
      orbit,
    );
    lastRender = now;
  }
}
controls();
requestAnimationFrame(frame);
txt('start', 'Jogar solo');
$('start').disabled = false;
const room = params.get('room')?.toUpperCase();
if (room && /^[A-F0-9]{8}$/.test(room)) connect(room);
else if (params.has('bilhete')) modal('bag');
