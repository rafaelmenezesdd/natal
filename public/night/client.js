import { clamp, plan, inLot, styles, roles } from './plan.js';
import { Expedition } from './session.js';
import { renderer } from './view.js';
import { audioOn, effect, music, paperSound } from '../game/sound.js';
import { $, show, txt, letter, atlas, lobby, hud, mechanism } from './post.js';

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
  prevLobby = '',
  last = performance.now(),
  lastRender = 0;
let aimStart = 0;
let sound = true,
  quality = -1,
  alertTimer,
  initCount = 0;
const lock = () => document.pointerLockElement === canvas;
const playing = () => s?.phase === 'play' && p;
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
      crouch: moving && !!(key('KeyC') || key('ControlLeft')),
      push: moving && keys.has('KeyE'),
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
function readMail() {
  const current = playing();
  const a = p || { role: 0, id: 0, pick: 0, rope: 0, ball: 0 };
  const data = current ? s : { round: 0, total: s?.total ?? 3, players: [a], drops: 0, carrier: a.id };
  const address = current ? l : plan(s?.seed ?? Number(seed) >>> 0, s?.first ?? 0);
  letter(address, data, a);
  if (!current) {
    txt(
      'signed',
      s
        ? 'Escolha seu equipamento antes de partir.'
        : 'Primeira carta da rota. Organize o inventário na oficina.',
    );
    if (!s) txt('routeNo', 'Oficina do Noel');
  }
}
function modal(name = '') {
  if (name === screen) return;
  if (screen === 'bag' || name === 'bag') paperSound(name === 'bag');
  if (screen) show(screen, false);
  screen = name;
  if (name) {
    unlock();
    rest();
    show(name);
    $(name).scrollTop = 0;
    if (name === 'info') {
      show('abort', playing() && s.host === id);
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
for (const name of ['mail', 'preview'])
  click(name, () => {
    audioOn(sound);
    modal('bag');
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
for (const a of ['skip', 'retry', 'back', 'shuffle', 'abort']) click(a, () => send({ t: a }));
click('tap', () => send({ t: 'key', key: 'KeyE' }));
click('go', () => {
  audioOn(sound);
  send({ t: s.host === id ? 'go' : 'ready' });
  $('go').blur();
});
click('roles', (e) => {
  const n = e.target.closest('[data-role]');
  if (n) send({ t: 'role', role: +n.dataset.role });
});
click('shop', (e) => {
  const { add, remove } = e.target.dataset;
  if (add || remove) send({ t: 'shop', item: add || remove, refund: !!remove });
});
click('length', () => send({ t: 'route', kind: s.first, total: s.total === 1 ? 3 : 1 }));
$('route').onchange = () => send({ t: 'route', kind: $('route').selectedIndex, total: s.total });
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
      ws.onopen = () => send({ t: 'join', version: 3, query: 'seed=' + seed, code: room });
      ws.onmessage = (e) => {
        const msg = JSON.parse(e.data);
        if (msg.t === 'welcome') {
          code = msg.code;
          id = msg.id;
        }
        if (msg.t === 'state') s = msg.s;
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
  local = new Expedition('seed=' + seed);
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
  for (const name of ['home', 'flight', 'lobby', 'hud', 'report', 'utility']) show(name, false);
  txt('toast', '');
  rest();
  if (phase === 'lobby') {
    yaw = 0;
    pitch = 0;
    prevLobby = '';
    show('lobby');
    return;
  }
  if (!l || l.seed !== s.seed || l.kind !== s.kind) l = local?.l || plan(s.seed, s.kind);
  if (phase === 'fly') {
    show('flight');
    show('skip', id === s.host);
    txt('stop', 'Parada ' + (s.round + 1) + '  /  ' + s.total + '  •  ' + styles[l.kind]);
    txt('street', l.house.name);
    return;
  }
  if (phase === 'play') {
    lastRender = 0;
    yaw = p.yaw;
    pitch = 0.016;
    prevRide = false;
    show('hud');
    modal('bag');
    return;
  }
  show('report');
  show('retry', s.host === id && phase === 'lost');
  show('back', s.host === id);
  txt('summary', phase === 'won' ? 'Rota completa' : 'Equipe descoberta');
  txt('outcome', phase === 'won' ? 'Feliz Natal!' : s.caught);
  txt(
    'stats',
    s.round * 2 +
      s.drops +
      ' presentes  •  ' +
      Math.ceil(s.duration) +
      ' s  •  ' +
      s.rescues +
      ' resgates  •  ' +
      s.wakes +
      ' despertares',
  );
}
function events() {
  for (const e of s.events) {
    if (e.n <= lastEvent) continue;
    lastEvent = e.n;
    if (e.id !== null && e.id !== id) continue;
    if (e.msg && !(screen === 'bag' && e.type === 'chime')) toast(e.msg);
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
  yaw += x;
  pitch = clamp(pitch - y, -1.23, 1.23);
};
function button(key) {
  if (key === 'Escape') {
    if (p?.menu || p?.puzzle) send({ t: 'key', key });
    else if (screen && screen !== 'online') modal();
    else if (playing()) change('info');
    return;
  }
  if (phase === 'fly' && ['Enter', 'Space'].includes(key)) {
    send({ t: 'skip' });
    return;
  }
  if (!playing()) {
    if (key === 'KeyI' && screen === 'bag') modal();
    else if (key === 'KeyI' && !screen && (!phase || phase === 'lobby')) modal('bag');
    return;
  }
  if (key === 'KeyI' || key === 'KeyM') {
    change(key === 'KeyI' ? 'bag' : 'atlas');
    return;
  }
  if (key === 'KeyG') {
    guide = !guide;
    if (screen === 'atlas') atlas(l, s, p, guide);
    return;
  }
  if (screen && screen !== 'lock') return;
  keys.add(key);
  if (['KeyE', 'KeyH', 'KeyQ', 'KeyB', 'KeyU', 'KeyL', 'KeyV', 'KeyR', 'Space'].includes(key)) {
    if (!screen) movement();
    send({ t: 'key', key });
  }
}
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.metaKey || e.altKey || e.ctrlKey) return;
  if (playing() || phase === 'fly') e.preventDefault();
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
  if (e.pointerType === 'mouse') capture();
  else canvas.setPointerCapture(e.pointerId);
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
addEventListener('pointerup', () => (drag = null));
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

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.18, (now - last) / 1000),
    t = now / 1000;
  last = now;
  if (!s) return;
  p = s.players.find((a) => a.id === id);
  if (!p) return;
  if (s.phase !== phase) phaseChange();
  if (active()) {
    const k = (key) => +keys.has('Arrow' + key);
    angle(dt * 1.93 * (k('Right') - k('Left')), dt * 1.4 * (k('Down') - k('Up')));
  }
  if (local && (!screen || screen === 'lock' || screen === 'lift')) {
    movement();
    for (let left = dt; left > 0.00001; left -= 1 / 60) local.tick(Math.min(left, 1 / 60));
    if (s.phase !== phase) phaseChange();
  }
  events();
  if (phase === 'lobby') {
    const hash = JSON.stringify([s.players, s.first, s.total, s.host, s.seed]);
    if (prevLobby !== hash) {
      lobby(s, p, code);
      prevLobby = hash;
      if (screen === 'bag') readMail();
    }
    if (!screen) {
      v.showLobby(s, id, t, dt);
      music();
    }
    return;
  }
  if (phase === 'fly') {
    v.render(s, p, l, yaw, pitch, t, dt);
    music();
    return;
  }
  if (phase !== 'play') return;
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
    hud(l, s, p, guide, yaw, lock());
    const f = p.ride;
    const descent = f?.type === 'chimney' && (!l.narrow || p.role !== 0) ? f.t / f.duration : 0;
    $('soot').style.opacity = clamp(Math.min((descent - 0.57) * 9, (1 - descent) * 16));
  }
  if (screen === 'atlas' && ws) atlas(l, s, p, guide);
  if (screen === 'bag' && ws) letter(l, s, p);
  const still = screen && screen !== 'lift';
  if (!still || now - lastRender > (ws ? 300 : 1300) || lastRender === 0) {
    v.render(s, p, l, yaw, pitch, t, dt);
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
