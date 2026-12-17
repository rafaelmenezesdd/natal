import { online } from './online.js';
import { nightHud, routeName, messages, powers } from './night-ui.js';
import { localPoint, chimneyHeight, assignEntries } from './entries.js';
import { entrances } from './entries.js';
import { citySettings, address } from './city.js';
import { cityScene } from './streets.js';
import { cityRoom } from './lobby.js';
import { CityDelivery } from './dispatch.js';
import { cityAtlas } from './atlas.js';
import { cityWords } from './city-words.js';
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
const city =
  url.searchParams.get('mode') !== 'village' &&
  !(!url.searchParams.has('mode') && url.searchParams.has('buildings'));
const config = city ? citySettings(url.searchParams) : { mode: 'village', ...readMap(url.searchParams) };
const { seed } = config;
let labels = cityWords[lang],
  entryNames = entrances[lang],
  guide = false,
  failedAt = null;
$('amount').value = config.count;
const outdoors = city ? cityScene(config) : outside(config);
const atlas = city ? cityAtlas(outdoors.layout, $('radar')) : null;
const radar = city ? null : makeRadar($('radar'), outdoors.layout);
const indoors = city ? null : outdoors.layout.destinations.map((h) => inside(h.style));
const game = city ? new CityDelivery(outdoors, cityRoom) : new Delivery(outdoors, indoors);
const crew = [0, 1, 2, 3].map(makeActor);
const parcels = [red, 0x3c60ad, pine].map((color) => parcel(new T.Group(), color));
const shadow = shade(outdoors.scene, 0, 0.052, 0, 2.12, 1.61);
const prints = Array.from({ length: 34 }, () =>
  shade(outdoors.scene, 0, 0.06, 0, 0.297, 0.476, 0x3b4970, 0.53),
);
prints.forEach((p) => (p.visible = false));
let foot = 0;
let selected = 0,
  team;
const bot = city ? makeActor(1) : null;
function message(value) {
  $('toast').textContent = value;
  toastUntil = clock + 2.35;
}
function control(key) {
  if (team?.active) team.key(key);
  else game.action(key);
}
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
  showRole();
}
function showRole() {
  const en = lang === 'en';
  $('role').hidden = !city;
  $('role').textContent = city
    ? powers[selected][+en] +
      ' · ' +
      (en
        ? ['Heavy lifter', 'Quiet footsteps', 'Fast rescue', 'Hide in place']
        : ['Carga pesada', 'Passos leves', 'Resgate rápido', 'Esconde-se parado'])[selected]
    : '';
}

function translate() {
  labels = cityWords[lang];
  entryNames = entrances[lang];
  text = {
    ...translations[lang],
    ...(city
      ? {
          village: labels.village,
          map: labels.map,
          keys: labels.keys,
          goal: labels.goal,
          amount: lang === 'pt' ? 'Endereços por missão' : 'Addresses per mission',
          woken: lang === 'pt' ? 'Flagrantes' : 'Times spotted',
          bindings: [...translations[lang].bindings, ['M • G', labels.locate], ['F', entryNames.change]],
        }
      : {}),
  };
  showRole();
  $('coop').hidden = !city;
  $('coop').textContent = lang === 'pt' ? 'Jogar em equipe' : 'Online co-op';
  if (city)
    text.bindings.push(
      [
        'E',
        lang === 'pt'
          ? 'Segure para abrir. C suaviza, Shift força.'
          : 'Hold to push. C gently, Shift forcefully.',
      ],
      ['L · U', lang === 'pt' ? 'Gazua • Destrancar por dentro' : 'Magic pick • Unlock from inside'],
      [
        'T · H',
        lang === 'pt'
          ? 'Ajudar na entrega • Habilidade ou resgate'
          : 'Scout • Special ability or rescue',
      ],
    );
  $('quiet').textContent = labels.quiet;
  $('atlas-button').textContent = labels.atlas;
  $('random').textContent = labels.shuffle;
  $('random').hidden = !city;
  $('change').textContent = city ? labels.classic : labels.town;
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
  $('map-link').href = (city ? 'editor.html?' : 'vila.html?') + params;
  $('change').href = './?mode=' + (city ? 'village' : 'city') + '&lang=' + lang;
  params.set('seed', crypto.getRandomValues(new Uint32Array(1))[0]);
  $('random').href = './?' + params;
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
  $('atlas-button').hidden = !city || mode !== 'play' || game.inside;
  $('toast').textContent = '';
  dragging = null;
}
function start() {
  $('panel').close();
  game.count = Number($('amount').value);
  if (city && !team?.active && game.teamRound) {
    game.done = false;
    game.round = 0;
    game.teamRound = false;
    assignEntries(outdoors.layout);
  }
  game.reset();
  if (city) {
    game.actorId = selected;
    game.teamRound = !!team?.active;
  }
  failedAt = null;
  guide = false;
  setView('play');
  audioOn(sound);
  orbit = 0;
  elevation = city ? 0.275 : 0.374;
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
  const lost = mode === 'lost';
  const done = mode === 'done' || lost;
  $('panel').classList.toggle('lost', lost);
  $('heading').textContent = done ? text.clear : mode === 'pause' ? text.paused : text.help;
  $('instructions').hidden = done;
  $('back').hidden = mode === 'help';
  $('amount').disabled = mode === 'pause';
  $('report').hidden = !done;
  $('resume').textContent = done ? text.again : mode === 'pause' ? text.resume : text.close;
  if (done) {
    if (city) $('resume').textContent = lang === 'pt' ? 'Nova missão' : 'New mission';
    const title = game.awakened ? text.chaos : game.slips ? text.ice : text.stealth;
    const points = Math.max(
      0,
      game.delivered * 500 + 300 - 80 * game.awakened - 10 * game.slips - Math.floor(game.time),
    );
    $('report').textContent = [
      title,
      (city ? (lang === 'pt' ? 'Endereços' : 'Addresses') : text.presents) +
        '  ' +
        game.delivered +
        '/' +
        game.count,
      text.time + '  ' + timeLabel(game.time),
      text.distance + '  ' + Math.round(game.walked) + ' m',
      text.woken + '  ' + game.awakened,
      text.slips + '  ' + game.slips,
      text.points + '  ' + points,
    ].join('\n');
  }
  if (lost) {
    $('heading').textContent = labels.fail;
    $('resume').textContent = labels.retry;
    const where = city
      ? address(
          game.loss ? outdoors.layout.homes[game.loss.id] : game.home,
          game.loss?.unit ?? game.unit,
          lang === 'en',
        )
      : '';
    const child = (game.loss?.notice || game.notice) === 'child';
    $('report').textContent = [
      child ? (lang === 'pt' ? 'A criança viu a equipe!' : 'The child spotted you!') : labels.reason,
      where,
      (city ? (lang === 'pt' ? 'Endereços' : 'Addresses') : text.presents) +
        ' ' +
        game.delivered +
        '/' +
        game.count,
      '',
      labels.careful,
    ].join('\n');
  }
  $('panel').showModal();
}
function backToMenu() {
  if (team?.active) team.disconnect();
  $('sheet').close();
  bot?.model.removeFromParent();
  $('panel').close();
  setView('menu');
  for (const item of parcels) item.removeFromParent();
  outdoors.scene.add(shadow);
  shadow.visible = true;
  choose(selected);
  orbit = 0;
}
function resume() {
  $('panel').close();
  if (state === 'done' || state === 'lost') {
    if (team?.active) team.retry();
    else start();
  } else if (state === 'pause') setView('play');
  else backToMenu();
}
$('panel').addEventListener('cancel', (event) => {
  event.preventDefault();
  resume();
});
$('start').onclick = start;
$('resume').onclick = resume;
$('back').onclick = backToMenu;
$('pause').onclick = () => {
  if (!game.done) panel('pause');
};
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

function sheet(kind) {
  setView(kind);
  const map = kind === 'atlas';
  $('atlas').hidden = $('legend').hidden = $('guide').hidden = !map;
  $('sheet-title').textContent = map ? labels.atlasTitle : labels.up;
  $('return').textContent = text.resume;
  $('legend').textContent = labels.legend;
  $('guide').textContent = guide ? labels.hintOff : labels.hintOn;
  $('sheet-goal').textContent = game.goalHome
    ? labels.to + address(game.goalHome, game.goalHome.unit, lang === 'en')
    : map
      ? text.objectives[game.task.kind]
      : address(game.home);
  $('floors').replaceChildren();
  $('sheet-route').hidden = !map || !game.goalHome;
  if (map) {
    if (game.goalHome) $('sheet-route').textContent = accessText();
    atlas.show($('atlas'), game, guide);
  } else {
    for (let floor = 1; floor < game.home.floors; floor++) {
      const b = document.createElement('button');
      const unit = 100 * floor + 1;
      b.textContent = unit;
      b.onclick = () => {
        if (team?.active) team.send({ t: 'unit', unit });
        else game.goTo(unit);
        closeSheet();
      };
      $('floors').append(b);
    }
  }
  $('sheet').showModal();
}
function accessText() {
  const h = game.goalHome;
  const options = h.routes.map((r) => routeName(r, h, entryNames, lang === 'en'));
  if (game.opened.has(h.id)) options.unshift(entryNames.door);
  return options[game.choice] + '   ·   F / ' + options[(game.choice + 1) % options.length];
}
function changeRoute() {
  if (!city || !game.goalHome || game.inside || game.flight || game.roof || game.puzzle || game.push)
    return;
  if (team?.active) team.key('KeyF');
  game.action('KeyF');
  guide = true;
  if (state === 'atlas') {
    $('sheet-route').textContent = accessText();
    $('guide').textContent = labels.hintOff;
    atlas.show($('atlas'), game, guide);
  }
}
$('entry').onclick = changeRoute;
$('sheet-route').onclick = changeRoute;
function closeSheet() {
  $('sheet').close();
  setView('play');
}
function toggleGuide() {
  guide = !guide;
  if (state === 'atlas') {
    atlas.show($('atlas'), game, guide);
    $('guide').textContent = guide ? labels.hintOff : labels.hintOn;
  } else {
    $('toast').textContent = guide
      ? lang === 'pt'
        ? 'Rota ativada'
        : 'Route shown'
      : lang === 'pt'
        ? 'Rota oculta'
        : 'Route hidden';
    toastUntil = clock + 1;
  }
}
$('guide').onclick = toggleGuide;
$('sheet').oncancel = (e) => {
  e.preventDefault();
  closeSheet();
};
$('return').onclick = closeSheet;
$('atlas-button').onclick = () => sheet('atlas');
function press(code) {
  if (game.done && state === 'play') return;
  if (state === 'play' && game.puzzle) {
    if (code === 'Escape' || code.startsWith('Digit')) control(code);
    return;
  }
  if (state === 'play' && code === 'Escape' && game.push) {
    control(code);
    return;
  }
  if (state === 'play' && game.roof && code !== 'Escape') {
    keys.add(code);
    if (code === 'KeyH') control(code);
    return;
  }
  if (city && code === 'KeyF' && (state === 'atlas' || state === 'play')) return changeRoute();
  if (game.flight && code !== 'Escape') return;
  if (city && code === 'KeyM' && state === 'atlas') return closeSheet();
  if (city && code === 'KeyG' && (state === 'play' || state === 'atlas') && !game.inside)
    return toggleGuide();
  if (city && code === 'KeyM' && state === 'play' && !game.inside) return sheet('atlas');
  if (state === 'play') {
    keys.add(code);
    if (['KeyL', 'KeyU', 'KeyH', 'KeyT', 'KeyB', 'KeyR', 'KeyE', 'KeyQ', 'Space'].includes(code))
      control(code);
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
  if ($('party').open || e.repeat || e.ctrlKey || e.metaKey || e.altKey || $('panel').open) return;
  if (e.code === 'Enter' && ['BUTTON', 'A'].includes(document.activeElement.tagName)) return;
  if ((e.code === 'Space' || e.code === 'Escape') && state === 'play') e.preventDefault();
  press(e.code);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => {
  if (state === 'play' && !game.done) {
    if (team?.active) {
      keys.clear();
      inputX = inputZ = 0;
    } else panel('pause');
  }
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
    push: keys.has('KeyE'),
  };
}

function followCamera(dt, cut = false) {
  const p = game.player;
  const narrow = camera.aspect < 1;
  if (game.roof) {
    const h = game.roofHome,
      a = h.angle - 0.4;
    const [x, z] = localPoint(h, -0.291 * h.facade + 0.31, -1.07);
    const f = game.roof.pop ? Math.min(1, game.roof.pop / 1.6) : 0;
    const d = (narrow ? 7.1 : 5.48) + f * 4;
    target.set(x + (p.x - x) * f, p.y + 1.27, z + (p.z - z) * f);
    destination.set(target.x + Math.sin(a) * d, target.y + 2.22 + f * 2.43, target.z + Math.cos(a) * d);
  } else if (game.flight) {
    const { h, kind } = game.flight;
    const chimney = kind === 'chimney',
      high = chimney ? Math.max(4.2, p.y + 3.68) : 3.79;
    const a = h.angle + (kind === 'back' ? Math.PI : 0) + (chimney ? -0.31 : 0.163);
    const length = h.deep / 2 + (chimney ? 9.8 : 7.99);
    destination.set(h.x + Math.sin(a) * length, high, h.z + Math.cos(a) * length);
    target.set(p.x, Math.max(0.31, p.y + 0.978), p.z);
  } else if (game.inside) {
    target.set(p.x * (narrow ? 0.66 : 0.31), 1.075, p.z * 0.46);
    destination.set(target.x, 5.75, p.z * 0.38 + (narrow ? 8.71 : 7.31));
  } else {
    target.set(p.x, 1.326 + p.y * 0.507, p.z);
    const length = (city ? (narrow ? 7.6 : 6.47) : narrow ? 6.31 : 5.41) * Math.cos(elevation);
    const dx = Math.sin(orbit) * length,
      dz = Math.cos(orbit) * length;
    // Shorten a camera ray before it crosses a building or a large tree.
    let factor = 1;
    for (const [x, z, w, d] of outdoors.blocks) {
      if (Math.min(w, d) < 1.25 || (city && Math.min(w, d) > 2.65)) continue;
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
    if (
      city &&
      g.status === 'held' &&
      ((g === game.held && game.roof) || game.peers?.some((p) => p.held === g.id && p.roof))
    ) {
      obj.removeFromParent();
      return;
    }
    if (
      city &&
      ((g.status === 'free' && !game.sees(g)) || (g.status === 'delivered' && !game.bedroom))
    ) {
      obj.removeFromParent();
      return;
    }
    if (city && g.status === 'held' && g !== game.held) {
      const who = game.peers?.find((p) => p.held === g.id && p.space === game.space);
      if (!who) {
        obj.removeFromParent();
        return;
      }
      crew[who.id].grip.add(obj);
      obj.position.set(0, 0, 0);
      obj.scale.setScalar(g.id === 1 ? 1.23 : 1);
      return;
    }
    if (
      city &&
      g.status === 'delivered' &&
      (!game.home ||
        game.home.id !== game.destinations[g.id].id ||
        game.unit !== game.destinations[g.id].unit)
    ) {
      obj.removeFromParent();
      return;
    }
    const parent =
      g.status === 'held'
        ? actor.grip
        : g.inside
          ? city
            ? game.world.scene
            : indoors[g.id].scene
          : outdoors.scene;
    if (obj.parent !== parent) parent.add(obj);
    obj.scale.setScalar(g.id === 1 ? 1.23 : 1);
    if (g.status === 'held') obj.position.set(0, 0, 0);
    else if (g.status === 'delivered') {
      const [x, z] = city ? game.room.tree : [-1.711, -2.72];
      obj.position.set(x, g.id === 1 ? 0.475 : 0.39, z + 1.02);
    } else obj.position.set(g.x, 0.386 + g.y, g.z);
    obj.rotation.y = g.status === 'free' ? 0.193 : 0;
  });
  for (let i = game.count; i < parcels.length; i++) parcels[i].removeFromParent();
}
function notify(event) {
  effect(event, game.inside);
  if (messages[event]) message(messages[event][Number(lang === 'en')]);
  if (event === 'investigate' || event === 'child') {
    $('toast').textContent = '';
    const content =
      event === 'child'
        ? lang === 'pt'
          ? 'É o Papai Noel?'
          : 'Is that Santa?'
        : lang === 'pt'
          ? 'Tem alguém aí?'
          : 'Who is there?';
    if (sound && window.speechSynthesis) {
      const line = new SpeechSynthesisUtterance(content);
      line.lang = lang === 'pt' ? 'pt-BR' : 'en-US';
      line.pitch = event === 'child' ? 1.5 : 0.92;
      line.rate = 0.92;
      line.volume = 0.74;
      window.speechSynthesis.speak(line);
    }
  }
  if (event === 'lift') return sheet('elevator');
  if (event === 'locked' || event === 'route') {
    guide = true;
    $('toast').textContent =
      event === 'locked' ? entryNames.locked : entryNames.route + ' · ' + entryNames[game.entry?.kind];
    toastUntil = clock + 1.45;
  }
  if (['chimney', 'cellar', 'window', 'back'].includes(event)) followCamera(0, true);
  if (event === 'awake') {
    failedAt = clock;
    if (city) message(lang === 'pt' ? 'A equipe foi vista!' : 'Team spotted!');
  }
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
    orbit = city && !game.inside && event === 'door' ? game.lastHome.angle + Math.PI : 0;
    if (event === 'door') $('toast').textContent = '';
    game.world.scene.add(actor.model, shadow);
    followCamera(0, true);
  }
  if (event === 'pick' && game.held?.id === 1) event = 'heavy';
  if (
    ['awake', 'warning', 'wrong', 'slide', 'train', 'delivered', 'heavy', 'reset'].includes(event) &&
    (!game.failed || event === 'awake')
  ) {
    if (!city || event !== 'awake') $('toast').textContent = text[event] || labels[event];
    toastUntil = clock + 1.9;
  }
}
function hud() {
  const { kind, goal, ready, number, home, inspect, method, locked } = game.task;
  const en = lang === 'en';
  const drops = city ? game.delivered + game.gifts.filter((g) => g.treeDone).length : game.delivered;
  $('counter').textContent = text.presents + '  ' + drops + ' / ' + (city ? game.count * 2 : game.count);
  document.querySelector('.mission').classList.toggle('compact-room', !!game.bedroom);
  $('clock').textContent = timeLabel(game.time);
  let objective = text.objectives[kind] || '';
  let action = text.actions[kind] || '';
  if (city) {
    $('atlas-button').hidden =
      state !== 'play' || game.inside || !!game.flight || !!game.roof || !!game.puzzle;
    const target = game.goalHome;
    $('entry').hidden = game.inside || !target || !!game.flight || !!game.roof;
    if (!game.inside) {
      if (target) {
        objective = labels.to + address(target, target.unit, en);
        $('entry').textContent = accessText();
      }
      if (kind === 'pick') objective = labels.pick;
      if (kind === 'enter' && ready)
        action = (method ? entryNames[method] : labels.door) + ' · ' + address(home);
      if (game.flight) objective = entryNames[game.flight.kind];
    } else {
      if (kind === 'stairs') {
        action = entryNames.stairs;
        objective = entryNames.climb;
      }
      if (kind === 'leave') {
        action = labels.street;
        objective = target ? labels.bad : labels.moveOut;
      }
      if (kind === 'down') {
        action = labels.down;
        objective = target ? labels.incorrect : labels.useExit;
      }
      if (kind === 'lift') {
        action = labels.lift;
        objective = target ? labels.to + address(target, target.unit, en) : labels.choose;
      }
    }
    $('here').textContent =
      (en ? 'Here' : 'Local') +
      ' · ' +
      (game.flight
        ? address(game.flight.h)
        : game.roof
          ? address(game.roofHome)
          : atlas.location(game, en)) +
      (game.lobby ? ' · ' + labels.lobby : game.cellar ? ' · ' + entryNames.cellar : '');
    $('quiet').textContent = game.cellar ? entryNames.quiet : labels.quiet;
    atlas.radar(game, orbit, guide);
  } else {
    objective += number ? ' ' + number : '';
    radar(game, goal, orbit, clock);
  }
  $('objective').textContent = objective;
  $('sleep').hidden = $('quiet').hidden = !game.inside || !!game.lobby;
  document.querySelector('.mission').classList.toggle('danger', game.noise >= 0.62);
  meter.value = game.noise;
  $('hint').textContent =
    game.failed || game.flight
      ? ''
      : locked
        ? entryNames.locked
        : inspect
          ? 'E   ·   ' + labels.door + ' · ' + address(inspect)
          : ready
            ? 'E   ·   ' + action
            : '';
  $('noise-pct').textContent = Math.round(100 * game.noise) + '%';
  $('noise-bar').style.transform = 'scaleX(' + game.noise + ')';
  document.querySelector('.keys').textContent = game.inside
    ? lang === 'en'
      ? 'WASD move　 •　 C crouch　 •　 E interact　 •　 Esc pause'
      : 'WASD mover　 •　 C agachar　 •　 E interagir　 •　 Esc pausa'
    : text.keys;
  if (city) nightHud(game, en);
  if (clock > toastUntil) $('toast').textContent = '';
  const marker = $('marker');
  marker.hidden =
    ready ||
    !!game.flight ||
    !!game.roof ||
    !!game.puzzle ||
    game.failed ||
    (city && !guide && !locked && kind === 'enter');
  if (marker.hidden) return;
  const d = Math.hypot(game.player.x - goal.x, game.player.z - goal.z);
  anchor.set(goal.x, kind === 'enter' ? (city ? 1.76 : 3.52) : kind === 'pick' ? 1.47 : 2.38, goal.z);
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
  const left = T.MathUtils.clamp(50 + anchor.x * 50, 6, 94);
  const minY =
    game.inside && left < 42
      ? Math.min(51, (100 * (document.querySelector('.mission').offsetHeight + 62)) / innerHeight)
      : 19;
  marker.style.top = T.MathUtils.clamp(50 - anchor.y * 50, minY, 80) + '%';
  marker.lastElementChild.textContent = Math.ceil(d) + ' m';
}
function peers(dt) {
  const friends = game.peers || [];
  const here = game.world.scene;
  for (let i = 0; i < crew.length; i++) {
    if (i === selected) continue;
    const remote = crew[i],
      p = friends.find((p) => p.id === i && p.space === game.space);
    if (!p) {
      remote.model.removeFromParent();
      continue;
    }
    const v = p.player;
    if (remote.model.parent !== here) {
      here.add(remote.model);
      remote.model.position.set(v.x, v.y + 0.04, v.z);
    }
    remote.model.position.lerp(anchor.set(v.x, v.y + 0.04, v.z), 1 - Math.exp(-21 * dt));
    remote.model.rotation.y = v.yaw;
    remote.animate(clock, dt, {
      velocity: v.speed || 0,
      grounded: v.grounded,
      vy: v.vy,
      turn: v.turn || 0,
      wave: p.wave > 0,
      disguise: p.id === 3 && p.skill > 0,
      crouch: p.crouch,
      carrying: p.held !== null,
      roof: p.roof?.pop ? null : p.roof?.kind,
    });
  }
  const h = game.roofHome;
  if (h && game.rescue.bot) {
    const [x, z] = localPoint(h, -0.291 * h.facade + 1.12, -1.07);
    if (!bot.model.parent) here.add(bot.model);
    bot.model.position.set(x, chimneyHeight(h) - 0.42 + Math.max(0, 2.45 - game.roof.t) * 1.73, z);
    bot.model.rotation.y = h.angle - Math.PI / 2;
    bot.animate(clock, dt, { velocity: 0, grounded: true, vy: 0, turn: 0, roof: 'helper' });
  } else bot.model.removeFromParent();
}

function playFrame(dt) {
  const movement = input(dt);
  let left = team?.active ? 0 : dt;
  while (left > 0.00001) {
    const step = Math.min(left, 1 / 60);
    game.tick(step, movement);
    left -= step;
  }
  game.events.splice(0).forEach(notify);
  if (game.failed && failedAt !== null && clock - failedAt > 1.2) {
    panel('lost');
    return;
  }
  if (state !== 'play') return;
  const p = game.player;
  actor.model.position.set(p.x, p.y + 0.043, p.z);
  shadow.position.set(p.x, 0.051, p.z);
  shadow.visible = !game.flight && !game.roof;
  actor.model.rotation.y = p.yaw;
  actor.animate(clock, dt, {
    velocity: p.speed || 0,
    grounded: p.grounded,
    vy: p.vy,
    carrying: !!game.held,
    crouch: game.crouch,
    wave: game.wave > 0,
    disguise: game.disguised,
    turn: T.MathUtils.clamp(p.turn || 0, -1, 1),
    sliding: p.sliding,
    roof: game.roof?.pop ? null : game.roof?.kind,
    push: !!game.push,
  });
  if (city) {
    peers(dt);
    if (game.disguised) actor.model.rotation.y = 0;
  }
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
    world.update(
      dt,
      clock,
      game.alert,
      state === 'menu' ? null : game.player,
      camera,
      game.noise,
      state === 'menu' ? null : game,
    );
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

if (city)
  team = online(game, config, {
    actor: () => selected,
    controls: () => (state === 'play' && !game.done ? input(0) : { x: 0, z: 0 }),
    start(id) {
      $('sheet').close();
      choose(id);
      start();
    },
    end() {
      if (!['play', 'lost', 'done'].includes(state)) {
        $('sheet').close();
        $('panel').close();
        setView('play');
      }
    },
    cleanup() {
      crew.forEach((c, i) => {
        if (i !== selected) c.model.removeFromParent();
      });
    },
    leave: backToMenu,
    message,
  });
translate();
choose(0);
setView('menu');
frame(performance.now());
$('loading').hidden = true;
