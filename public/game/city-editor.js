import { T } from './shapes.js';
import { citySettings, address, models, modelsEN } from './city.js';
import { cityScene } from './streets.js';
import { readMap } from './map.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const english = params.get('lang') === 'en';
const lang = english ? 'en' : 'pt';
if (english) {
  document.documentElement.lang = 'en';
  document.title = 'City editor · Christmas Delivery Chaos';
  document.querySelector('h2').textContent = 'City editor';
  const labels = {
    seedLabel: 'Seed',
    densityLabel: 'Trees',
    sizeLabel: 'City blocks',
    towersLabel: 'Flats (%)',
    heightLabel: 'Max floors',
    widthLabel: 'Street (m)',
    countLabel: 'Gifts',
    weatherLabel: 'Weather',
    snow: 'Snow',
    clear: 'Clear',
    storm: 'Storm',
    shuffle: 'Random',
    apply: 'Generate city',
    play: 'Play this city',
    save: 'Save JSON',
    load: 'Import',
    spin: 'Rotate',
    near: 'Facade',
  };
  for (const [id, label] of Object.entries(labels)) $(id).textContent = label;
}
const config = citySettings(params);
const form = document.querySelector('form');
const fields = Object.keys(config).filter((k) => k !== 'mode');
for (const key of fields) $(key).value = config[key];
function current() {
  return Object.fromEntries(fields.map((k) => [k, k === 'weather' ? $(k).value : Number($(k).value)]));
}
const settings = (data) => new URLSearchParams({ mode: 'city', lang, ...data });
const world = cityScene(config, true);
const {
  homes,
  bounds: [x0, x1, z0, z1],
  destinations,
  cols,
  rows,
} = world.layout;
const addresses = destinations.slice(0, config.count);
const buildings = homes.filter((h) => h.tall).length;
$('scenario').textContent = [
  homes.length - buildings + (english ? ' houses' : ' casas'),
  buildings + (english ? ' towers' : ' prédios'),
  cols.length + rows.length + (english ? ' streets' : ' vias'),
].join('  ·  ');
const renderer = new T.WebGLRenderer({ canvas: $('world'), antialias: true });
renderer.setPixelRatio(Math.min(1.4, devicePixelRatio));
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.08, 650);
const focus = new T.Vector3((x0 + x1) / 2, 1, (z0 + z1) / 2);
const marker = new T.Mesh(
  new T.BoxGeometry(1, 1, 1),
  new T.MeshBasicMaterial({ color: 0xffb32d, transparent: true, opacity: 0.23, depthWrite: false }),
);
world.scene.add(marker);
let mode = 'city',
  selected = null,
  angle = 0.41,
  zoom = 1;
const spots = addresses.map((h, i) => {
  const label = document.createElement('button');
  label.className = 'badge';
  label.textContent = h.number;
  label.style.pointerEvents = 'auto';
  label.title = address(h, h.unit, english);
  const link = document.createElement('button');
  link.textContent = i + 1 + '  ·  ' + label.title;
  label.onclick = link.onclick = () => inspect(h, true);
  document.body.append(label);
  $('destinations').append(link);
  return { h, label, link };
});
function inspect(h, close) {
  selected = h;
  if (close) mode = 'near';
  zoom = 1;
  render();
}
function render() {
  const compact = innerWidth <= 720,
    sidebar = compact ? 0 : 332;
  const freeWidth = innerWidth - sidebar;
  const freeHeight = innerHeight - (compact ? document.querySelector('main').offsetHeight + 78 : 60);
  const tilt = mode === 'near' ? 0.11 : mode === 'plan' ? Math.PI / 2 - 0.0001 : 0.891;
  const a = mode === 'near' ? selected.angle + 0.12 : mode === 'plan' ? 0 : angle;
  const pitch = new T.Vector3(
    Math.sin(a) * Math.cos(tilt),
    Math.sin(tilt),
    Math.cos(a) * Math.cos(tilt),
  );
  const center = focus.clone();
  const extX = (x1 - x0) * Math.abs(Math.cos(a)) + (z1 - z0) * Math.abs(Math.sin(a));
  const extZ = (z1 - z0) * Math.abs(Math.cos(a)) + (x1 - x0) * Math.abs(Math.sin(a));
  const nearHeight = selected ? selected.floors * 3.5 + 4 : 10;
  const spanX = mode === 'near' ? 19 : extX;
  const spanZ = mode === 'near' ? nearHeight : extZ * Math.sin(tilt) + 17 * Math.cos(tilt);
  const scale =
    (Math.max(spanX / Math.max(100, freeWidth), spanZ / Math.max(100, freeHeight)) * 1.035) / zoom;
  if (mode === 'near') center.set(selected.x, nearHeight * 0.424, selected.z);
  const distance = mode === 'near' ? 13 : 288;
  camera.position.copy(center).addScaledVector(pitch, distance);
  camera.lookAt(center);
  const cx = sidebar / 2,
    cy = compact ? (freeHeight + 78) / 2 : innerHeight / 2 + 14;
  Object.assign(camera, {
    left: -(innerWidth / 2 + cx) * scale,
    right: (innerWidth / 2 - cx) * scale,
    top: cy * scale,
    bottom: (cy - innerHeight) * scale,
  });
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
  marker.visible = !!selected && mode !== 'near';
  if (selected) {
    const h = selected;
    marker.position.set(h.x, nearHeight * 0.45, h.z);
    marker.scale.set(h.w + 0.48, nearHeight, h.d + 0.48);
  }
  renderer.render(world.scene, camera);
  for (const { h, label, link } of spots) {
    label.hidden = mode === 'near';
    link.setAttribute('aria-pressed', String(selected?.id === h.id));
    const v = new T.Vector3(h.x, h.floors * 3.5 + 3, h.z).project(camera);
    label.style.left = (1 + v.x) * 50 + '%';
    label.style.top = (1 - v.y) * 50 + '%';
  }
  $('plan').textContent =
    mode === 'plan' ? (english ? '3D city' : 'Cidade 3D') : english ? 'Top view' : 'Vista aérea';
  $('selection').textContent = selected
    ? (english ? modelsEN : models)[selected.type] +
      ' · ' +
      address(selected) +
      ' · ' +
      selected.floors +
      (english ? ' floor(s)' : selected.floors === 1 ? ' piso' : ' pisos')
    : english
      ? 'Click a building to inspect it'
      : 'Clique em um imóvel para ver o endereço';
}
const ray = new T.Raycaster(),
  hit = new T.Vector3();
$('world').onclick = (e) => {
  if (mode === 'near') {
    mode = 'city';
    render();
    return;
  }
  ray.setFromCamera(
    { x: (2 * e.clientX) / innerWidth - 1, y: 1 - (2 * e.clientY) / innerHeight },
    camera,
  );
  let best = Infinity,
    chosen = null;
  for (const h of homes) {
    const bounds = new T.Box3(
      new T.Vector3(h.x - h.w / 2, 0, h.z - h.d / 2),
      new T.Vector3(h.x + h.w / 2, h.floors * 3.5 + 2.2, h.z + h.d / 2),
    );
    if (ray.ray.intersectBox(bounds, hit)) {
      const d = hit.distanceTo(ray.ray.origin);
      if (d < best) {
        best = d;
        chosen = h;
      }
    }
  }
  inspect(chosen, false);
};
$('world').onwheel = (e) => {
  e.preventDefault();
  zoom = T.MathUtils.clamp(zoom * Math.exp(-e.deltaY * 0.0013), 0.8, 2.3);
  render();
};
$('near').onclick = () => inspect(selected || addresses[0], true);
$('spin').onclick = () => {
  mode = 'city';
  angle += Math.PI / 2;
  zoom = 1;
  render();
};
$('plan').onclick = () => {
  mode = mode === 'plan' ? 'city' : 'plan';
  zoom = 1;
  render();
};
$('play').href = './?' + settings(config);
form.oninput = () => {
  $('play').href = './?' + settings(current());
  $('warning').textContent = english
    ? 'Generate to update the preview.'
    : 'Clique em Gerar cidade para atualizar a prévia.';
};
$('play').onclick = (e) => {
  if (!form.reportValidity()) e.preventDefault();
};
form.onsubmit = (e) => {
  e.preventDefault();
  location.search = settings(current());
};
$('shuffle').onclick = () => {
  $('seed').value = crypto.getRandomValues(new Uint32Array(1))[0];
  form.requestSubmit();
};
$('save').onclick = () => {
  if (!form.reportValidity()) return;
  const data = { version: 2, ...current() };
  const link = document.createElement('a');
  link.download = 'cidade-' + data.seed + '.json';
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
};
$('load').onclick = () => $('file').click();
$('file').onchange = async () => {
  try {
    const file = $('file').files[0];
    if (!file || file.size > 8192) throw Error();
    const data = JSON.parse(await file.text());
    if (![1, 2].includes(data.version)) throw Error();
    const legacy = data.version === 1;
    const parsed = legacy ? readMap(new URLSearchParams(data)) : citySettings(new URLSearchParams(data));
    for (const [key, value] of Object.entries(parsed)) {
      if (key === 'mode' || (legacy && !(key in data) && !['seed', 'density'].includes(key))) continue;
      if (value !== data[key]) throw Error();
    }
    location.href = legacy
      ? 'vila.html?' + settings({ ...parsed, mode: 'village' })
      : 'editor.html?' + settings(parsed);
  } catch {
    $('warning').textContent = english ? 'Invalid map file.' : 'Arquivo de mapa inválido.';
    $('file').value = '';
  }
};
render();
addEventListener('resize', render);
document.fonts.ready.then(render);
