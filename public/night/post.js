import { roles, tools, styles, road, dist, inLot, H } from './plan.js';
import { pinPosition, pinGoal, focus } from './motion.js';
export const $ = (id) => document.getElementById(id);
export const show = (id, on = true) => ($(id).hidden = !on);
export function txt(id, value) {
  if ($(id).textContent !== String(value)) $(id).textContent = value;
}
const children = [
  'Lia',
  'Miguel',
  'Clara',
  'Sofia',
  'Davi',
  'Theo',
  'Alice',
  'Luís',
  'Nina',
  'Gael',
  'Helena',
  'Luna',
];
const letters = [
  'Deixei biscoitos na sala. Pode deixar os presentes nestes dois cantinhos?',
  'Meu quarto fica lá em cima. Suba bem devagar para não acordar meus pais!',
  'Olhe o número na porta! A árvore está na sala e meu quarto tem uma estrela.',
];
export function letter(l, s, p) {
  const name = children[(l.seed + l.kind * 3) % children.length];
  txt('dear', 'Querido Papai Noel,');
  txt('letterText', letters[l.kind]);
  txt('destination', l.addr);
  const drops = ['Debaixo da árvore', 'Aos pés da minha cama'];
  $('tasks').innerHTML = drops
    .map((task, i) => '<div class="' + (s.drops > i ? 'done' : '') + '">' + task + '</div>')
    .join('');
  txt('signature', name);
  txt('routeNo', 'Parada ' + (s.round + 1) + ' de ' + s.total);
  $('items').innerHTML = tools
    .map(([key, name]) => '<div>' + name + '<b>× ' + p[key] + '</b></div>')
    .join('');
  txt(
    'signed',
    roles[p.role] +
      ' · ' +
      (s.drops === 2
        ? 'Entrega feita. Volte ao trenó.'
        : s.parcel
          ? 'Pacote no chão.'
          : s.carrier === p.id
            ? 'Você está com o pacote.'
            : 'O pacote está com ' + roles[s.players.find((a) => a.id === s.carrier)?.role] + '.'),
  );
}
export const destination = (l, s) => (s.drops === 2 ? l.landing : { x: 0, z: l.tower ? 12 : 8 });
export function atlas(l, s, p, guide) {
  const c = $('city').getContext('2d');
  const X = (x) => 378 + x * 0.98,
    Y = (z) => 370 + z * 0.98;
  const { x, z } = l.house;
  txt('where', l.addr);
  txt('guide', guide ? 'Ocultar destino' : 'Mostrar destino');
  c.fillStyle = '#e3d4ad';
  c.fillRect(0, 0, 750, 740);
  c.fillStyle = '#c8bc98';
  for (let i = 0; i < 780; i++) {
    const a = 375 + 370 * Math.sin(i * 7.33),
      b = 365 + 352 * Math.sin(i * 0.17);
    if (Math.abs(a - 375) > 246 || Math.abs(b - 365) > 300) {
      c.beginPath();
      c.moveTo(a - 5, b);
      c.lineTo(a, b - 11);
      c.lineTo(a + 5, b);
      c.fill();
    }
  }
  for (const line of l.city.lanes) {
    c.strokeStyle = line.name === l.house.name ? '#b97943' : '#9a947b';
    c.lineWidth = 10;
    c.beginPath();
    for (let i = -320; i < 321; i += 3) {
      const v = road(line, i);
      if (line.vertical) c.lineTo(X(v), Y(i));
      else c.lineTo(X(i), Y(v));
    }
    c.stroke();
    if (!line.vertical) {
      c.fillStyle = '#3b3529';
      c.font = 'bold 18px Base';
      c.textAlign = 'left';
      c.fillText(line.name, 8, Y(road(line, -260)) - 11);
    }
  }
  for (const a of l.city.lots) {
    const u = X(a.x),
      v = Y(a.z),
      w = a.kind === 2 ? 11 : 9;
    c.fillStyle = a.kind === 2 ? '#415754' : '#775648';
    c.fillRect(u - w, v - 8, w * 2, 16);
    c.fillStyle = '#fff2cf';
    c.font = 'bold 12px Base';
    c.textAlign = 'center';
    c.fillText(a.number, u, v + 4);
  }
  const mark = (d, text, color, size = 26) => {
    c.fillStyle = color;
    c.font = 'bold ' + size + 'px Base';
    c.strokeStyle = '#ffefbc';
    c.lineWidth = 4;
    c.strokeText(text, X(x + d.x), Y(z + d.z) + 9);
    c.fillText(text, X(x + d.x), Y(z + d.z) + 9);
  };
  if (guide) mark({ x: 0, z: 0 }, '★', '#a52819', 38);
  mark(l.landing, 'T', '#80352b');
  if (s.parcel) mark(s.parcel, '◆', '#9c3a25');
  for (const a of s.players) {
    c.save();
    c.translate(X(x + a.x), Y(z + a.z));
    c.rotate(a.yaw);
    c.beginPath();
    c.moveTo(0, -17);
    c.lineTo(10, 10);
    c.lineTo(0, 6);
    c.lineTo(-10, 10);
    c.closePath();
    c.strokeStyle = '#fff7d0';
    c.lineWidth = 4;
    c.stroke();
    c.fillStyle = a === p ? '#114795' : '#188252';
    c.fill();
    c.restore();
  }
  c.fillStyle = '#533b2d';
  c.textAlign = 'center';
  c.font = 'bold 21px Base';
  c.fillText('▲ Você       T Trenó       ◆ Pacote       ★ Destino', 375, 720);
}
export const abilities = [
  'Dentro da casa, cante para reduzir o barulho por 7 segundos.',
  'Abra a porta trancada sem gastar uma gazua.',
  'Corra em disparada e puxe o Noel com mais força.',
  'Fique imóvel para se camuflar por 5 segundos.',
];
export function lobby(s, p, code) {
  const host = p.id === s.host;
  txt('members', 'Equipe  •  ' + s.players.length + (code ? ' / 4' : ' • Solo'));
  txt('skill', 'H  •  ' + abilities[p.role]);
  txt('invite', code ? 'Copiar convite · ' + code : 'Controles');
  txt('money', p.money + ' moedas');
  $('roles').innerHTML = roles
    .map((name, i) => {
      const a = s.players.find((a) => a.role === i);
      return (
        '<button data-role="' +
        i +
        '" ' +
        (a ? (a === p ? 'class="active"' : 'disabled') : '') +
        '>' +
        name +
        '<small>' +
        (a
          ? a === p
            ? 'Você'
            : a.id === s.host
              ? 'Líder'
              : a.ready
                ? 'Pronto'
                : 'Jog. ' + (a.id + 1)
          : 'Livre') +
        '</small></button>'
      );
    })
    .join('');
  $('shop').innerHTML = tools
    .map(
      ([key, name, cost]) =>
        '<div><span>' +
        name +
        ' <small>· ' +
        cost +
        '</small></span><button data-remove="' +
        key +
        '" aria-label="Devolver ' +
        name +
        '" ' +
        (!p[key] ? 'disabled' : '') +
        '>−</button><b>' +
        p[key] +
        '</b><button data-add="' +
        key +
        '" aria-label="Comprar ' +
        name +
        '" ' +
        (p[key] >= (key === 'rope' ? 1 : 3) || p.money < cost ? 'disabled' : '') +
        '>+</button></div>',
    )
    .join('');
  $('route').selectedIndex = s.first;
  for (const k of ['route', 'shuffle', 'length']) $(k).disabled = !host;
  txt('length', s.total === 3 ? '3 paradas' : '1 parada');
  txt('seed', 'Cidade nº ' + s.seed);
  const waiting = s.players.some((a) => a.id !== s.host && !a.ready);
  txt(
    'ready',
    host
      ? waiting
        ? 'Aguardando a equipe'
        : 'Trenó pronto para partir'
      : p.ready
        ? 'Aguardando o líder'
        : 'Escolha seus itens',
  );
  txt('go', host ? 'Iniciar viagem' : p.ready ? 'Cancelar pronto' : 'Estou pronto');
  $('go').disabled = host && waiting;
}
const hints = {
  wrong: 'Conferir número',
  lock: 'Usar gazua',
  unbolt: 'Destravar por dentro',
  gift: 'Pegar pacote',
  push: 'Segure E para abrir • C + E em silêncio',
  window: 'Abrir e passar pela janela',
  hatch: 'Usar alçapão',
  chimney: 'Subir à chaminé',
  pull: 'Subir para resgatar Noel',
  call: 'Chamar elevador',
  lift: 'Escolher andar',
  rope: 'Descer de corda',
  deliver: 'Deixar presente',
  return: 'Partir de trenó',
};
export function hud(l, s, p, guide, yaw, locked) {
  const focusNow = focus(l, s, p),
    a = focusNow?.kind;
  const inHome = inLot(p, l),
    near = dist(p, l.landing) < 5,
    me = s.carrier === p.id;
  txt(
    'phase',
    s.round +
      1 +
      ' / ' +
      s.total +
      '  •  ' +
      styles[l.kind] +
      (l.tower && inHome ? '  •  ' + Math.round(p.floor / H) + 'º andar' : ''),
  );
  txt('address', l.addr);
  txt(
    'task',
    s.drops === 2
      ? 'Volte ao trenó'
      : s.parcel
        ? 'Recupere o pacote'
        : !s.drops && !inHome
          ? 'Encontre o endereço'
          : s.drops
            ? 'Aos pés da cama'
            : 'Sob a árvore',
  );
  const watch = s.people.some((n) => n.clock > 0);
  txt('watch', p.exposure ? 'À vista' : watch ? 'Investigando' : s.calm ? 'Canção de ninar' : 'Ruído');
  $('noise').style.width = 100 * (p.exposure || s.noise) + '%';
  $('noise').style.background = p.exposure || s.noise > 0.7 ? '#ff6358' : '#efc474';
  txt('alert', p.exposure ? 'Esconda-se!' : watch ? 'Alguém acordou' : '');
  txt(
    'holding',
    (me ? 'Pacote  •  ' : '') +
      roles[p.role] +
      '  ·  H ' +
      (p.cd > 0 ? Math.ceil(p.cd) + 's' : ['Canção', 'Truque', 'Disparada', 'Camuflagem'][p.role]) +
      (p.ball ? '  ·  B × ' + p.ball : ''),
  );
  let msg = '';
  if (p.roof)
    msg =
      p.roof === 'helper'
        ? 'Segure E para puxar • ' + Math.round(s.pull * 100) + '%'
        : s.bot
          ? 'Puxando…'
          : s.players.length === 1 || s.time - s.rescueAt > 11
            ? 'Entalado! H para chamar o Duende'
            : 'Entalado! Peça ajuda na entrada.';
  else if (p.ride)
    msg =
      { climb: 'Subindo ao telhado…', rope: 'Descendo pela fachada…', pop: 'Ho, ho, ho!' }[p.ride.type] ||
      '';
  else if (s.liftMove?.riders.includes(p.id)) msg = 'Elevador em movimento…';
  else if (p.push || a === 'push')
    msg = hints.push + (p.push ? '  ' + Math.ceil((s.open[p.push] || 0) * 100) + '%' : '');
  else if (a === 'barred') msg = 'Trinco do lado de dentro • procure outra entrada';
  else if (a === 'lock' && p.role === 1) msg = 'H  •  Truque do Duende';
  else if (a === 'lock' && !p.pick) msg = 'Porta trancada  •  E para uma pista';
  else if (a === 'chimney') msg = 'E  •  Subir à chaminé ' + (l.narrow ? 'estreita' : 'larga');
  else if (a) msg = 'E  •  ' + hints[a];
  else if (near && l.tower && !s.players.some((q) => q.pick || q.rope || q.role === 1) && !s.unlocked)
    msg = 'R  •  Retirar gazua reserva';
  else if (near && s.parcel) msg = 'R  •  Trazer pacote de volta';
  else if (s.stuck !== null && s.helper === null) msg = 'Resgate Noel pela entrada da casa';
  else if (l.tower && Math.abs(p.x) < 9 && p.floor === l.top) msg = 'Procure os ganchos nos fundos';
  else if (l.tower && inHome && p.floor === 0) msg = 'Elevador à direita da entrada';
  else if (!locked && !matchMedia('(pointer:coarse)').matches && s.time < 16)
    msg = 'Clique para olhar ao redor  •  WASD para andar';
  txt('action', msg);
  if (guide) {
    const d = destination(l, s);
    const t = Math.atan2(d.x - p.x, p.z - d.z) - yaw;
    $('direction').innerHTML =
      '<i style="transform:rotate(' + t + 'rad)">↑</i>' + Math.round(dist(d, p)) + ' m';
  } else txt('direction', '');
}
export function mechanism(l, s, p) {
  const k = p.puzzle;
  if (!$('machine').childElementCount)
    $('machine').innerHTML = '<div class="pin"><b></b><i></i></div>'.repeat(3);
  txt('pinLabel', 'Trava ' + (k.pin + 1) + ' de 3');
  $('machine').classList.toggle('shake', s.time - k.mistake < 0.42);
  [...$('machine').children].forEach((node, i) => {
    const goal = pinGoal(l.seed, i),
      pos = i === k.pin ? pinPosition(s.time - k.began, k.pin) : i < k.pin ? goal : 0.09;
    node.style.setProperty('--goal', 100 * goal + '%');
    node.style.setProperty('--level', 100 * pos + '%');
    node.className =
      'pin' + (i === k.pin ? ' current' : '') + (Math.abs(goal - pos) < 0.133 ? ' hit' : '');
  });
}
