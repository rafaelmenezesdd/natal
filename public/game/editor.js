import { T } from './shapes.js';
import { readMap } from './map.js';
import { outside } from './world.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const english = params.get('lang') === 'en';
if (english) {
  document.documentElement.lang = 'en';
  document.querySelector('h2').textContent = 'Village map';
  document.title = 'Village map · Christmas Delivery Chaos';
  const titles = {
    buildingsLabel: 'Neighbors',
    countLabel: 'Gifts',
    weatherLabel: 'Weather',
    snow: 'Snow',
    storm: 'Storm',
    clear: 'Clear',
    seedLabel: 'Seed',
    densityLabel: 'Forest',
    shuffle: 'Random',
    apply: 'Generate',
    save: 'Save JSON',
    load: 'Import',
    play: 'Play this map',
  };
  for (const [id, title] of Object.entries(titles)) $(id).textContent = title;
}
const config = readMap(params);
const { seed } = config;
for (const [key, value] of Object.entries(config)) $(key).value = value;
const world = outside(config);
const addresses = world.layout.destinations.slice(0, config.count);
$('scenario').textContent =
  (english ? 'Delivery addresses · ' : 'Casas de entrega · ') +
  addresses.map((h) => h.number).join(' / ');
const badges = addresses.map((h) => {
  const label = document.createElement('div');
  label.className = 'badge';
  label.textContent = h.number;
  document.body.append(label);
  return label;
});
world.scene.fog = null;
const renderer = new T.WebGLRenderer({ canvas: $('world'), antialias: true });
renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
const camera = new T.OrthographicCamera(-22, 22, 22, -22, 0.1, 135);
function render() {
  const aspect = innerWidth / innerHeight;
  const compact = innerWidth <= 720;
  const mapHeight = compact
    ? innerHeight - document.querySelector('main').offsetHeight - 14
    : innerHeight;
  const mapWidth = compact ? innerWidth : innerWidth - 334;
  const span = Math.max((24 * innerHeight) / mapHeight, (26 * innerHeight) / mapWidth);
  const x = compact ? 0 : (-span * 316) / innerHeight;
  const z = compact ? 4 + span * (1 - mapHeight / innerHeight) : 4;
  camera.position.set(x, 50, z + 17);
  camera.lookAt(x, 0, z);
  Object.assign(camera, { left: -span * aspect, right: span * aspect, top: span, bottom: -span });
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.render(world.scene, camera);
  addresses.forEach(({ door: [dx, dz], side }, i) => {
    const pos = new T.Vector3(dx + side * 3.35, 4, dz + (side ? 0 : -3.3)).project(camera);
    badges[i].style.left = (pos.x + 1) * 50 + '%';
    badges[i].style.top = (1 - pos.y) * 50 + '%';
  });
}
render();
addEventListener('resize', render);
function settings(values) {
  return new URLSearchParams({ mode: 'village', lang: english ? 'en' : 'pt', ...values });
}
function formConfig() {
  return Object.fromEntries(
    Object.keys(config).map((key) => [key, key === 'weather' ? $(key).value : Number($(key).value)]),
  );
}
$('play').href = './?' + settings(config);
document.querySelector('form').oninput = () => {
  $('play').href = './?' + settings(formConfig());
};
document.querySelector('form').onsubmit = (event) => {
  event.preventDefault();
  location.search = settings(formConfig());
};
$('shuffle').onclick = () => {
  $('seed').value = Math.floor(Math.random() * 4294967296);
  document.querySelector('form').requestSubmit();
};
$('save').onclick = () => {
  if (!document.querySelector('form').reportValidity()) return;
  const values = formConfig();
  const data = JSON.stringify({ version: 1, ...values }, null, 2);
  const link = document.createElement('a');
  link.download = 'vila-' + values.seed + '.json';
  link.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
};
$('load').onclick = () => $('file').click();
$('file').onchange = async () => {
  try {
    const file = $('file').files[0];
    if (!file || file.size > 8192) throw Error();
    const data = JSON.parse(await file.text());
    if (
      data.version !== 1 ||
      !Number.isInteger(data.seed) ||
      data.seed < 0 ||
      data.seed > 4294967295 ||
      !Number.isFinite(data.density) ||
      data.density < 0.55 ||
      data.density > 1.5
    )
      throw Error();
    const next = readMap(new URLSearchParams(data));
    for (const key of ['buildings', 'count', 'weather']) {
      if (key in data && next[key] !== data[key]) throw Error();
    }
    location.search = settings(next);
  } catch {
    $('warning').textContent = english ? 'Invalid map file.' : 'Arquivo de mapa inválido.';
    $('file').value = '';
  }
};
