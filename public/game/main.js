import { makeRadar } from './radar.js';
import { readMap } from './map.js';
import { T, red, pine, shade } from './shapes.js';
import { outside, inside } from './world.js';
import { parcel } from './props.js';
import { makeActor } from './crew.js';
import { Delivery } from './simulation.js';
import { translations } from './words.js';
import { music, effect, audioOn } from './sound.js';

const $ = (id) => document.getElementById(id);
const url = new URL(location.href);
let lang = url.searchParams.get('lang') === 'en' ? 'en' : 'pt';
let text = translations[lang];
const canvas = $('world');
const context = canvas.getContext('webgl2', { antialias: true, alpha: false });
if (!context) {
  $('loading').textContent = text.webgl;
  const link = document.createElement('a');
  link.href = 'arte.html';
  link.textContent = text.art;
  $('loading').append(link);
  throw new Error('WebGL 2 required');
}
const renderer = new T.WebGLRenderer({ canvas, context, antialias: true });
renderer.shadowMap.type = T.PCFSoftShadowMap;
const camera = new T.PerspectiveCamera(52, 1, 0.075, 124);
const config = readMap(url.searchParams);
const { seed } = config;
$('amount').value = config.count;
const outdoors = outside(config);
const radar = makeRadar($('radar'), outdoors.layout);
const indoors = outdoors.layout.destinations.map((h) => inside(h.style));
const game = new Delivery(outdoors, indoors);
const crew = [0, 1, 2, 3].map(makeActor);
const parcels = [red, 0x3c60ad, pine].map((color) => parcel(new T.Group(), color));
const shadow = shade(outdoors.scene, 0, 0.052, 0, 2.12, 1.61);
const prints = Array.from({ length: 34 }, () =>
  shade(outdoors.scene, 0, 0.06, 0, 0.297, 0.476, 0x3b4970, 0.53),
);
prints.forEach((p) => (p.visible = false));
let foot = 0;
let selected = 0;
let actor = crew[0];
let state = 'menu',
  clock = 0,
  toastUntil = 0,
  orbit = 0,
  elevation = 0.374;
const graphicsInfo = context.getExtension('WEBGL_debug_renderer_info');
const software =
  graphicsInfo &&
  /swiftshader|llvmpipe|software/i.test(context.getParameter(graphicsInfo.UNMASKED_RENDERER_WEBGL));
let quality = software ? 0 : 2,
  sound = true,
  frameCount = 0,
  lastReport = 0;
let inputX = 0,
  inputZ = 0;
let dragging = null;
let previous = performance.now();
const keys = new Set();
const target = new T.Vector3(),
  destination = new T.Vector3(),
  eye = new T.Vector3();
const anchor = new T.Vector3();
const meter = document.querySelector('meter');

function resize() {
  camera.aspect = innerWidth / innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, [0.69, 1, 1.5, 2][quality], 2000 / innerWidth));
  renderer.shadowMap.enabled = quality >= 2;
  renderer.setSize(innerWidth, innerHeight, false);
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

function choose(n) {
  actor.model.removeFromParent();
  selected = (n + crew.length) % crew.length;
  actor = crew[selected];
  outdoors.scene.add(actor.model);
  actor.model.position.set(0, 0.045, 4.45);
  actor.model.rotation.y = -0.29;
  $('name').textContent = text.names[selected];
}

function translate() {
  text = translations[lang];
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  document.querySelectorAll('[data-text]').forEach((el) => (el.textContent = text[el.dataset.text]));
  $('name').textContent = text.names[selected];
  $('language').textContent = lang === 'en' ? 'PT' : 'EN';
  $('sound').textContent = sound ? text.sound : text.mute;
  $('pause').setAttribute('aria-label', text.paused);
  updateMenuLinks();
  $('right').setAttribute('aria-label', lang === 'pt' ? 'Próximo' : 'Next');
  $('left').setAttribute('aria-label', lang === 'pt' ? 'Anterior' : 'Previous');
  $('bindings').replaceChildren(
    ...text.bindings.map(([keys, action]) => {
      const row = document.createElement('div');
      const label = document.createElement('b');
      label.textContent = keys;
      row.append(label, action);
      return row;
    }),
  );
  $('quality').replaceChildren(...text.qualities.map((name, i) => new Option(name, i)));
  $('quality').value = quality;
}

function updateMenuLinks() {
  config.count = +$('amount').value;
  const params = new URLSearchParams({ ...config, lang });
  $('art').href = 'arte.html?' + params;
  $('map-link').href = 'editor.html?' + params;
}
$('amount').onchange = updateMenuLinks;

function setView(mode) {
  state = mode;
  keys.clear();
  inputX = inputZ = 0;
  $('stick').firstElementChild.style.transform = '';
  $('menu').hidden = mode !== 'menu';
  $('tools').hidden = !['play', 'menu'].includes(mode);
  $('hud').hidden = mode !== 'play';
  $('pause').hidden = mode !== 'play';
  $('toast').textContent = '';
  dragging = null;
}
function start() {
  $('panel').close();
  game.count = Number($('amount').value);
  game.reset();
  setView('play');
  audioOn(sound);
  orbit = 0;
  elevation = 0.374;
  for (const p of prints) p.visible = false;
  outdoors.scene.add(actor.model, shadow);
  actor.model.position.set(0, 0, 9);
  followCamera(1, true);
  effect('pick');
}

function timeLabel(t) {
  return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0');
}

function panel(mode) {
  setView(mode);
  const done = mode === 'done';
  $('heading').textContent = done ? text.clear : mode === 'pause' ? text.paused : text.help;
  $('instructions').hidden = done;
  $('back').hidden = mode === 'help';
  $('amount').disabled = mode === 'pause';
  $('report').hidden = !done;
  $('resume').textContent = done ? text.again : mode === 'pause' ? text.resume : text.close;
  if (done) {
    const title = game.awakened ? text.chaos : game.slips ? text.ice : text.stealth;
    const points = Math.max(
      0,
      game.delivered * 500 + 300 - 80 * game.awakened - 10 * game.slips - Math.floor(game.time),
    );
    $('report').textContent = [
      title,
      text.presents + '  ' + game.delivered + '/' + game.count,
      text.time + '  ' + timeLabel(game.time),
      text.distance + '  ' + Math.round(game.walked) + ' m',
      text.woken + '  ' + game.awakened,
      text.slips + '  ' + game.slips,
      text.points + '  ' + points,
    ].join('\n');
  }
  $('panel').showModal();
}
function backToMenu() {
  $('panel').close();
  setView('menu');
  for (const item of parcels) item.removeFromParent();
  outdoors.scene.add(shadow);
  choose(selected);
  orbit = 0;
}
function resume() {
  $('panel').close();
  if (state === 'done') start();
  else if (state === 'pause') setView('play');
  else backToMenu();
}
$('panel').addEventListener('cancel', (event) => {
  event.preventDefault();
  resume();
});
$('start').onclick = start;
$('resume').onclick = resume;
$('back').onclick = backToMenu;
$('pause').onclick = () => panel('pause');
$('help').onclick = () => panel('help');
$('quality').onchange = () => {
  quality = +$('quality').value;
  resize();
};
$('left').onclick = () => choose(selected - 1);
$('right').onclick = () => choose(selected + 1);
$('sound').onclick = () => {
  sound = !sound;
  audioOn(sound);
  $('sound').textContent = sound ? text.sound : text.mute;
  if (sound) effect('pick');
};
$('language').onclick = () => {
  lang = lang === 'pt' ? 'en' : 'pt';
  url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);
  translate();
};

function press(code) {
  if (state === 'play') {
    keys.add(code);
    game.action(code);
    if (code === 'Escape') panel('pause');
  } else if (state === 'menu') {
    if (code === 'ArrowLeft') choose(selected - 1);
    if (code === 'ArrowRight') choose(selected + 1);
    if (code === 'Enter') start();
  }
}
window.addEventListener('keydown', (e) => {
  if (e.code === 'F3') {
    e.preventDefault();
    if (!e.repeat) $('stats').hidden = !$('stats').hidden;
  }
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || $('panel').open) return;
  if (e.code === 'Enter' && ['BUTTON', 'A'].includes(document.activeElement.tagName)) return;
  if ((e.code === 'Space' || e.code === 'Escape') && state === 'play') e.preventDefault();
  press(e.code);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => {
  if (state === 'play') panel('pause');
});
canvas.onpointerdown = (e) => {
  dragging = [e.clientX, e.clientY];
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (!dragging || (game.inside && state === 'play')) return;
  orbit -= (e.clientX - dragging[0]) * 0.006;
  elevation = T.MathUtils.clamp(elevation + (e.clientY - dragging[1]) * 0.005, 0.045, 1.08);
  dragging = [e.clientX, e.clientY];
};
canvas.onlostpointercapture = () => (dragging = null);
document.querySelectorAll('[data-key]').forEach((button) => {
  button.onpointerdown = (e) => {
    button.setPointerCapture(e.pointerId);
    press(button.dataset.key);
  };
  button.onlostpointercapture = () => keys.delete(button.dataset.key);
});
const stick = $('stick');
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId);
  stick.onpointermove(e);
};
stick.onpointermove = (e) => {
  if (!stick.hasPointerCapture(e.pointerId)) return;
  const rect = stick.getBoundingClientRect();
  inputX = (e.clientX - rect.x - rect.width / 2) / 37;
  inputZ = (e.clientY - rect.y - rect.height / 2) / 37;
  const scale = 37 / Math.max(1, Math.hypot(inputX, inputZ));
  stick.firstElementChild.style.transform =
    'translate(' + inputX * scale + 'px,' + inputZ * scale + 'px)';
};
stick.onlostpointercapture = () => {
  inputX = inputZ = 0;
  stick.firstElementChild.style.transform = '';
};

function input(dt) {
  const down = (key) => Number(keys.has(key));
  if (!game.inside) orbit += dt * 2.33 * (down('ArrowLeft') - down('ArrowRight'));
  const x = down('KeyD') - down('KeyA') + inputX;
  const z = down('KeyS') - down('KeyW') + inputZ;
  const norm = Math.max(1, Math.hypot(x, z));
  const a = game.inside ? 0 : orbit;
  return {
    x: (x * Math.cos(a) + z * Math.sin(a)) / norm,
    z: (z * Math.cos(a) - x * Math.sin(a)) / norm,
    run: keys.has('ShiftLeft') || keys.has('ShiftRight'),
    crouch: keys.has('KeyC'),
  };
}

function followCamera(dt, cut = false) {
  const p = game.player;
  const narrow = camera.aspect < 1;
  if (game.inside) {
    target.set(p.x * 0.69, 1.085, p.z * 0.74);
    destination.set(target.x, 4.65, p.z + (narrow ? 7.27 : 6.36));
  } else {
    target.set(p.x, 1.326 + p.y * 0.507, p.z);
    const length = (narrow ? 6.31 : 5.41) * Math.cos(elevation);
    const dx = Math.sin(orbit) * length,
      dz = Math.cos(orbit) * length;
    // Shorten a camera ray before it crosses a building or a large tree.
    let factor = 1;
    for (const [x, z, w, d] of outdoors.blocks) {
      if (Math.min(w, d) < 1.25) continue;
      for (let t = 0.12; t < factor; t += 0.06) {
        if (Math.abs(p.x + dx * t - x) < w + 0.28 && Math.abs(p.z + dz * t - z) < d + 0.28) {
          factor = Math.max(0.27, t - 0.08);
          break;
        }
      }
    }
    destination.set(
      p.x + dx * factor,
      target.y + Math.sin(elevation) * 5.66 + 2.28 * (1 - factor),
      p.z + dz * factor,
    );
  }
  camera.position.lerp(destination, cut ? 1 : 1 - Math.exp(-13.1 * dt));
  eye.lerp(target, cut ? 1 : 1 - Math.exp(-16 * dt));
  camera.lookAt(eye);
}

function menuFrame(t, dt) {
  const vertical = camera.aspect < 0.8;
  actor.model.rotation.y = -0.253 + orbit + 0.093 * Math.sin(t * 0.52);
  actor.animate(t, dt, { velocity: 0, turn: 0, vy: 0, grounded: true, wave: t % 8 < 1.47 });
  shadow.position.set(0, 0.052, 4.45);
  const distance = vertical ? 5.25 : 3.99;
  const offset = vertical ? 0 : -0.196 * camera.aspect * distance;
  camera.position.set(offset, 1.45, 4.45 + distance);
  camera.lookAt(offset, vertical ? 1.093 : 1.342, 4.45);
}

function syncParcels() {
  game.gifts.forEach((g) => {
    const obj = parcels[g.id];
    const parent = g.status === 'held' ? actor.grip : g.inside ? indoors[g.id].scene : outdoors.scene;
    if (obj.parent !== parent) parent.add(obj);
    obj.scale.setScalar(g.id === 1 ? 1.23 : 1);
    if (g.status === 'held') obj.position.set(0, 0, 0);
    else if (g.status === 'delivered') obj.position.set(-1.711, g.id === 1 ? 0.475 : 0.39, -1.718);
    else obj.position.set(g.x, 0.386 + g.y, g.z);
    obj.rotation.y = g.status === 'free' ? 0.193 : 0;
  });
  for (let i = game.count; i < parcels.length; i++) parcels[i].removeFromParent();
}
function notify(event) {
  effect(event, game.inside);
  if (event === 'complete') return panel('done');
  if (event === 'step' && !game.inside) {
    const p = game.player;
    const print = prints[foot++ % prints.length],
      side = foot % 2 ? 0.18 : -0.18;
    print.position.set(p.x + Math.cos(p.yaw) * side, 0.061, p.z - Math.sin(p.yaw) * side);
    print.rotation.order = 'YXZ';
    print.rotation.y = p.yaw;
    print.visible = true;
  }
  if (event === 'door' || event === 'reset') {
    orbit = 0;
    game.world.scene.add(actor.model, shadow);
    followCamera(0, true);
  }
  if (event === 'pick' && game.held?.id === 1) event = 'heavy';
  if (['awake', 'slide', 'train', 'delivered', 'heavy', 'reset'].includes(event)) {
    $('toast').textContent = text[event];
    toastUntil = clock + 1.9;
  }
}
function hud() {
  const { kind, goal, ready, number } = game.task;
  $('counter').textContent = text.presents + '  ' + game.delivered + ' / ' + game.count;
  $('clock').textContent = timeLabel(game.time);
  $('objective').textContent = text.objectives[kind] + (number ? ' ' + number : '');
  $('sleep').hidden = !game.inside;
  meter.value = game.noise;
  $('hint').textContent = ready ? 'E   ·   ' + text.actions[kind] : '';
  if (clock > toastUntil) $('toast').textContent = '';
  radar(game, goal, orbit, clock);
  const marker = $('marker');
  marker.hidden = ready;
  if (ready) return;
  const d = Math.hypot(game.player.x - goal.x, game.player.z - goal.z);
  anchor.set(goal.x, kind === 'enter' ? 3.52 : kind === 'pick' ? 1.47 : 2.38, goal.z);
  camera.updateMatrixWorld();
  anchor.project(camera);
  if (anchor.z > 1) {
    const dx = goal.x - game.player.x,
      dz = goal.z - game.player.z;
    const a = game.inside ? 0 : orbit;
    anchor.x = (dx * Math.cos(a) - dz * Math.sin(a)) / d;
    anchor.y = -0.68;
  }
  marker.style.left = T.MathUtils.clamp(50 + anchor.x * 50, 6, 94) + '%';
  marker.style.top = T.MathUtils.clamp(50 - anchor.y * 50, 19, 80) + '%';
  marker.lastElementChild.textContent = Math.ceil(d) + ' m';
}
function playFrame(dt) {
  const movement = input(dt);
  let left = dt;
  while (left > 0.00001) {
    const step = Math.min(left, 1 / 60);
    game.tick(step, movement);
    left -= step;
  }
  game.events.splice(0).forEach(notify);
  const p = game.player;
  actor.model.position.set(p.x, p.y + 0.043, p.z);
  shadow.position.set(p.x, 0.051, p.z);
  actor.model.rotation.y = p.yaw;
  actor.animate(clock, dt, {
    velocity: p.speed || 0,
    grounded: p.grounded,
    vy: p.vy,
    carrying: !!game.held,
    crouch: game.crouch,
    wave: game.wave > 0,
    turn: T.MathUtils.clamp(p.turn || 0, -1, 1),
    sliding: p.sliding,
  });
  syncParcels();
  followCamera(dt);
  hud();
}

function frame(now) {
  const dt = Math.min(0.1, (now - previous) / 1000);
  previous = now;
  if (['menu', 'play'].includes(state)) {
    clock += dt;
    if (state === 'menu') menuFrame(clock, dt);
    else playFrame(dt);
    const world = state === 'menu' ? outdoors : game.world;
    world.update(dt, clock, game.alert);
    renderer.render(world.scene, camera);
    music();
    frameCount++;
    if (now - lastReport >= 1000) {
      const info = renderer.info;
      const ms = (now - lastReport) / frameCount;
      $('stats').textContent =
        Math.round(1000 / ms) +
        ' FPS  ' +
        ms.toFixed(1) +
        ' ms\n' +
        info.render.calls +
        ' draws\n' +
        info.render.triangles.toLocaleString() +
        ' triangles\n' +
        info.memory.geometries +
        ' geometries\n' +
        info.memory.textures +
        ' textures\nseed ' +
        seed;
      frameCount = 0;
      lastReport = now;
    }
  }
  requestAnimationFrame(frame);
}

translate();
choose(0);
setView('menu');
frame(performance.now());
$('loading').hidden = true;
